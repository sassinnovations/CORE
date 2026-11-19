<template>
  <section class="config">
    <header class="intro">
      <div>
        <h1>New Mapping</h1>
        <p>Upload an input definition, an output definition, or both, then continue to Edit Map. Each file stays on the side of the section it was uploaded in.</p>
      </div>
    </header>

    <div class="cards">
      <DefinitionUploadCard
        title="Input Definition"
        description="This file defines the source structure. Its fields are shown on the left side of Edit Map."
        tone="source"
        :definition="store.inputDefinition"
        :notice="store.sideNotice.input"
        @select-file="onSelectFile('input', $event)"
        @remove="onRemove('input')"
      />
      <DefinitionUploadCard
        title="Output Definition"
        description="This file defines the target structure. Its fields are shown on the right side of Edit Map."
        tone="target"
        :definition="store.outputDefinition"
        :notice="store.sideNotice.output"
        @select-file="onSelectFile('output', $event)"
        @remove="onRemove('output')"
      />
    </div>

    <div class="continue-bar">
      <div class="pills">
        <span :class="store.inputDefinition.status === 'ready' ? 'ok' : 'wait'">Input {{ store.inputDefinition.status === 'ready' ? 'ready' : 'optional' }}</span>
        <span :class="store.outputDefinition.status === 'ready' ? 'ok' : 'wait'">Output {{ store.outputDefinition.status === 'ready' ? 'ready' : 'optional' }}</span>
      </div>
      <p v-if="store.blockingMessage" class="hint">{{ store.blockingMessage }}</p>
      <p class="default-line" :title="defaultSchema.detail">Default schema: {{ defaultSchema.label }}</p>
      <button type="button" class="primary" :disabled="!store.canOpenEditor" @click="store.openEditor()">Continue to Edit Map</button>
    </div>
    <p v-if="store.persistenceWarning" class="warn">{{ store.persistenceWarning }}</p>

    <section class="library">
      <header>
        <h2>Saved mappings</h2>
        <p>Reopen a mapping saved from this browser. A server copy is created only when a definition-mapping save URL is configured.</p>
      </header>
      <p v-if="!store.savedList.length" class="empty">No saved mappings yet.</p>
      <ul v-else>
        <li v-for="item in store.savedList" :key="item.id">
          <div>
            <strong>{{ item.name }}</strong>
            <span>{{ item.inputDefinition?.fileName || 'Input' }} → {{ item.outputDefinition?.fileName || 'Output' }} · {{ formatWhen(item.savedAt) }}</span>
          </div>
          <div class="row-actions">
            <button type="button" @click="requestOpen(item)">Open</button>
            <button type="button" @click="requestDelete(item)">Delete</button>
          </div>
        </li>
      </ul>
    </section>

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
import { computed, ref } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import { describeDefaultSchema } from '@/services/mapping/defaultSchemaAdapter';
import DefinitionUploadCard from './DefinitionUploadCard.vue';
import ConfirmDialog from './ConfirmDialog.vue';

const store = useNewMappingStore();
const pending = ref(null);
const defaultSchema = computed(() => describeDefaultSchema(store.defaultSchema));

function onSelectFile(side, file) {
  const definition = side === 'input' ? store.inputDefinition : store.outputDefinition;
  if (definition.status === 'ready' && store.mappings.length) {
    const other = side === 'input' ? 'output' : 'input';
    pending.value = {
      kind: 'replace',
      side,
      file,
      title: `Replace the ${side} definition?`,
      message: `The ${other} definition stays as it is. Existing mappings are kept, then checked against the new file. Mappings whose fields are no longer present are marked invalid instead of being deleted.`,
      confirmLabel: 'Replace'
    };
    return;
  }
  store.uploadDefinition(side, file);
}

function onRemove(side) {
  const definition = side === 'input' ? store.inputDefinition : store.outputDefinition;
  if (definition.status !== 'ready' && definition.status !== 'error') return;
  if (store.mappings.length && definition.status === 'ready') {
    const other = side === 'input' ? 'output' : 'input';
    pending.value = {
      kind: 'remove',
      side,
      title: `Remove the ${side} definition?`,
      message: `Mappings that use this definition are marked invalid. The ${other} definition is not removed.`,
      confirmLabel: 'Remove'
    };
    return;
  }
  store.removeDefinition(side);
}

function requestOpen(item) {
  if (store.isDirty || store.inputDefinition.schema || store.outputDefinition.schema || store.mappings.length) {
    pending.value = {
      kind: 'open',
      id: item.id,
      title: 'Open this saved mapping?',
      message: 'The definitions and mappings currently on screen will be replaced. Unsaved changes on this screen will be lost.',
      confirmLabel: 'Open'
    };
    return;
  }
  store.loadSaved(item.id);
}

function requestDelete(item) {
  pending.value = {
    kind: 'delete',
    id: item.id,
    title: 'Delete this saved mapping?',
    message: 'This removes the copy stored in this browser. The mapping open on screen is not cleared unless it is the same saved item.',
    confirmLabel: 'Delete'
  };
}

function confirmPending() {
  const action = pending.value;
  pending.value = null;
  if (!action) return;
  if (action.kind === 'replace') store.uploadDefinition(action.side, action.file);
  if (action.kind === 'remove') store.removeDefinition(action.side);
  if (action.kind === 'open') store.loadSaved(action.id);
  if (action.kind === 'delete') store.deleteSaved(action.id);
}

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}
</script>

<style scoped>
.config { display: flex; flex-direction: column; gap: 14px; min-height: 0; flex: 1; overflow: auto; }
.intro h1 { margin: 0 0 4px; font-size: 20px; color: #1e293b; }
.intro p, .library p, .hint, .default-line { margin: 0; color: #64748b; font-size: 12px; line-height: 1.45; }
.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.continue-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
}
.pills { display: flex; gap: 6px; }
.pills span, .warn {
  border-radius: 999px;
  padding: 4px 8px;
  font-size: 11px;
  font-weight: 600;
}
.pills .ok { background: #dcfce7; color: #166534; }
.pills .wait { background: #f1f5f9; color: #475569; }
.primary {
  margin-left: auto;
  background: #3a506b;
  color: #fff;
  border: 0;
  border-radius: 8px;
  height: 36px;
  padding: 0 14px;
  cursor: pointer;
}
.primary:disabled { opacity: 0.5; cursor: not-allowed; }
.warn { color: #9a3412; background: #fff7ed; }
.library {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px;
}
.library h2 { margin: 0 0 4px; font-size: 14px; color: #1e293b; }
.library ul { list-style: none; margin: 10px 0 0; padding: 0; max-height: 180px; overflow: auto; }
.library li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid #f1f5f9;
}
.library strong { display: block; font-size: 13px; color: #1e293b; }
.library span, .empty { color: #64748b; font-size: 12px; }
.row-actions { display: flex; gap: 6px; }
.row-actions button {
  border: 1px solid #cbd5e1;
  background: #fff;
  border-radius: 8px;
  height: 30px;
  padding: 0 10px;
  cursor: pointer;
  font-size: 12px;
}
@media (max-width: 992px) {
  .cards { grid-template-columns: 1fr; }
  .primary { margin-left: 0; }
}
</style>
