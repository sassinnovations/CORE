import { defineStore } from 'pinia';
import { parseDefinitionFile, fileBaseName, countFields } from '@/services/mapping/schemaParserService';
import { createMapping, editorBinding, findNode, reconcileMappings } from '@/services/mapping/mappingService';
import {
  insertSchemaChild,
  insertSchemaSpecs,
  pasteSchemaNode,
  removeSchemaField,
  updateSchemaField,
  updateSchemaRule
} from '@/services/mapping/schemaEditService';
import {
  applyParsedDefinition,
  attachDefaultSchema,
  bindDefaultSchema,
  clearDefinition,
  definitionFromParse,
  emptyDefaultSchema,
  emptyDefinition,
  emptySession,
  hydrateSession,
  sessionPayload
} from '@/services/mapping/sessionState';
import {
  deleteSavedMapping,
  getSavedMapping,
  listSavedMappings,
  readSessionSnapshot,
  saveMappingRecord,
  writeSessionSnapshot
} from '@/services/mapping/mappingPersistenceService';
import { saveMappingFile } from '@/services/mapping/mappingFileStore';

const hydrated = hydrateSession(readSessionSnapshot());
const uploadTokens = { input: 0, output: 0 };

export const useNewMappingStore = defineStore('NewMappingStore', {
  state: () => ({
    ...emptySession(),
    ...(hydrated || {}),
    savedList: safeSavedList()
  }),
  getters: {
    sourceSchema: (state) => state.inputDefinition.schema,
    targetSchema: (state) => state.outputDefinition.schema,
    canOpenEditor: (state) => {
      const inputReady = state.inputDefinition.status === 'ready' && !!state.inputDefinition.schema;
      const outputReady = state.outputDefinition.status === 'ready' && !!state.outputDefinition.schema;
      const busy = !!state.inputDefinition.activity || !!state.outputDefinition.activity;
      return (inputReady || outputReady) && !busy;
    },
    invalidMappings: (state) => state.mappings.filter((item) => item.invalid),
    blockingMessage(state) {
      if (state.inputDefinition.activity || state.outputDefinition.activity) {
        return 'Wait for the definition files to finish processing.';
      }
      const inputReady = state.inputDefinition.status === 'ready' && state.inputDefinition.schema;
      const outputReady = state.outputDefinition.status === 'ready' && state.outputDefinition.schema;
      if (!inputReady && !outputReady) return 'Upload an input definition or an output definition.';
      return '';
    }
  },
  actions: {
    persistSession() {
      const result = writeSessionSnapshot(sessionPayload(this));
      this.persistenceWarning = result.ok ? '' : result.error;
    },
    refreshSavedList() {
      this.savedList = safeSavedList();
    },
    setMappingName(name) {
      this.mappingName = name;
      this.nameTouched = true;
      this.isDirty = true;
      this.saveStatus = this.saveStatus === 'saved' ? 'idle' : this.saveStatus;
      this.persistSession();
    },
    setFileDetails(details) {
      const next = { ...details };
      if (Object.prototype.hasOwnProperty.call(next, 'sourceFormat') && next.sourceFormat !== 'X12') next.sourceX12Version = '';
      if (Object.prototype.hasOwnProperty.call(next, 'targetFormat') && next.targetFormat !== 'X12') next.targetX12Version = '';
      if (Object.prototype.hasOwnProperty.call(next, 'inputFormat') && next.inputFormat !== 'X12') next.inputX12Version = '';
      if (Object.prototype.hasOwnProperty.call(next, 'outputFormat') && next.outputFormat !== 'X12') next.outputX12Version = '';
      Object.keys(next).forEach((key) => {
        this[key] = next[key];
      });
      this.isDirty = true;
      this.saveStatus = this.saveStatus === 'saved' ? 'idle' : this.saveStatus;
      this.persistSession();
    },
    setMappingContext({ partnerName, partnerGsId, transactionCode }) {
      const nextPartner = partnerName;
      const nextTransaction = transactionCode;
      const partnerChanged = String(this.partnerName || '') !== String(nextPartner || '');
      const transactionChanged = String(this.transactionCode || '') !== String(nextTransaction || '');
      this.partnerName = nextPartner;
      this.partnerGsId = partnerGsId ?? '';
      this.transactionCode = nextTransaction;
      if (partnerChanged || transactionChanged) this.storageKey = '';
      if (!this.nameTouched && this.partnerName.trim() && this.transactionCode.trim()) {
        this.mappingName = `${this.partnerName.trim()} ${this.transactionCode.trim()}`;
      }
      this.isDirty = true;
      this.saveStatus = this.saveStatus === 'saved' ? 'idle' : this.saveStatus;
      this.persistSession();
    },
    setMappingDirection(direction) {
      this.mappingDirection = direction === 'in' ? 'in' : 'out';
      this.isDirty = true;
      this.saveStatus = this.saveStatus === 'saved' ? 'idle' : this.saveStatus;
      this.persistSession();
    },
    startAnotherMapping() {
      const savedList = this.savedList;
      const next = emptySession();
      this.view = next.view;
      this.mappingName = next.mappingName;
      this.partnerName = next.partnerName;
      this.partnerGsId = next.partnerGsId;
      this.transactionCode = next.transactionCode;
      this.mappingDirection = next.mappingDirection;
      this.sourceFormat = next.sourceFormat;
      this.targetFormat = next.targetFormat;
      this.sourceX12Version = next.sourceX12Version;
      this.targetX12Version = next.targetX12Version;
      this.inputFormat = next.inputFormat;
      this.outputFormat = next.outputFormat;
      this.inputX12Version = next.inputX12Version;
      this.outputX12Version = next.outputX12Version;
      this.inputFormatPicked = next.inputFormatPicked;
      this.outputFormatPicked = next.outputFormatPicked;
      this.docIdentifier = next.docIdentifier;
      this.tmsScheme = next.tmsScheme;
      this.nameTouched = next.nameTouched;
      this.savedId = next.savedId;
      this.storageKey = next.storageKey;
      this.isDirty = next.isDirty;
      this.lastSavedAt = next.lastSavedAt;
      this.saveMode = next.saveMode;
      this.saveStatus = next.saveStatus;
      this.saveError = next.saveError;
      this.saveErrorMode = next.saveErrorMode;
      this.persistenceWarning = next.persistenceWarning;
      this.inputDefinition = emptyDefinition();
      this.outputDefinition = emptyDefinition();
      this.defaultSchema = emptyDefaultSchema();
      this.mappings = [];
      this.selectedSourceId = null;
      this.selectedTargetId = null;
      this.selectedMappingId = null;
      this.actionError = '';
      this.sideNotice = { input: '', output: '' };
      this.savedList = savedList;
      this.persistSession();
    },
    backToConfiguration() {
      this.view = 'configuration';
      this.persistSession();
    },
    openEditor() {
      if (!this.canOpenEditor) return false;
      this.view = 'edit';
      this.actionError = '';
      this.persistSession();
      return true;
    },
    async uploadDefinition(side, file) {
      const slot = side === 'input' ? 'inputDefinition' : 'outputDefinition';
      const token = ++uploadTokens[side];
      const previous = JSON.parse(JSON.stringify(this[slot]));
      this.actionError = '';
      this.sideNotice = { ...this.sideNotice, [side]: '' };
      this[slot] = {
        ...previous,
        activity: 'reading',
        progress: 8,
        pendingFileName: file.name,
        error: ''
      };
      try {
        const parsed = await parseDefinitionFile(file, side, (progress) => {
          if (uploadTokens[side] !== token || !this[slot].activity) return;
          this[slot].progress = progress;
          this[slot].activity = progress >= 92 ? 'parsing' : 'reading';
        });
        if (uploadTokens[side] !== token) return { ok: false, error: 'A newer file replaced this upload.' };
        const definition = definitionFromParse(file, parsed);
        const next = applyParsedDefinition(plainSession(this), side, definition);
        this.inputDefinition = next.inputDefinition;
        this.outputDefinition = next.outputDefinition;
        this.mappings = next.mappings;
        this.sideNotice = next.sideNotice;
        this.isDirty = true;
        this.saveStatus = 'idle';
        if (!this.nameTouched) {
          if (this.partnerName.trim() && this.transactionCode.trim()) {
            this.mappingName = `${this.partnerName.trim()} ${this.transactionCode.trim()}`;
          } else {
            const inputReady = this.inputDefinition.status === 'ready';
            const outputReady = this.outputDefinition.status === 'ready';
            if (inputReady && outputReady) {
              this.mappingName = `${fileBaseName(this.inputDefinition.fileName)} to ${fileBaseName(this.outputDefinition.fileName)}`;
            } else if (inputReady) {
              this.mappingName = fileBaseName(this.inputDefinition.fileName);
            } else if (outputReady) {
              this.mappingName = fileBaseName(this.outputDefinition.fileName);
            }
          }
        }
        this.persistSession();
        return { ok: true };
      } catch (error) {
        if (uploadTokens[side] !== token) return { ok: false, error: 'A newer file replaced this upload.' };
        const message = error?.message || 'The definition could not be parsed.';
        if (previous.status === 'ready') {
          this[slot] = {
            ...previous,
            activity: null,
            progress: 0,
            pendingFileName: '',
            error: `${file.name} was not applied. ${message}`
          };
        } else {
          this[slot] = {
            ...emptyDefinition(),
            status: 'error',
            fileName: file.name,
            fileSize: file.size || 0,
            fileType: extensionOf(file.name),
            error: message
          };
        }
        this.persistSession();
        return { ok: false, error: this[slot].error };
      }
    },
    removeDefinition(side) {
      const next = clearDefinition(plainSession(this), side);
      this.inputDefinition = next.inputDefinition;
      this.outputDefinition = next.outputDefinition;
      this.mappings = next.mappings;
      this.sideNotice = next.sideNotice;
      this.isDirty = true;
      this.saveStatus = 'idle';
      this.selectedSourceId = null;
      this.selectedTargetId = null;
      this.selectedMappingId = null;
      this.persistSession();
    },
    selectField(side, id) {
      this.actionError = '';
      this.selectedMappingId = null;
      if (side === 'source') this.selectedSourceId = this.selectedSourceId === id ? null : id;
      else this.selectedTargetId = this.selectedTargetId === id ? null : id;
      if (this.selectedSourceId && this.selectedTargetId) this.createMapping();
    },
    selectMapping(id) {
      this.selectedMappingId = this.selectedMappingId === id ? null : id;
      this.selectedSourceId = null;
      this.selectedTargetId = null;
      this.actionError = '';
    },
    createMapping() {
      const binding = editorBinding(plainSession(this));
      const source = findNode(binding.sourceSchema, this.selectedSourceId);
      const target = findNode(binding.targetSchema, this.selectedTargetId);
      const result = createMapping({ source, target, existing: this.mappings });
      if (!result.ok) {
        this.actionError = result.error;
        return result;
      }
      this.mappings = [...this.mappings, result.mapping];
      this.selectedMappingId = result.mapping.id;
      this.selectedSourceId = null;
      this.selectedTargetId = null;
      this.actionError = '';
      this.isDirty = true;
      this.saveStatus = 'idle';
      this.persistSession();
      return result;
    },
    editSchemaField(side, id, patch) {
      this.replaceSchema(side, (schema) => updateSchemaField(schema, id, patch));
    },
    saveSchemaRule(side, id, rule) {
      this.replaceSchema(side, (schema) => updateSchemaRule(schema, id, rule));
    },
    clearSchemaRule(side, id) {
      this.replaceSchema(side, (schema) => updateSchemaRule(schema, id, null));
    },
    insertSchemaNode(side, parentId, kind) {
      this.replaceSchema(side, (schema) => insertSchemaChild(schema, parentId, kind));
    },
    addSchemaChildren(side, parentId, specs) {
      this.replaceSchema(side, (schema) => insertSchemaSpecs(schema, parentId, specs));
    },
    pasteSchemaNode(side, targetId, clipboard, position) {
      this.replaceSchema(side, (schema) => pasteSchemaNode(schema, targetId, clipboard, position));
    },
    deleteSchemaField(side, id) {
      const slot = side === 'source' ? 'inputDefinition' : 'outputDefinition';
      const current = this[slot]?.schema;
      if (!current) return;
      const result = removeSchemaField(current, id);
      if (!result.removedIds.length) return;
      this.replaceSchema(side, () => result.schema, result.removedIds);
    },
    replaceSchema(side, build, removedIds = []) {
      const slot = side === 'source' ? 'inputDefinition' : 'outputDefinition';
      const current = this[slot]?.schema;
      if (!current) return;
      const nextSchema = build(current);
      if (!nextSchema) return;
      this[slot] = { ...this[slot], schema: nextSchema, fieldCount: countFields(nextSchema) };
      const removed = new Set(removedIds);
      if (removed.size) {
        this.mappings = this.mappings.filter((item) => !removed.has(item.sourceFieldId) && !removed.has(item.targetFieldId));
        if (removed.has(this.selectedSourceId)) this.selectedSourceId = null;
        if (removed.has(this.selectedTargetId)) this.selectedTargetId = null;
        if (this.selectedMappingId && !this.mappings.some((item) => item.id === this.selectedMappingId)) {
          this.selectedMappingId = null;
        }
      }
      this.mappings = reconcileMappings(this.mappings, this.inputDefinition.schema, this.outputDefinition.schema);
      this.isDirty = true;
      this.saveStatus = this.saveStatus === 'saved' ? 'idle' : this.saveStatus;
      this.persistSession();
    },
    removeMapping(id) {
      const next = this.mappings.filter((item) => item.id !== id);
      if (next.length === this.mappings.length) return;
      this.mappings = next;
      if (this.selectedMappingId === id) this.selectedMappingId = null;
      this.isDirty = true;
      this.saveStatus = 'idle';
      this.persistSession();
    },
    removeInvalidMappings() {
      const next = this.mappings.filter((item) => !item.invalid);
      if (next.length === this.mappings.length) return;
      this.mappings = next;
      if (!next.some((item) => item.id === this.selectedMappingId)) this.selectedMappingId = null;
      this.isDirty = true;
      this.saveStatus = 'idle';
      this.persistSession();
    },
    resetMappings() {
      if (!this.mappings.length) return;
      this.mappings = [];
      this.selectedMappingId = null;
      this.actionError = '';
      this.isDirty = true;
      this.saveStatus = 'idle';
      this.persistSession();
    },
    receiveDefaultSchema(payload) {
      const next = attachDefaultSchema(plainSession(this), payload);
      this.defaultSchema = next.defaultSchema;
      this.persistSession();
    },
    bindLoadedDefaultSchema() {
      const next = bindDefaultSchema(plainSession(this));
      this.inputDefinition = next.inputDefinition;
      this.outputDefinition = next.outputDefinition;
      this.mappings = next.mappings;
      this.defaultSchema = next.defaultSchema;
      this.sideNotice = next.sideNotice;
      this.isDirty = true;
      this.saveStatus = 'idle';
      this.persistSession();
    },
    async save(options = {}) {
      this.saveStatus = 'saving';
      this.saveError = '';
      const record = {
        id: this.savedId || `mapcfg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        name: String(this.mappingName || '').trim(),
        partnerName: String(this.partnerName || '').trim(),
        partnerGsId: String(this.partnerGsId || '').trim(),
        transactionCode: String(this.transactionCode || '').trim(),
        mappingDirection: this.mappingDirection === 'in' ? 'in' : 'out',
        sourceFormat: this.sourceFormat || '',
        targetFormat: this.targetFormat || '',
        sourceX12Version: this.sourceX12Version || '',
        targetX12Version: this.targetX12Version || '',
        inputFormat: this.inputFormat || '',
        outputFormat: this.outputFormat || '',
        inputX12Version: this.inputX12Version || '',
        outputX12Version: this.outputX12Version || '',
        inputFormatPicked: Boolean(this.inputFormatPicked),
        outputFormatPicked: Boolean(this.outputFormatPicked),
        docIdentifier: String(this.docIdentifier || '').trim(),
        tmsScheme: this.tmsScheme || '',
        storageKey: this.storageKey || '',
        savedAt: new Date().toISOString(),
        inputDefinition: { ...this.inputDefinition, activity: null, progress: 0, pendingFileName: '' },
        outputDefinition: { ...this.outputDefinition, activity: null, progress: 0, pendingFileName: '' },
        mappings: this.mappings,
        defaultSchema: this.defaultSchema || emptyDefaultSchema()
      };
      if (!record.name) {
        this.saveStatus = 'error';
        this.saveError = 'Enter a mapping name before saving.';
        this.saveErrorMode = '';
        return { ok: false, mode: 'client', error: this.saveError };
      }
      if (!record.partnerName || !record.transactionCode) {
        this.saveStatus = 'error';
        this.saveError = 'Choose a partner and transaction before saving to S3.';
        this.saveErrorMode = '';
        return { ok: false, mode: 'client', error: this.saveError };
      }
      if (!record.inputDefinition?.schema && !record.outputDefinition?.schema) {
        this.saveStatus = 'error';
        this.saveError = 'Upload an input definition or an output definition before saving.';
        this.saveErrorMode = '';
        return { ok: false, mode: 'client', error: this.saveError };
      }
      let existed = false;
      if (!options.forceClient) {
        try {
          const stored = await saveMappingFile(record);
          record.storageKey = stored.key;
          existed = stored.existed;
        } catch (error) {
          this.saveStatus = 'error';
          this.saveError = error?.message || 'The mapping could not be saved to S3.';
          this.saveErrorMode = 's3';
          return { ok: false, mode: 's3', error: this.saveError };
        }
      }
      const result = await saveMappingRecord(record, { ...options, forceClient: true });
      if (!result.ok && options.forceClient) {
        this.saveStatus = 'error';
        this.saveError = result.error || 'Save failed.';
        this.saveErrorMode = result.mode || '';
        return result;
      }
      this.saveErrorMode = '';
      this.savedId = record.id;
      this.storageKey = record.storageKey || '';
      if (!result.ok) this.persistenceWarning = 'Saved in S3. The browser copy could not be updated.';
      this.nameTouched = true;
      this.lastSavedAt = record.savedAt;
      this.saveMode = options.forceClient ? 'client' : (existed ? 's3-updated' : 's3-created');
      this.isDirty = false;
      this.saveStatus = 'saved';
      this.saveError = '';
      if (result.warning) this.persistenceWarning = result.warning;
      this.refreshSavedList();
      this.persistSession();
      return { ok: true, mode: this.saveMode, storageKey: this.storageKey };
    },
    loadSaved(id) {
      const record = getSavedMapping(id);
      if (!record) return { ok: false, error: 'That saved mapping could not be found.' };
      this.savedId = record.id;
      this.mappingName = record.name || '';
      this.partnerName = record.partnerName || '';
      this.partnerGsId = record.partnerGsId || '';
      this.transactionCode = record.transactionCode || '';
      this.mappingDirection = record.mappingDirection === 'in' ? 'in' : 'out';
      this.sourceFormat = record.sourceFormat || '';
      this.targetFormat = record.targetFormat || '';
      this.sourceX12Version = record.sourceX12Version || '';
      this.targetX12Version = record.targetX12Version || '';
      this.inputFormat = record.inputFormat || '';
      this.outputFormat = record.outputFormat || '';
      this.inputX12Version = record.inputX12Version || '';
      this.outputX12Version = record.outputX12Version || '';
      this.inputFormatPicked = Boolean(record.inputFormatPicked);
      this.outputFormatPicked = Boolean(record.outputFormatPicked);
      this.docIdentifier = record.docIdentifier || '';
      this.tmsScheme = record.tmsScheme || '';
      this.nameTouched = true;
      this.storageKey = record.storageKey || '';
      this.inputDefinition = { ...emptyDefinition(), ...(record.inputDefinition || {}), activity: null, pendingFileName: '' };
      this.outputDefinition = { ...emptyDefinition(), ...(record.outputDefinition || {}), activity: null, pendingFileName: '' };
      this.defaultSchema = { ...emptyDefaultSchema(), ...(record.defaultSchema || {}) };
      this.mappings = reconcileMappings(record.mappings || [], this.inputDefinition.schema, this.outputDefinition.schema);
      this.isDirty = false;
      this.saveStatus = 'idle';
      this.saveError = '';
      this.saveErrorMode = '';
      this.lastSavedAt = record.savedAt || null;
      this.saveMode = record.storageKey ? 's3-updated' : 'client';
      this.selectedSourceId = null;
      this.selectedTargetId = null;
      this.selectedMappingId = null;
      this.actionError = '';
      this.sideNotice = { input: '', output: '' };
      this.view = 'configuration';
      this.persistSession();
      return { ok: true };
    },
    deleteSaved(id) {
      const result = deleteSavedMapping(id);
      if (!result.ok) return result;
      if (this.savedId === id) this.savedId = null;
      this.refreshSavedList();
      return result;
    }
  }
});

function plainSession(store) {
  return {
    ...emptySession(),
    inputDefinition: store.inputDefinition,
    outputDefinition: store.outputDefinition,
    mappings: store.mappings,
    sideNotice: store.sideNotice,
    defaultSchema: store.defaultSchema,
    mappingName: store.mappingName
  };
}

function safeSavedList() {
  try {
    return listSavedMappings();
  } catch (error) {
    return [];
  }
}

function extensionOf(fileName) {
  const match = String(fileName || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
}
