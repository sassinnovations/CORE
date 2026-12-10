<template>
  <header class="toolbar">
    <div class="identity">
      <nav v-if="!hideCrumbs" class="crumbs" aria-label="Breadcrumb">
        <button type="button" @click="$emit('back')">New Mapping</button>
        <span>/</span>
        <strong>Edit Map</strong>
      </nav>
      <label class="name">
        <span class="sr">Mapping name</span>
        <input
          :value="mappingName"
          type="text"
          maxlength="120"
          placeholder="Mapping name"
          @input="$emit('rename', $event.target.value)"
        />
      </label>
      <p class="files">{{ sourceFile || 'Input definition' }} → {{ targetFile || 'Output definition' }}</p>
    </div>
    <div class="actions">
      <p class="status" :class="statusClass">{{ statusText }}</p>
      <p class="default-schema" :title="defaultDetail">Default schema: {{ defaultLabel }}</p>
      <div class="buttons">
        <button type="button" :disabled="!canMap" @click="$emit('map')">Map selected fields</button>
        <button type="button" :disabled="!selectedMappingId" @click="$emit('remove-selected')">Remove mapping</button>
        <button type="button" :disabled="!mappingCount" @click="$emit('reset')">Reset</button>
        <button type="button" @click="$emit('preview')">Preview</button>
        <button v-if="invalidCount" type="button" @click="$emit('remove-invalid')">Remove invalid</button>
        <button v-if="showLocalSave" type="button" @click="$emit('save-local')">Save on this browser</button>
        <button type="button" class="primary" :disabled="!canSave" @click="$emit('save')">{{ saveLabel }}</button>
      </div>
      <p v-if="saveDetail" class="save-detail" :class="{ error: saveStatus === 'error' }" role="status">{{ saveDetail }}</p>
    </div>
  </header>
</template>

<script setup>
import { computed, defineEmits, defineProps } from 'vue';

const props = defineProps({
  mappingName: { type: String, default: '' },
  sourceFile: { type: String, default: '' },
  targetFile: { type: String, default: '' },
  mappingCount: { type: Number, default: 0 },
  invalidCount: { type: Number, default: 0 },
  canMap: { type: Boolean, default: false },
  canSave: { type: Boolean, default: false },
  selectedMappingId: { type: String, default: null },
  saveStatus: { type: String, default: 'idle' },
  saveMode: { type: String, default: '' },
  saveErrorMode: { type: String, default: '' },
  isDirty: { type: Boolean, default: false },
  lastSavedAt: { type: String, default: '' },
  saveError: { type: String, default: '' },
  defaultLabel: { type: String, default: 'Not provided' },
  defaultDetail: { type: String, default: '' },
  hideCrumbs: { type: Boolean, default: false }
});
defineEmits(['back', 'rename', 'map', 'remove-selected', 'reset', 'preview', 'remove-invalid', 'save', 'save-local']);

const statusText = computed(() => {
  if (props.invalidCount) return `${props.invalidCount} mapping${props.invalidCount === 1 ? '' : 's'} need review`;
  if (!props.mappingCount) return 'No mappings yet';
  return `${props.mappingCount} valid mapping${props.mappingCount === 1 ? '' : 's'}`;
});
const statusClass = computed(() => (props.invalidCount ? 'bad' : 'ok'));
const saveLabel = computed(() => {
  if (props.saveStatus === 'saving') return 'Saving…';
  if (props.saveStatus === 'error') return 'Retry save';
  if (!props.isDirty && props.lastSavedAt) return 'Saved';
  return 'Save';
});
const showLocalSave = computed(() => props.saveStatus === 'error' && (props.saveErrorMode === 'remote' || props.saveErrorMode === 's3'));
const saveDetail = computed(() => {
  if (props.saveStatus === 'error') return props.saveError;
  if (props.saveStatus === 'saving') return 'Saving the mapping…';
  if (!props.isDirty && props.lastSavedAt && props.saveMode === 's3-updated') return `Updated in S3 ${formatWhen(props.lastSavedAt)}`;
  if (!props.isDirty && props.lastSavedAt && props.saveMode === 's3-created') return `Saved to S3 ${formatWhen(props.lastSavedAt)}`;
  if (!props.isDirty && props.lastSavedAt && props.saveMode === 'remote') return `Saved to server ${formatWhen(props.lastSavedAt)}`;
  if (!props.isDirty && props.lastSavedAt) return `Saved on this browser ${formatWhen(props.lastSavedAt)}`;
  if (props.isDirty) return 'Unsaved changes';
  return '';
});

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  flex-shrink: 0;
}
.crumbs { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #64748b; }
.crumbs button { border: 0; background: transparent; color: #3a506b; cursor: pointer; padding: 0; }
.crumbs strong { color: #1e293b; font-weight: 600; }
.name input {
  margin-top: 6px;
  width: min(360px, 100%);
  height: 34px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 10px;
  font-size: 13px;
}
.files, .default-schema, .save-detail { margin: 4px 0 0; color: #64748b; font-size: 11px; }
.actions { text-align: right; }
.status { margin: 0 0 4px; font-size: 12px; font-weight: 600; }
.status.ok { color: #166534; }
.status.bad { color: #b91c1c; }
.buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
button {
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
  border-radius: 8px;
  height: 32px;
  padding: 0 10px;
  font-size: 12px;
  cursor: pointer;
}
button.primary { background: #3a506b; border-color: #3a506b; color: #fff; }
button:disabled { opacity: 0.55; cursor: not-allowed; }
.save-detail.error { color: #b91c1c; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
@media (max-width: 992px) {
  .toolbar { flex-direction: column; }
  .actions { text-align: left; }
  .buttons { justify-content: flex-start; }
}
</style>
