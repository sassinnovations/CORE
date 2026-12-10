import { countFields, stampSchema } from './schemaParserService';
import { editorBinding, newlyInvalidCount, reconcileMappings } from './mappingService';

export function emptyDefinition() {
  return {
    fileName: '',
    fileSize: 0,
    fileType: '',
    format: '',
    schema: null,
    status: 'empty',
    activity: null,
    progress: 0,
    pendingFileName: '',
    error: '',
    warnings: [],
    fieldCount: 0
  };
}

export function emptyDefaultSchema() {
  return {
    schema: null,
    status: 'not_provided',
    role: null,
    direction: 'input-to-output',
    fileName: '',
    warnings: [],
    bound: false
  };
}

export function emptySession() {
  return {
    view: 'configuration',
    mappingName: '',
    partnerName: '',
    partnerGsId: '',
    transactionCode: '',
    mappingDirection: 'out',
    sourceFormat: '',
    targetFormat: '',
    sourceX12Version: '',
    targetX12Version: '',
    inputFormat: '',
    outputFormat: '',
    inputX12Version: '',
    outputX12Version: '',
    inputFormatPicked: false,
    outputFormatPicked: false,
    docIdentifier: '',
    tmsScheme: '',
    nameTouched: false,
    savedId: null,
    storageKey: '',
    isDirty: false,
    lastSavedAt: null,
    saveMode: null,
    saveStatus: 'idle',
    saveError: '',
    saveErrorMode: '',
    persistenceWarning: '',
    inputDefinition: emptyDefinition(),
    outputDefinition: emptyDefinition(),
    defaultSchema: emptyDefaultSchema(),
    mappings: [],
    selectedSourceId: null,
    selectedTargetId: null,
    selectedMappingId: null,
    actionError: '',
    sideNotice: { input: '', output: '' },
    savedList: []
  };
}

export function cloneSession(session) {
  return JSON.parse(JSON.stringify(session));
}

export function definitionFromParse(file, parsed) {
  return {
    ...emptyDefinition(),
    fileName: file?.name || parsed.fileName || '',
    fileSize: file?.size || 0,
    fileType: fileExtension(file?.name || parsed.fileName || ''),
    format: parsed.format,
    schema: parsed.schema,
    status: 'ready',
    progress: 100,
    warnings: parsed.warnings || [],
    fieldCount: parsed.fieldCount,
    error: ''
  };
}

export function applyParsedDefinition(session, side, definition) {
  if (side !== 'input' && side !== 'output') {
    throw new Error('Definition side must be input or output.');
  }
  const next = cloneSession(session);
  const slot = side === 'input' ? 'inputDefinition' : 'outputDefinition';
  const previousMappings = next.mappings;
  next[slot] = { ...emptyDefinition(), ...definition, activity: null, pendingFileName: '' };
  next.mappings = reconcileMappings(previousMappings, next.inputDefinition.schema, next.outputDefinition.schema);
  next.isDirty = true;
  next.sideNotice = {
    ...(next.sideNotice || { input: '', output: '' }),
    [side]: noticeForReplacement(previousMappings, next.mappings, side)
  };
  return next;
}

export function clearDefinition(session, side) {
  return applyParsedDefinition(session, side, emptyDefinition());
}

export function editorSchemas(session) {
  return editorBinding(session);
}

export function attachDefaultSchema(session, payload) {
  if (!payload || !['source', 'target', 'reference'].includes(payload.role)) {
    throw new Error('Default schema role must be source, target, or reference. It is not placed on a side automatically.');
  }
  const next = cloneSession(session);
  next.defaultSchema = {
    schema: payload.schema || null,
    status: payload.schema ? 'ready' : 'not_loaded',
    role: payload.role,
    direction: payload.direction || 'input-to-output',
    fileName: payload.fileName || '',
    warnings: payload.warnings || [],
    bound: false
  };
  return next;
}

export function bindDefaultSchema(session) {
  const role = session.defaultSchema?.role;
  if (role !== 'source' && role !== 'target') {
    throw new Error('The default schema can only be bound when its role is source or target.');
  }
  if (!session.defaultSchema?.schema) {
    throw new Error('No default schema is loaded.');
  }
  const side = role === 'source' ? 'input' : 'output';
  const schema = stampSchema(session.defaultSchema.schema, side);
  const definition = {
    ...emptyDefinition(),
    fileName: session.defaultSchema.fileName || 'Default schema',
    fileType: 'default-schema',
    format: 'Default schema',
    schema,
    status: 'ready',
    fieldCount: countFields(schema),
    warnings: session.defaultSchema.warnings || []
  };
  const next = applyParsedDefinition(session, side, definition);
  next.defaultSchema = { ...next.defaultSchema, bound: true };
  return next;
}

export function hydrateSession(data) {
  if (!data || data.version !== 1) return null;
  const session = emptySession();
  session.view = data.view === 'edit' ? 'edit' : 'configuration';
  session.mappingName = data.mappingName || '';
  session.partnerName = data.partnerName || '';
  session.partnerGsId = data.partnerGsId || '';
  session.transactionCode = data.transactionCode || '';
  session.mappingDirection = data.mappingDirection === 'in' ? 'in' : 'out';
  session.sourceFormat = data.sourceFormat || '';
  session.targetFormat = data.targetFormat || '';
  session.sourceX12Version = data.sourceX12Version || '';
  session.targetX12Version = data.targetX12Version || '';
  session.inputFormat = data.inputFormat || '';
  session.outputFormat = data.outputFormat || '';
  session.inputX12Version = data.inputX12Version || '';
  session.outputX12Version = data.outputX12Version || '';
  session.inputFormatPicked = Boolean(data.inputFormatPicked);
  session.outputFormatPicked = Boolean(data.outputFormatPicked);
  session.docIdentifier = data.docIdentifier || '';
  session.tmsScheme = data.tmsScheme || '';
  session.nameTouched = Boolean(data.nameTouched);
  session.savedId = data.savedId || null;
  session.storageKey = data.storageKey || '';
  session.isDirty = Boolean(data.isDirty);
  session.lastSavedAt = data.lastSavedAt || null;
  session.saveMode = data.saveMode || null;
  session.inputDefinition = { ...emptyDefinition(), ...(data.inputDefinition || {}), activity: null, progress: 0, pendingFileName: '' };
  session.outputDefinition = { ...emptyDefinition(), ...(data.outputDefinition || {}), activity: null, progress: 0, pendingFileName: '' };
  session.defaultSchema = { ...emptyDefaultSchema(), ...(data.defaultSchema || {}), bound: Boolean(data.defaultSchema?.bound) };
  session.mappings = Array.isArray(data.mappings) ? data.mappings : [];
  const ready = session.inputDefinition.status === 'ready' || session.outputDefinition.status === 'ready';
  if (!ready) session.view = 'configuration';
  return session;
}

export function sessionPayload(state) {
  return {
    version: 1,
    view: state.view,
    mappingName: state.mappingName,
    partnerName: state.partnerName,
    partnerGsId: state.partnerGsId,
    transactionCode: state.transactionCode,
    mappingDirection: state.mappingDirection === 'in' ? 'in' : 'out',
    sourceFormat: state.sourceFormat || '',
    targetFormat: state.targetFormat || '',
    sourceX12Version: state.sourceX12Version || '',
    targetX12Version: state.targetX12Version || '',
    docIdentifier: state.docIdentifier || '',
    tmsScheme: state.tmsScheme || '',
    nameTouched: state.nameTouched,
    savedId: state.savedId,
    storageKey: state.storageKey || '',
    isDirty: state.isDirty,
    lastSavedAt: state.lastSavedAt,
    inputFormat: state.inputFormat || '',
    outputFormat: state.outputFormat || '',
    inputX12Version: state.inputX12Version || '',
    outputX12Version: state.outputX12Version || '',
    inputFormatPicked: Boolean(state.inputFormatPicked),
    outputFormatPicked: Boolean(state.outputFormatPicked),
    saveMode: state.saveMode,
    inputDefinition: {
      ...state.inputDefinition,
      activity: null,
      progress: 0,
      pendingFileName: ''
    },
    outputDefinition: {
      ...state.outputDefinition,
      activity: null,
      progress: 0,
      pendingFileName: ''
    },
    defaultSchema: state.defaultSchema,
    mappings: state.mappings
  };
}

function noticeForReplacement(before, after, side) {
  const count = newlyInvalidCount(before, after);
  if (!count) return '';
  const label = side === 'input' ? 'input' : 'output';
  return `${count} mapping${count === 1 ? '' : 's'} no longer match the ${label} definition and are marked invalid.`;
}

function fileExtension(fileName) {
  const match = String(fileName || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
}
