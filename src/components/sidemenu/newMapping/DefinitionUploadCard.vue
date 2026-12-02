<template>
  <section class="def-card" :class="tone" :aria-labelledby="titleId">
    <header class="def-head">
      <div>
        <h2 :id="titleId">{{ title }}</h2>
        <p>{{ description }}</p>
      </div>
      <span class="def-status" :class="statusClass">{{ statusLabel }}</span>
    </header>

    <div
      v-if="showDropzone"
      class="dropzone"
      :class="{ over: dragDepth > 0, busy: busy }"
      role="button"
      tabindex="0"
      @click="openPicker"
      @keydown.enter.prevent="openPicker"
      @keydown.space.prevent="openPicker"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <strong>{{ busy ? activityLabel : 'Drop a definition file' }}</strong>
      <span>{{ supportedLabel }}</span>
      <button type="button" class="upload-btn" :disabled="busy" @click.stop="openPicker">Upload file</button>
      <div v-if="busy" class="progress" aria-hidden="true"><span :style="{ width: `${definition.progress || 8}%` }"></span></div>
    </div>

    <div v-else class="file-panel">
      <div class="file-line">
        <div>
          <strong :title="definition.fileName">{{ definition.fileName }}</strong>
          <span>{{ metaLine }}</span>
        </div>
        <div class="file-actions">
          <button type="button" :disabled="busy" @click="openPicker">Replace</button>
          <button type="button" class="danger" :disabled="busy" @click="$emit('remove')">Remove</button>
        </div>
      </div>
      <div v-if="busy" class="progress" aria-hidden="true"><span :style="{ width: `${definition.progress || 8}%` }"></span></div>
      <p v-if="definition.pendingFileName && busy" class="pending">Reading {{ definition.pendingFileName }}</p>
      <ul v-if="definition.warnings && definition.warnings.length" class="warnings">
        <li v-for="(warning, index) in definition.warnings.slice(0, 3)" :key="index">{{ warning }}</li>
      </ul>
      <div v-if="definition.schema" class="preview">
        <div class="preview-root">{{ definition.schema.name }}</div>
        <DefinitionPreview :nodes="definition.schema.children || []" />
      </div>
    </div>

    <p v-if="visibleError" class="card-error" role="alert">{{ visibleError }}</p>
    <p v-if="notice" class="card-notice">{{ notice }}</p>
    <input ref="inputRef" class="hidden-input" type="file" :accept="accept" @change="onPicked" />
  </section>
</template>

<script setup>
import { computed, defineEmits, defineProps, ref } from 'vue';
import DefinitionPreview from './DefinitionPreview.vue';
import { DEFINITION_ACCEPT, SUPPORTED_FORMAT_LABEL, formatFileSize } from '@/services/mapping/schemaParserService';

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  tone: { type: String, default: 'source' },
  definition: { type: Object, required: true },
  notice: { type: String, default: '' }
});
const emit = defineEmits(['select-file', 'remove']);

const inputRef = ref(null);
const dragDepth = ref(0);
const localError = ref('');
const titleId = `def-${Math.random().toString(36).slice(2, 8)}`;
const accept = DEFINITION_ACCEPT;
const supportedLabel = SUPPORTED_FORMAT_LABEL;
const busy = computed(() => !!props.definition.activity);
const showDropzone = computed(() => props.definition.status !== 'ready');
const visibleError = computed(() => localError.value || props.definition.error || '');
const activityLabel = computed(() => (props.definition.activity === 'parsing' ? 'Parsing definition…' : 'Reading file…'));
const statusLabel = computed(() => {
  if (busy.value) return 'Processing';
  if (props.definition.status === 'ready') return 'Ready';
  if (props.definition.status === 'error') return 'Needs attention';
  return 'Optional';
});
const statusClass = computed(() => {
  if (props.definition.status === 'ready' && !busy.value) return 'ready';
  if (props.definition.status === 'error') return 'bad';
  return 'wait';
});
const metaLine = computed(() => {
  const parts = [props.definition.format, props.definition.fileType, formatFileSize(props.definition.fileSize)].filter(Boolean);
  if (props.definition.fieldCount) parts.push(`${props.definition.fieldCount} fields`);
  return parts.join(' · ');
});

function openPicker() {
  if (busy.value || !inputRef.value) return;
  inputRef.value.click();
}
function onPicked(event) {
  const files = event.target.files;
  takeFiles(files);
  event.target.value = '';
}
function onDragEnter() {
  dragDepth.value += 1;
}
function onDragLeave() {
  dragDepth.value = Math.max(0, dragDepth.value - 1);
}
function onDrop(event) {
  dragDepth.value = 0;
  takeFiles(event.dataTransfer?.files);
}
function takeFiles(files) {
  localError.value = '';
  if (!files || !files.length) return;
  if (files.length > 1) {
    localError.value = 'Upload one definition file at a time.';
    return;
  }
  emit('select-file', files[0]);
}
</script>

<style scoped>
.def-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 18px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.def-card.source { border-top: 3px solid #1d4ed8; }
.def-card.target { border-top: 3px solid #0f766e; }
.def-head { display: flex; justify-content: space-between; gap: 12px; }
.def-head h2 { margin: 0 0 4px; font-size: 16px; color: #1e293b; }
.def-head p { margin: 0; color: #64748b; font-size: 12px; line-height: 1.45; }
.def-status {
  height: fit-content;
  border-radius: 999px;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 600;
  background: #f1f5f9;
  color: #475569;
}
.def-status.ready { background: #dcfce7; color: #166534; }
.def-status.bad { background: #fee2e2; color: #991b1b; }
.dropzone {
  border: 1px dashed #cbd5e1;
  background: #f8fafc;
  border-radius: 12px;
  min-height: 148px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
  padding: 16px;
  cursor: pointer;
}
.dropzone.over { border-color: #3a506b; background: #f8fcff; }
.dropzone strong { color: #1e293b; font-size: 14px; }
.dropzone span, .pending { color: #64748b; font-size: 12px; }
.upload-btn, .file-actions button {
  border: 1px solid #cbd5e1;
  background: #fff;
  border-radius: 8px;
  height: 32px;
  padding: 0 12px;
  cursor: pointer;
  color: #334155;
  font-size: 12px;
}
.upload-btn { background: #3a506b; color: #fff; border-color: #3a506b; }
.file-panel { display: flex; flex-direction: column; gap: 8px; }
.file-line { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
.file-line strong {
  display: block;
  color: #1e293b;
  font-size: 13px;
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.file-line span { color: #64748b; font-size: 12px; }
.file-actions { display: flex; gap: 6px; }
.file-actions .danger { color: #b91c1c; }
.progress { height: 4px; background: #e2e8f0; border-radius: 99px; overflow: hidden; }
.progress span { display: block; height: 100%; background: #3a506b; }
.preview {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px 10px;
  max-height: 180px;
  overflow: auto;
  background: #fbfcfe;
}
.preview-root { font-size: 12px; font-weight: 600; color: #334155; }
.warnings { margin: 0; padding-left: 16px; color: #9a3412; font-size: 12px; }
.card-error { margin: 0; color: #b91c1c; font-size: 12px; }
.card-notice { margin: 0; color: #9a3412; font-size: 12px; }
.hidden-input { display: none; }
button:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
