<template>
  <section class="config">
    <header class="intro">
      <div>
        <h1>New Mapping</h1>
        <p>Open a partner and transaction to upload definition files, map fields, and build.</p>
      </div>
      <div class="intro-actions">
        <button v-if="hasCurrentWork" type="button" class="secondary" @click="openStudio">Continue mapping</button>
        <button type="button" class="primary" @click="startNew">New mapping</button>
      </div>
    </header>

    <section class="library">
      <header class="library-head">
        <div>
          <h2>Mappings by partner</h2>
          <p>Each row is one partner and transaction, such as 204 or 996. Open a row to continue that mapping.</p>
        </div>
        <label v-if="partnerNames.length">
          Show
          <select v-model="partnerFilter">
            <option value="">All partners</option>
            <option v-for="name in partnerNames" :key="name" :value="name">{{ name }}</option>
          </select>
        </label>
      </header>
      <p v-if="!libraryRows.length" class="empty">No saved mappings yet. Save from Edit Map, or start another mapping, and it will appear here.</p>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Partner</th>
              <th>Transaction</th>
              <th>Mapping</th>
              <th>Definitions</th>
              <th>Saved</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in libraryRows" :key="item.id">
              <td>
                <strong>{{ item.partner || 'Not set' }}</strong>
                <span v-if="item.partnerGsId">GS ID {{ item.partnerGsId }}</span>
              </td>
              <td>{{ item.transaction || '—' }}</td>
              <td>{{ item.name }}</td>
              <td>{{ item.files }}</td>
              <td>{{ formatWhen(item.savedAt) }}</td>
              <td class="row-actions">
                <button type="button" @click="requestOpen(item)">Open</button>
                <button type="button" @click="requestDelete(item)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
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
/* global defineEmits */
import { computed, ref } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import { describeSavedMapping } from '@/services/mapping/mappingPersistenceService';
import ConfirmDialog from './ConfirmDialog.vue';

// eslint-disable-next-line no-undef
const emit = defineEmits(['open-studio']);
const store = useNewMappingStore();
const pending = ref(null);
const partnerFilter = ref('');
const hasCurrentWork = computed(() => {
  return store.inputDefinition.status === 'ready'
    || store.outputDefinition.status === 'ready'
    || store.mappings.length > 0;
});
const described = computed(() => (store.savedList || []).map((item) => ({ ...item, ...describeSavedMapping(item) })));
const partnerNames = computed(() => {
  return [...new Set(described.value.map((item) => item.partner).filter(Boolean))].sort((a, b) => a.localeCompare(b));
});
const libraryRows = computed(() => {
  return described.value
    .filter((item) => !partnerFilter.value || item.partner === partnerFilter.value)
    .sort((a, b) => {
      const byPartner = (a.partner || '').localeCompare(b.partner || '');
      if (byPartner) return byPartner;
      const byTransaction = (a.transaction || '').localeCompare(b.transaction || '', undefined, { numeric: true });
      if (byTransaction) return byTransaction;
      return String(b.savedAt || '').localeCompare(String(a.savedAt || ''));
    });
});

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
  emit('open-studio');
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
  if (action.kind === 'open') {
    store.loadSaved(action.id);
    emit('open-studio');
  }
  if (action.kind === 'delete') store.deleteSaved(action.id);
  if (action.kind === 'new') {
    store.startAnotherMapping();
    emit('open-studio');
  }
}

function openStudio() {
  emit('open-studio');
}
function startNew() {
  if (hasCurrentWork.value) {
    pending.value = {
      kind: 'new',
      title: 'Start a new mapping?',
      message: 'This opens a blank mapping. The one already saved stays in the table.',
      confirmLabel: 'Start new mapping'
    };
    return;
  }
  store.startAnotherMapping();
  emit('open-studio');
}

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}
</script>

<style scoped>
.config { display: flex; flex-direction: column; gap: 14px; min-height: 0; flex: 1; overflow: auto; }
.intro { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.intro-actions { display: flex; gap: 8px; align-items: center; }
.intro h1 { margin: 0 0 4px; font-size: 20px; color: #1e293b; }
.intro p, .library p, .hint, .default-line { margin: 0; color: #64748b; font-size: 12px; line-height: 1.45; }
.secondary, .identity input, .library select {
  border: 1px solid #cbd5e1;
  background: #fff;
  border-radius: 8px;
  height: 36px;
  padding: 0 12px;
  color: #1e293b;
  font-size: 13px;
}
.secondary { cursor: pointer; white-space: nowrap; }
.identity {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 180px;
  gap: 12px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
}
.identity label, .library-head label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
}
.identity input { width: 100%; }
.identity-hint { margin: 0; color: #9a3412; background: #fff7ed; border-radius: 8px; padding: 8px 10px; font-size: 12px; }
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
.library-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
.library h2 { margin: 0 0 4px; font-size: 14px; color: #1e293b; }
.library strong { display: block; font-size: 13px; color: #1e293b; }
.library span, .empty { color: #64748b; font-size: 12px; }
.table-wrap { overflow: auto; margin-top: 10px; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th, td { text-align: left; border-bottom: 1px solid #e2e8f0; padding: 8px; vertical-align: top; }
th { color: #64748b; font-weight: 600; white-space: nowrap; }
.row-actions { display: flex; gap: 6px; white-space: nowrap; }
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
  .cards, .identity { grid-template-columns: 1fr; }
  .intro, .library-head { flex-direction: column; }
  .primary { margin-left: 0; }
}
</style>
