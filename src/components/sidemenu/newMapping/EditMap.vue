<template>
  <section class="editor">
    <MappingToolbar
      :mapping-name="store.mappingName"
      :source-file="store.inputDefinition.fileName"
      :target-file="store.outputDefinition.fileName"
      :mapping-count="store.mappings.length"
      :invalid-count="store.invalidMappings.length"
      :can-map="!!store.selectedSourceId && !!store.selectedTargetId"
      :can-save="canSave"
      :selected-mapping-id="store.selectedMappingId || ''"
      :save-status="store.saveStatus"
      :save-mode="store.saveMode || ''"
      :save-error-mode="store.saveErrorMode || ''"
      :is-dirty="store.isDirty"
      :last-saved-at="store.lastSavedAt || ''"
      :save-error="store.saveError"
      :default-label="defaultSchema.label"
      :default-detail="defaultSchema.detail"
      :hide-crumbs="embedded"
      @back="onBack"
      @rename="(value) => store.setMappingName(value)"
      @map="store.createMapping()"
      @remove-selected="removeSelected"
      @reset="pendingReset = true"
      @preview="previewOpen = true"
      @remove-invalid="store.removeInvalidMappings()"
      @save="store.save()"
      @save-local="store.save({ forceClient: true })"
    />
    <MappingValidation :messages="messages" />
    <MappingWorkspace
      :source-schema="store.sourceSchema"
      :target-schema="store.targetSchema"
      :source-subtitle="sourceSubtitle"
      :target-subtitle="targetSubtitle"
      :mappings="store.mappings"
      :selected-mapping-id="store.selectedMappingId || ''"
      :source-active-ids="sourceActiveIds"
      :target-active-ids="targetActiveIds"
      :source-mapped-ids="sourceMappedIds"
      :target-mapped-ids="targetMappedIds"
      :source-invalid-ids="sourceInvalidIds"
      :target-invalid-ids="targetInvalidIds"
      @select-source="store.selectField('source', $event.id)"
      @select-target="store.selectField('target', $event.id)"
      @select-mapping="store.selectMapping"
    />
    <MappingPreview :open="previewOpen" :mappings="store.mappings" @close="previewOpen = false" />
    <ConfirmDialog
      :open="pendingReset"
      title="Reset mappings?"
      message="All mapping relationships on this screen will be removed. The input and output definitions stay loaded."
      confirm-label="Reset mappings"
      @cancel="pendingReset = false"
      @confirm="confirmReset"
    />
  </section>
</template>

<script setup>
/* global defineProps, defineEmits */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import { describeDefaultSchema } from '@/services/mapping/defaultSchemaAdapter';
import MappingToolbar from './MappingToolbar.vue';
import MappingValidation from './MappingValidation.vue';
import MappingWorkspace from './MappingWorkspace.vue';
import MappingPreview from './MappingPreview.vue';
import ConfirmDialog from './ConfirmDialog.vue';

const props = defineProps({
  embedded: { type: Boolean, default: false }
});
const emit = defineEmits(['back']);
const store = useNewMappingStore();
const previewOpen = ref(false);
const pendingReset = ref(false);
const defaultSchema = computed(() => describeDefaultSchema(store.defaultSchema));
const selectedMapping = computed(() => store.mappings.find((item) => item.id === store.selectedMappingId) || null);
const sourceSubtitle = computed(() => fileLine(store.inputDefinition));
const targetSubtitle = computed(() => fileLine(store.outputDefinition));
const sourceActiveIds = computed(() => ids(store.selectedSourceId, selectedMapping.value?.sourceFieldId));
const targetActiveIds = computed(() => ids(store.selectedTargetId, selectedMapping.value?.targetFieldId));
const sourceMappedIds = computed(() => store.mappings.map((item) => item.sourceFieldId));
const targetMappedIds = computed(() => store.mappings.map((item) => item.targetFieldId));
const sourceInvalidIds = computed(() => store.mappings.filter((item) => item.invalid).map((item) => item.sourceFieldId));
const targetInvalidIds = computed(() => store.mappings.filter((item) => item.invalid).map((item) => item.targetFieldId));
const canSave = computed(() => {
  if (store.saveStatus === 'saving') return false;
  if (!store.mappingName.trim() || !store.canOpenEditor) return false;
  return store.isDirty || store.saveStatus === 'error';
});
const messages = computed(() => {
  const list = [];
  if (store.actionError) list.push(store.actionError);
  if (!store.mappingName.trim()) list.push('Enter a mapping name before saving.');
  if (store.persistenceWarning) list.push(store.persistenceWarning);
  return list;
});

function ids(...values) {
  return values.filter(Boolean);
}
function fileLine(definition) {
  if (!definition) return '';
  const count = definition.fieldCount ? `${definition.fieldCount} fields` : '';
  return [definition.fileName, definition.format, count].filter(Boolean).join(' · ');
}
function removeSelected() {
  if (store.selectedMappingId) store.removeMapping(store.selectedMappingId);
}
function confirmReset() {
  pendingReset.value = false;
  store.resetMappings();
}
function onBack() {
  store.backToConfiguration();
  if (props.embedded) emit('back');
}
function onKeydown(event) {
  if (event.key !== 'Delete' && event.key !== 'Backspace') return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (!store.selectedMappingId) return;
  event.preventDefault();
  store.removeMapping(store.selectedMappingId);
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  flex: 1;
  overflow: hidden;
  background: transparent;
  padding: 0;
}
.editor :deep(.toolbar),
.editor :deep(.nm-validation) { flex-shrink: 0; }
</style>
