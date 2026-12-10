<template>
  <section class="studio">
    <header class="top">
      <button type="button" class="back" @click="goBack">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Back
      </button>
      <span class="avatar">{{ initial }}</span>
      <div class="who">
        <input
          :value="store.partnerName"
          list="studio-partners"
          type="text"
          maxlength="120"
          placeholder="Partner"
          aria-label="Partner"
          @input="onPartner($event.target.value)"
          @change="onPartnerCommit($event.target.value)"
        />
        <span class="sep">—</span>
        <input
          class="txn"
          :value="store.transactionCode"
          type="text"
          maxlength="8"
          placeholder="Transaction"
          aria-label="Transaction"
          @input="onTransaction($event.target.value)"
        />
      </div>
      <button v-if="tab !== 'compose'" type="button" class="new-map" @click="requestNewMap">New mapping</button>
      <button type="button" class="direction" @click="toggleDirection">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h8M8 5l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        {{ store.mappingDirection === 'out' ? 'Outbound' : 'Inbound' }}
      </button>
      <datalist id="studio-partners">
        <option v-for="partner in partnerOptions" :key="partnerKey(partner)" :value="partner.PartnerName" />
      </datalist>
    </header>

    <div v-if="tab === 'configure'" class="panels">
      <section class="fold" :class="{ open: filesOpen }">
        <button type="button" class="fold-head files" @click="filesOpen = !filesOpen">
          <span class="fold-icon files">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4.5A1.5 1.5 0 0 1 3.5 3H6l1.2 1.5H12.5A1.5 1.5 0 0 1 14 6v6.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 12.5v-8Z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>
          </span>
          <strong>Files</strong>
          <svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
        <div v-if="filesOpen" class="fold-body">
          <div class="schema-head">
            <h3>Schema Definition Files <span>*</span></h3>
            <div class="conversion">
              <span>Conversion</span>
              <strong>{{ inputFormatLabel }}</strong>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M9 5l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
              <strong>{{ outputFormatLabel }}</strong>
            </div>
          </div>

          <div class="file-details">
            <label class="detail">
              <span>Source Format</span>
              <select :value="store.sourceFormat" aria-label="Source format" @change="onSourceFormat($event.target.value)">
                <option value="">Select format</option>
                <option v-for="format in definitionFormats" :key="'source-' + format" :value="format">{{ format }}</option>
              </select>
              <select v-if="store.sourceFormat === 'X12'" :value="store.sourceX12Version" aria-label="Source X12 version" @change="store.setFileDetails({ sourceX12Version: $event.target.value })">
                <option value="">Select version</option>
                <option v-for="version in x12Versions" :key="'source-ver-' + version" :value="version">{{ version }}</option>
              </select>
            </label>
            <label class="detail">
              <span>Target Format</span>
              <select :value="store.targetFormat" aria-label="Target format" @change="onTargetFormat($event.target.value)">
                <option value="">Select format</option>
                <option v-for="format in definitionFormats" :key="'target-' + format" :value="format">{{ format }}</option>
              </select>
              <select v-if="store.targetFormat === 'X12'" :value="store.targetX12Version" aria-label="Target X12 version" @change="store.setFileDetails({ targetX12Version: $event.target.value })">
                <option value="">Select version</option>
                <option v-for="version in x12Versions" :key="'target-ver-' + version" :value="version">{{ version }}</option>
              </select>
            </label>
            <label class="detail">
              <span>Doc Identifier</span>
              <input
                :value="store.docIdentifier"
                type="text"
                maxlength="80"
                placeholder="e.g. ShipmentOrder"
                aria-label="Doc identifier"
                @input="store.setFileDetails({ docIdentifier: $event.target.value })"
              />
            </label>
            <label class="detail">
              <span>Match to TMS Scheme</span>
              <select :value="store.tmsScheme" aria-label="Match to TMS scheme" @change="store.setFileDetails({ tmsScheme: $event.target.value })">
                <option value="">Select scheme</option>
                <option v-for="scheme in tmsSchemes" :key="scheme.code" :value="scheme.code">{{ scheme.code }} — {{ scheme.name }}</option>
              </select>
            </label>
          </div>

          <div class="file-cards">
            <article class="slot" :class="{ filled: inputReady }">
              <header>
                <h4>Input Definition</h4>
                <select v-model="inputFormat" aria-label="Input format">
                  <option value="">— Select type —</option>
                  <option v-for="format in definitionFormats" :key="'in-' + format" :value="format">{{ format }}</option>
                </select>
                <select v-if="inputFormat === 'X12'" v-model="inputX12Version" aria-label="Input X12 version">
                  <option value="">— version —</option>
                  <option v-for="version in x12Versions" :key="'in-ver-' + version" :value="version">{{ version }}</option>
                </select>
              </header>
              <button v-if="inputReady" type="button" class="filled-file" @click="pick('input')">
                <span class="check" aria-hidden="true">✓</span>
                <span class="filled-copy">
                  <strong>Input Definition</strong>
                  <small :title="store.inputDefinition.fileName">{{ store.inputDefinition.fileName }}</small>
                </span>
                <span class="icon-btn" title="View definition" @click.stop="preview = 'input'">
                  <svg viewBox="0 0 16 16"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>
                </span>
                <span class="icon-btn" title="Replace file">
                  <svg viewBox="0 0 16 16"><path d="M8 2.5v7M5.5 5 8 2.5 10.5 5M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
              </button>
              <button v-else type="button" class="empty-file" @click="pick('input')">
                <svg viewBox="0 0 16 16"><path d="M8 3v7M5 6l3-3 3 3M3.5 13h9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <strong>Input Definition</strong>
                <small>{{ store.inputDefinition.activity ? 'Reading file…' : uploadHint(inputFormat) }}</small>
              </button>
              <p v-if="store.inputDefinition.error" class="slot-error">{{ store.inputDefinition.error }}</p>
            </article>

            <article class="slot" :class="{ filled: outputReady }">
              <header>
                <h4>Output Definition</h4>
                <select v-model="outputFormat" aria-label="Output format">
                  <option value="">— Select type —</option>
                  <option v-for="format in definitionFormats" :key="'out-' + format" :value="format">{{ format }}</option>
                </select>
                <select v-if="outputFormat === 'X12'" v-model="outputX12Version" aria-label="Output X12 version">
                  <option value="">— version —</option>
                  <option v-for="version in x12Versions" :key="'out-ver-' + version" :value="version">{{ version }}</option>
                </select>
              </header>
              <button v-if="outputReady" type="button" class="filled-file" @click="pick('output')">
                <span class="check" aria-hidden="true">✓</span>
                <span class="filled-copy">
                  <strong>Output Definition</strong>
                  <small :title="store.outputDefinition.fileName">{{ store.outputDefinition.fileName }}</small>
                </span>
                <span class="icon-btn" title="View definition" @click.stop="preview = 'output'">
                  <svg viewBox="0 0 16 16"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>
                </span>
                <span class="icon-btn" title="Replace file">
                  <svg viewBox="0 0 16 16"><path d="M8 2.5v7M5.5 5 8 2.5 10.5 5M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
              </button>
              <button v-else type="button" class="empty-file" @click="pick('output')">
                <svg viewBox="0 0 16 16"><path d="M8 3v7M5 6l3-3 3 3M3.5 13h9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <strong>Output Definition</strong>
                <small>{{ store.outputDefinition.activity ? 'Reading file…' : uploadHint(outputFormat) }}</small>
              </button>
              <p v-if="store.outputDefinition.error" class="slot-error">{{ store.outputDefinition.error }}</p>
            </article>

            <article class="slot spec">
              <header>
                <h4>Specification Docs</h4>
              </header>
              <button type="button" class="empty-file" @click="pick('spec')">
                <svg viewBox="0 0 16 16"><path d="M8 3v7M5 6l3-3 3 3M3.5 13h9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <strong v-if="!specDocs.length">Specification Docs</strong>
                <strong v-else>{{ specDocs.length }} file{{ specDocs.length === 1 ? '' : 's' }}</strong>
                <small>Optional — upload one or more PDF, Word, Markdown, or text specs</small>
              </button>
              <ul v-if="specDocs.length" class="spec-list">
                <li v-for="doc in specDocs" :key="doc.id">
                  <span>{{ doc.name }}</span>
                  <button type="button" aria-label="Remove specification" @click="specDocs = specDocs.filter((item) => item.id !== doc.id)">×</button>
                </li>
              </ul>
            </article>
          </div>

          <div class="samples">
            <header>
              <h3>Sample Files</h3>
              <p><span class="info">i</span> Every sample input requires its corresponding sample output.</p>
            </header>
            <div class="sample-table">
              <div class="sample-head">
                <span>#</span>
                <span>Sample input file <b>*</b></span>
                <span>Sample output file <b>*</b></span>
              </div>
              <div v-for="(row, index) in samples" :key="row.id" class="sample-row">
                <span class="num">{{ index + 1 }}</span>
                <div class="pair">
                  <button v-if="row.inputName" type="button" class="chip">
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h5L12.5 6v7.5h-8.5v-11Z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
                    <span>{{ row.inputName }}</span>
                    <i aria-hidden="true" @click.stop>◉</i>
                    <b @click.stop="row.inputName = ''">×</b>
                  </button>
                  <button v-else type="button" class="chip ghost" @click="pickSample(row, 'input')">Upload sample input</button>
                  <span class="link" aria-hidden="true">⇄</span>
                  <button v-if="row.outputName" type="button" class="chip">
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h5L12.5 6v7.5h-8.5v-11Z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
                    <span>{{ row.outputName }}</span>
                    <b @click.stop="row.outputName = ''">×</b>
                  </button>
                  <button v-else type="button" class="chip ghost" @click="pickSample(row, 'output')">Upload sample output</button>
                </div>
                <button type="button" class="add" title="Add sample pair" @click="addSample">+</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="fold" :class="{ open: buildOpen }">
        <button type="button" class="fold-head build" @click="buildOpen = !buildOpen">
          <span class="fold-icon build">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1.5 4 9h3.2L6.5 14.5 12 7H8.7L9 1.5Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>
          </span>
          <strong>Build</strong>
          <svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
        <div v-if="buildOpen" class="fold-body">
          <div class="build-grid">
            <article class="build-card">
              <header>
                <h3>MAP Builder</h3>
              </header>
              <p class="build-note">{{ store.mappings.length ? `${store.mappings.length} field mapping${store.mappings.length === 1 ? '' : 's'}` : 'Edit to map fields.' }}</p>
              <button type="button" class="btn edit" :disabled="!store.canOpenEditor" @click="openCompose">Edit</button>
            </article>

            <!--
            <article class="build-card">
              <header>
                <h3>Generate</h3>
              </header>
              <p class="meta">Last generated —</p>
              <button type="button" class="btn danger">Generate</button>
            </article>

            <article class="build-card">
              <header>
                <h3>Deploy</h3>
              </header>
              <p class="meta">Last deployed —</p>
              <p class="warn-line">Not generated yet</p>
              <button type="button" class="btn deploy">Deploy to UAT</button>
            </article>
            -->
          </div>
        </div>
      </section>
    </div>

    <div v-else class="compose">
      <EditMap embedded @back="tab = 'configure'" />
    </div>

    <input ref="inputFile" class="hidden" type="file" :accept="definitionAccept" @change="onPicked" />
    <input ref="specFile" class="hidden" type="file" accept=".pdf,.doc,.docx,.md,.txt,.markdown" multiple @change="onSpecs" />
    <input ref="sampleFile" class="hidden" type="file" @change="onSample" />

    <div v-if="preview" class="preview-back" @click.self="preview = ''">
      <div class="preview-card" role="dialog" aria-modal="true">
        <header>
          <h3>{{ preview === 'input' ? 'Input definition' : 'Output definition' }}</h3>
          <button type="button" @click="preview = ''">Close</button>
        </header>
        <p>{{ previewDefinition.fileName }} · {{ previewDefinition.fieldCount || 0 }} fields</p>
        <DefinitionPreview v-if="previewDefinition.schema" :nodes="previewDefinition.schema.children || []" />
      </div>
    </div>

    <ConfirmDialog
      :open="!!pending"
      :title="pending?.title || ''"
      :message="pending?.message || ''"
      :confirm-label="pending?.confirmLabel || 'Continue'"
      @cancel="pending = null"
      @confirm="confirmPending"
    />
  </section>
</template>

<script setup>
/* global defineEmits */
import { computed, onMounted, ref, watch } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import { fetchPartnerCatalog } from '@/services/mapping/partnerProcessService';
import DefinitionPreview from './DefinitionPreview.vue';
import EditMap from './EditMap.vue';
import ConfirmDialog from './ConfirmDialog.vue';

const emit = defineEmits(['back']);
const store = useNewMappingStore();
const tab = ref(store.view === 'edit' ? 'compose' : 'configure');
const filesOpen = ref(true);
const buildOpen = ref(false);
const definitionFormats = ['XML', 'X12', 'JSON', 'CSV', 'Flat File', 'EDIFACT', 'IDoc', 'HL7', 'TXT', 'Other'];
const tmsSchemes = [
  { code: '204', name: 'Load Tender' },
  { code: '210', name: 'Freight Invoice' },
  { code: '211', name: 'Bill of Lading' },
  { code: '214', name: 'Shipment Status' },
  { code: '215', name: 'Pickup Manifest' },
  { code: '216', name: 'Pickup Notification' },
  { code: '240', name: 'Package Status' },
  { code: '300', name: 'Booking Request' },
  { code: '301', name: 'Booking Confirmation' },
  { code: '304', name: 'Shipping Instructions' },
  { code: '309', name: 'Customs Manifest' },
  { code: '310', name: 'Ocean Freight Invoice' },
  { code: '315', name: 'Ocean Status' },
  { code: '322', name: 'Terminal Activity' },
  { code: '404', name: 'Rail Shipment Information' },
  { code: '410', name: 'Rail Freight Invoice' },
  { code: '856', name: 'Advance Ship Notice' },
  { code: '990', name: 'Tender Response' },
  { code: '997', name: 'Functional Acknowledgment' }
];
const x12Versions = [
  '003010', '003020', '003030', '003040', '003050', '003060', '003070',
  '004010', '004020', '004030', '004040', '004041', '004042', '004050', '004051', '004052', '004060',
  '005010', '005020', '005030', '005040', '005050',
  '006010', '006020', '006030', '006040', '006050',
  '007010', '008010'
];
const inputFormat = ref('');
const outputFormat = ref('');
const inputX12Version = ref('');
const outputX12Version = ref('');
let suppressFormatWatch = false;
const partnerOptions = ref([]);
const specDocs = ref([]);
const samples = ref([{ id: 'sample-1', inputName: '', outputName: '' }]);
const preview = ref('');
const pending = ref(null);
const inputFile = ref(null);
const specFile = ref(null);
const sampleFile = ref(null);
const pickTarget = ref('');
const sampleTarget = ref(null);

const inputReady = computed(() => store.inputDefinition.status === 'ready');
const outputReady = computed(() => store.outputDefinition.status === 'ready');
const initial = computed(() => (store.partnerName || 'P').trim().charAt(0).toUpperCase());
const inputFormatLabel = computed(() => inputFormat.value || '—');
const outputFormatLabel = computed(() => outputFormat.value || '—');
const previewDefinition = computed(() => (preview.value === 'output' ? store.outputDefinition : store.inputDefinition));

function toggleDirection() {
  store.setMappingDirection(store.mappingDirection === 'out' ? 'in' : 'out');
}

onMounted(async () => {
  const names = `${store.inputDefinition.fileName} ${store.outputDefinition.fileName}`.toLowerCase();
  if (names.includes('inbound')) store.mappingDirection = 'in';
  else if (names.includes('outbound')) store.mappingDirection = 'out';
  restoreDefinitionFormats();
  try {
    const catalog = await fetchPartnerCatalog();
    partnerOptions.value = catalog.partners || [];
  } catch (error) {
    partnerOptions.value = [];
  }
});

watch(() => store.inputDefinition.status, (status) => {
  if (status === 'ready' && !store.inputFormatPicked && !inputFormat.value) fillGuess('input');
});
watch(() => store.outputDefinition.status, (status) => {
  if (status === 'ready' && !store.outputFormatPicked && !outputFormat.value) fillGuess('output');
});
watch(inputFormat, (value) => rememberDefinitionFormat('input', value));
watch(outputFormat, (value) => rememberDefinitionFormat('output', value));
watch(inputX12Version, (value) => rememberDefinitionVersion('input', value));
watch(outputX12Version, (value) => rememberDefinitionVersion('output', value));
watch(() => store.inputFormatPicked, (picked) => {
  if (!picked) fillGuess('input');
});
watch(() => store.outputFormatPicked, (picked) => {
  if (!picked) fillGuess('output');
});

function restoreDefinitionFormats() {
  suppressFormatWatch = true;
  inputFormat.value = store.inputFormatPicked ? store.inputFormat : guessFormat(store.inputDefinition);
  outputFormat.value = store.outputFormatPicked ? store.outputFormat : guessFormat(store.outputDefinition);
  inputX12Version.value = store.inputX12Version || '';
  outputX12Version.value = store.outputX12Version || '';
  suppressFormatWatch = false;
}
function fillGuess(side) {
  suppressFormatWatch = true;
  if (side === 'input') {
    inputFormat.value = guessFormat(store.inputDefinition);
    inputX12Version.value = '';
  } else {
    outputFormat.value = guessFormat(store.outputDefinition);
    outputX12Version.value = '';
  }
  suppressFormatWatch = false;
}
function rememberDefinitionFormat(side, value) {
  if (suppressFormatWatch) return;
  const version = value === 'X12' ? (side === 'input' ? inputX12Version.value : outputX12Version.value) : '';
  if (side === 'input') {
    if (value !== 'X12') inputX12Version.value = '';
    store.setFileDetails({ inputFormat: value, inputFormatPicked: true, inputX12Version: version });
    return;
  }
  if (value !== 'X12') outputX12Version.value = '';
  store.setFileDetails({ outputFormat: value, outputFormatPicked: true, outputX12Version: version });
}
function rememberDefinitionVersion(side, value) {
  if (suppressFormatWatch) return;
  if (side === 'input') store.setFileDetails({ inputX12Version: value });
  else store.setFileDetails({ outputX12Version: value });
}
function guessFormat(definition) {
  const format = String(definition?.format || '').toLowerCase();
  const fileType = String(definition?.fileType || '').toLowerCase();
  if (!definition || definition.status !== 'ready') return '';
  if (format.includes('x12') || fileType === 'x12') return 'X12';
  if (format.includes('edifact') || fileType === 'edifact') return 'EDIFACT';
  if (format.includes('hl7') || fileType === 'hl7') return 'HL7';
  if (format.includes('idoc') || fileType === 'idoc') return 'IDoc';
  if (format.includes('json') || fileType === 'json') return 'JSON';
  if (format.includes('xml') || fileType === 'xml') return 'XML';
  if (format.includes('csv') || fileType === 'csv') return 'CSV';
  if (format.includes('flat') || fileType === 'dat' || fileType === 'flat') return 'Flat File';
  if (format.includes('text') || format.includes('txt') || fileType === 'txt') return 'TXT';
  if (fileType === 'edi') return 'X12';
  return '';
}
function onSourceFormat(value) {
  store.setFileDetails({ sourceFormat: value });
}
function onTargetFormat(value) {
  store.setFileDetails({ targetFormat: value });
}
function uploadHint(format) {
  if (format === 'X12') return 'Upload an X12 file (.edi, .x12, .txt)';
  if (format === 'EDIFACT') return 'Upload an EDIFACT file (.edi, .edifact, .txt)';
  if (format === 'HL7') return 'Upload an HL7 file (.hl7, .txt)';
  if (format === 'IDoc') return 'Upload an IDoc file (.idoc, .txt, .xml)';
  if (format === 'XML') return 'Upload a sample XML document';
  if (format === 'JSON') return 'Upload JSON or JSON Schema';
  if (format === 'CSV') return 'Upload a CSV definition with Field Name and Path columns';
  if (format === 'Flat File') return 'Upload a flat file (.txt, .dat, .flat)';
  if (format === 'TXT') return 'Upload a text definition (.txt)';
  if (format === 'Other') return 'Upload JSON, XML, EDI, HL7, IDoc, CSV, Excel, or text';
  return 'Upload the definition file';
}
function partnerKey(partner) {
  return `${partner.PartnerName || ''}:${partner.partner_GSId || ''}`;
}
function savedOnScreen() {
  return (store.savedList || []).find((item) => item.id === store.savedId) || null;
}
function onPartner(value) {
  const match = partnerOptions.value.find((partner) => partner.PartnerName === value);
  store.setMappingContext({
    partnerName: value,
    partnerGsId: match ? (match.partner_GSId || '') : store.partnerGsId,
    transactionCode: store.transactionCode
  });
}
function onPartnerCommit(value) {
  const saved = savedOnScreen();
  const hasFiles = inputReady.value || outputReady.value;
  if (!saved || !hasFiles || value.trim() === (saved.partnerName || '').trim()) return;
  const match = partnerOptions.value.find((partner) => partner.PartnerName === value);
  const transactionCode = store.transactionCode;
  store.startAnotherMapping();
  if (!value.trim()) return;
  store.setMappingContext({
    partnerName: value,
    partnerGsId: match ? (match.partner_GSId || '') : '',
    transactionCode
  });
}
function onTransaction(value) {
  store.setMappingContext({
    partnerName: store.partnerName,
    partnerGsId: store.partnerGsId,
    transactionCode: String(value || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 8)
  });
}
function pick(target) {
  pickTarget.value = target;
  const input = target === 'spec' ? specFile.value : inputFile.value;
  if (input) {
    input.value = '';
    input.click();
  }
}
function onPicked(event) {
  const file = event.target.files && event.target.files[0];
  const side = pickTarget.value;
  if (!file || (side !== 'input' && side !== 'output')) return;
  const definition = side === 'input' ? store.inputDefinition : store.outputDefinition;
  if (definition.status === 'ready' && store.mappings.length) {
    pending.value = {
      kind: 'replace',
      side,
      file,
      title: `Replace the ${side} definition?`,
      message: 'Existing mappings are kept, then checked against the new file. Mappings whose fields are no longer present are marked invalid.',
      confirmLabel: 'Replace'
    };
    return;
  }
  store.uploadDefinition(side, file);
}
function onSpecs(event) {
  const files = Array.from(event.target.files || []);
  files.forEach((file) => {
    specDocs.value.push({ id: `${Date.now()}-${file.name}`, name: file.name });
  });
}
function pickSample(row, side) {
  sampleTarget.value = { row, side };
  if (sampleFile.value) {
    sampleFile.value.value = '';
    sampleFile.value.click();
  }
}
function onSample(event) {
  const file = event.target.files && event.target.files[0];
  if (!file || !sampleTarget.value) return;
  sampleTarget.value.row[sampleTarget.value.side === 'input' ? 'inputName' : 'outputName'] = file.name;
}
function addSample() {
  samples.value.push({ id: `sample-${Date.now()}`, inputName: '', outputName: '' });
}
function openCompose() {
  if (!store.canOpenEditor) {
    buildOpen.value = true;
    tab.value = 'configure';
    return;
  }
  store.openEditor();
  tab.value = 'compose';
}
function goBack() {
  if (tab.value === 'compose') {
    store.backToConfiguration();
    tab.value = 'configure';
    return;
  }
  emit('back');
}
function requestNewMap() {
  const hasFiles = inputReady.value || outputReady.value || store.mappings.length > 0;
  if (!hasFiles) {
    store.startAnotherMapping();
    tab.value = 'configure';
    return;
  }
  pending.value = {
    kind: 'new-map',
    title: 'Start a new mapping?',
    message: 'The partner, transaction, and definition files on this screen will be cleared. A mapping that was already saved stays in the table.',
    confirmLabel: 'Start new mapping'
  };
}
function confirmPending() {
  const action = pending.value;
  pending.value = null;
  if (!action) return;
  if (action.kind === 'replace') store.uploadDefinition(action.side, action.file);
  if (action.kind === 'new-map') {
    store.startAnotherMapping();
    tab.value = 'configure';
  }
}
</script>

<style scoped>
.studio { display: flex; flex-direction: column; gap: 0; min-height: 0; flex: 1; background: #f4f7fb; border-radius: 16px; overflow: hidden; }
.top {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 18px; background: #e7eef8;
  flex: 0 0 auto; z-index: 4;
}
.back {
  display: inline-flex; align-items: center; gap: 4px;
  border: 0; background: transparent; color: #3a4a63; font-size: 13px; cursor: pointer; padding: 0;
}
.back svg, .direction svg, .chev, .fold-icon svg { width: 16px; height: 16px; }
.avatar {
  width: 34px; height: 34px; border-radius: 10px; background: #128b9a; color: #fff;
  display: grid; place-items: center; font-weight: 700;
}
.who { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
.who input {
  border: 0; background: transparent; color: #1e293b; font-size: 16px; font-weight: 700;
  width: 180px; max-width: 240px; min-width: 120px; padding: 0;
}
.who input.txn {
  width: 120px; min-width: 120px; max-width: 140px; flex: 0 0 120px;
  height: 32px; padding: 0 8px; border-radius: 8px;
  border: 1px solid #cbd5e1; background: #fff; font-size: 14px; font-weight: 600;
}
.sep { color: #64748b; }
.direction {
  display: inline-flex; align-items: center; gap: 4px;
  border: 0; background: #e7f0ff; color: #3b6fd8; border-radius: 999px;
  height: 26px; padding: 0 10px; font-size: 12px; font-weight: 600; cursor: pointer;
}
.new-map {
  margin-left: auto;
  border: 0; background: #2f6bff; color: #fff; border-radius: 8px;
  height: 34px; padding: 0 14px; font-size: 13px; font-weight: 650; cursor: pointer;
}
.panels { display: flex; flex-direction: column; gap: 10px; padding: 12px 12px 28px; flex: 1; min-height: 0; overflow: auto; }
.fold { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; flex: 0 0 auto; }
.fold-head {
  width: 100%; display: flex; align-items: center; gap: 10px;
  border: 0; background: #fff; padding: 12px 14px; cursor: pointer; text-align: left;
}
.fold-head.files { background: linear-gradient(90deg, #f3fbfb, #fff 40%); }
.fold-head.build { background: linear-gradient(90deg, #f7f4ff, #fff 40%); }
.fold-head strong { letter-spacing: 0.04em; font-size: 13px; color: #334155; }
.fold-icon { width: 22px; height: 22px; display: grid; place-items: center; }
.fold-icon.files { color: #12988c; }
.fold-icon.build { color: #7b61c4; }
.chev { margin-left: auto; color: #94a3b8; transition: transform 0.15s ease; }
.fold.open .chev { transform: rotate(180deg); }
.fold-body { padding: 4px 14px 16px; }
.schema-head { display: flex; justify-content: space-between; gap: 12px; align-items: center; margin: 8px 0 12px; }
.file-details { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 0 0 12px; }
.detail { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.detail span { font-size: 11px; font-weight: 650; color: #64748b; }
.detail select, .detail input {
  width: 100%; height: 30px; border: 1px solid #e7e1d6; background: #fffdf8; color: #334155;
  border-radius: 8px; padding: 0 8px; font-size: 12px; font-weight: 600;
}
.detail input::placeholder { color: #a8a29e; font-weight: 500; }
.detail select { appearance: auto; }
.schema-head h3, .samples h3, .build-card h3 { margin: 0; font-size: 14px; color: #1e293b; }
.schema-head h3 span, .sample-head b { color: #dc2626; }
.conversion {
  display: flex; align-items: center; gap: 8px; background: #eef6ff; color: #334155;
  border-radius: 999px; padding: 6px 12px; font-size: 12px;
}
.conversion svg { width: 16px; height: 16px; color: #3b82f6; }
.file-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.slot { border: 1px solid #e6d3b0; background: #fbf7ef; border-radius: 12px; padding: 12px; min-height: 168px; }
.slot.filled { border-color: #b7e4c7; background: #f7fdf9; }
.slot header, .build-card header { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.slot h4 { margin: 0; font-size: 13px; color: #334155; flex: 1; }
.slot select {
  border: 1px solid #d6d3d1; background: #fff; color: #334155; border-radius: 8px;
  height: 30px; padding: 0 8px; font-size: 12px; font-weight: 600; max-width: 140px;
}
.empty-file, .filled-file {
  width: 100%; margin-top: 10px; border-radius: 10px; cursor: pointer; text-align: left;
}
.empty-file {
  border: 1px dashed #e2c48a; background: transparent; min-height: 96px;
  display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 12px; color: #78716c;
}
.empty-file svg { width: 16px; height: 16px; }
.empty-file strong, .filled-copy strong { font-size: 13px; color: #44403c; }
.empty-file small, .filled-copy small { font-size: 11px; color: #78716c; line-height: 1.4; }
.filled-file {
  border: 1px solid #b7e4c7; background: #eefbf3; display: flex; align-items: center; gap: 8px; padding: 10px;
}
.check { width: 22px; height: 22px; border-radius: 999px; background: #22a55b; color: #fff; display: grid; place-items: center; font-size: 12px; }
.filled-copy { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.filled-copy small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.icon-btn { width: 28px; height: 28px; display: grid; place-items: center; color: #3f6212; }
.icon-btn svg { width: 16px; height: 16px; }
.slot-error, .warn-line { color: #c2410c; font-size: 12px; margin: 8px 0 0; }
.spec-list { list-style: none; margin: 8px 0 0; padding: 0; }
.spec-list li { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: #44403c; }
.spec-list button { border: 0; background: transparent; cursor: pointer; color: #b91c1c; }
.samples { margin-top: 16px; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
.samples header { display: flex; justify-content: space-between; gap: 12px; align-items: center; padding: 12px; }
.samples p { margin: 0; color: #64748b; font-size: 12px; display: flex; align-items: center; gap: 6px; }
.info { width: 16px; height: 16px; border-radius: 999px; border: 1px solid #93c5fd; color: #2563eb; display: inline-grid; place-items: center; font-size: 10px; font-weight: 700; }
.sample-head, .sample-row { display: grid; grid-template-columns: 36px 1fr 36px; gap: 8px; align-items: center; padding: 8px 12px; }
.sample-head { color: #94a3b8; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; }
.sample-row { border-top: 1px solid #f1f5f9; }
.pair { display: flex; align-items: center; gap: 8px; min-width: 0; }
.chip {
  display: inline-flex; align-items: center; gap: 6px; max-width: 46%;
  border: 1px solid #b7e0c2; background: #e8f8ee; color: #166534; border-radius: 8px;
  height: 32px; padding: 0 8px; font-size: 12px;
}
.chip svg { width: 14px; height: 14px; flex: 0 0 auto; }
.chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chip.ghost { background: #fff; border-style: dashed; color: #64748b; cursor: pointer; }
.chip b, .add { border: 0; background: transparent; cursor: pointer; }
.link { color: #94a3b8; }
.add { width: 28px; height: 28px; border: 1px solid #cbd5e1; border-radius: 999px; background: #fff; }
.build-grid { display: grid; grid-template-columns: minmax(240px, 380px); gap: 12px; }
.build-card { background: #f3fbf6; border: 1px solid #d9f0e2; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 8px; min-height: 180px; }
.build-card header { justify-content: space-between; }
.build-card select { border: 1px solid #cbd5e1; background: #fff; border-radius: 8px; height: 28px; }
.meta, .build-note { margin: 0; color: #64748b; font-size: 12px; }
.log { margin: 0; background: #fde8e8; color: #b91c1c; border-radius: 8px; padding: 8px; font-size: 11px; white-space: pre-wrap; }
.btn { margin-top: auto; height: 36px; border: 0; border-radius: 8px; color: #fff; font-weight: 650; cursor: pointer; }
.btn.edit { background: #2f6bff; }
.btn.danger { background: #e23b3b; }
.btn.deploy { background: #0e8f6e; }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.compose { flex: 1; min-height: 0; padding: 12px 12px 8px; display: flex; flex-direction: column; overflow: hidden; }
.compose :deep(.editor) { flex: 1; min-height: 0; overflow: hidden; }
.compose :deep(.workspace) { flex: 1; min-height: 0; }
.compose :deep(.panes) { min-height: 0; }
.compose :deep(.schema-pane) { min-height: 0; }
.hidden { display: none; }
.preview-back { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); display: flex; align-items: center; justify-content: center; z-index: 30; padding: 24px; }
.preview-card { width: min(640px, 100%); max-height: 70vh; overflow: auto; background: #fff; border-radius: 14px; padding: 16px; }
.preview-card header { display: flex; justify-content: space-between; align-items: center; }
.preview-card h3 { margin: 0; font-size: 16px; }
.preview-card header button { border: 1px solid #cbd5e1; background: #fff; border-radius: 8px; height: 32px; padding: 0 10px; cursor: pointer; }
@media (max-width: 992px) {
  .file-cards, .build-grid, .file-details { grid-template-columns: 1fr; }
  .compose, .compose :deep(.editor), .compose :deep(.workspace), .compose :deep(.panes), .compose :deep(.schema-pane) { min-height: 0; }
  .schema-head, .samples header, .top { flex-wrap: wrap; }
}
</style>
