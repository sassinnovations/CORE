<template>
  <section class="partner-setup">
    <header>
      <h2>Partner</h2>
      <p>Choose a partner. The transformation on that partner’s source, manipulate, route, and endpoint records decides which definition file to upload.</p>
    </header>

    <p v-if="store.catalogLoading" class="hint">Loading partners and process details…</p>
    <p v-if="store.catalogError" class="error" role="alert">{{ store.catalogError }}</p>
    <p v-if="store.catalogWarning" class="warn">{{ store.catalogWarning }}</p>

    <div v-if="store.partner" class="chosen">
      <div>
        <strong>{{ store.partner.PartnerName }}</strong>
        <span v-if="store.partner.partner_GSId">GS ID {{ store.partner.partner_GSId }}</span>
      </div>
      <button type="button" @click="startOver">Change partner</button>
    </div>

    <div v-else class="picker">
      <label>
        <span class="sr">Search partners</span>
        <input v-model="query" type="search" placeholder="Search partners" @focus="open = true" />
      </label>
      <ul v-if="open" class="options">
        <li v-if="!filtered.length" class="empty">No partners match.</li>
        <li v-for="partner in filtered" :key="partnerKey(partner)">
          <button type="button" @click="choose(partner)">
            <strong>{{ partner.PartnerName }}</strong>
            <span v-if="partner.partner_GSId">{{ partner.partner_GSId }}</span>
          </button>
        </li>
      </ul>
    </div>

    <div v-if="store.partner && !store.catalogLoading" class="processes">
      <article v-for="group in groups" :key="group.key">
        <h3>{{ group.label }} <span>{{ group.rows.length }}</span></h3>
        <p v-if="!group.rows.length" class="empty">No {{ group.label.toLowerCase() }} records for this partner.</p>
        <ul v-else>
          <li v-for="row in group.rows.slice(0, 4)" :key="row.key">
            <strong>{{ row.title }}</strong>
            <span v-if="row.detail">{{ row.detail }}</span>
          </li>
          <li v-if="group.rows.length > 4" class="empty">+ {{ group.rows.length - 4 }} more</li>
        </ul>
      </article>
    </div>

    <div v-if="choiceSignals.length" class="signals">
      <h3>{{ store.partnerContext.needsChoice ? 'Choose the transformation' : 'Transformation direction' }}</h3>
      <label v-for="signal in choiceSignals" :key="signal.key" class="signal">
        <input
          type="radio"
          name="partner-transformation"
          :value="signal.key"
          :checked="store.selectedSignalKey === signal.key"
          @change="chooseSignal(signal.key)"
        />
        <span>
          <strong>{{ signal.label }}</strong>
          {{ directionText(signal.direction) }} · {{ groupLabel(signal.group) }}
          <em v-if="signal.sender || signal.receiver">{{ signal.sender }} → {{ signal.receiver }}</em>
        </span>
      </label>
    </div>

    <p v-if="requirementText" class="requirement">{{ requirementText }}</p>

    <ConfirmDialog
      :open="!!pending"
      :title="pending?.title || ''"
      :message="pending?.message || ''"
      confirm-label="Continue"
      @cancel="pending = null"
      @confirm="confirmPending"
    />
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import { PROCESS_GROUPS } from '@/services/mapping/partnerDirection';
import ConfirmDialog from './ConfirmDialog.vue';

const store = useNewMappingStore();
const query = ref('');
const open = ref(false);
const pending = ref(null);

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return (store.partners || [])
    .filter((partner) => {
      const name = String(partner.PartnerName || '').toLowerCase();
      const gs = String(partner.partner_GSId || '').toLowerCase();
      return !needle || name.includes(needle) || gs.includes(needle);
    })
    .slice(0, 12);
});

const groups = computed(() => PROCESS_GROUPS.map((group) => ({
  ...group,
  rows: store.partnerContext?.groups?.[group.key] || []
})));

const choiceSignals = computed(() => {
  const signals = store.partnerContext?.signals || [];
  const transformation = signals.filter((signal) => signal.group === 'transformation');
  return transformation.length ? transformation : signals;
});

const requirementText = computed(() => {
  if (!store.partner || store.partnerContext?.needsChoice) return '';
  if (store.requirementDirection === 'in') return 'This transformation is inbound, like 204in. Upload the output definition.';
  if (store.requirementDirection === 'out') return 'This transformation is outbound, like 990 out. Upload the input definition.';
  return '';
});

function partnerKey(partner) {
  return `${partner.PartnerName || ''}:${partner.partner_GSId || ''}`;
}
function hasDefinition() {
  return !!(store.inputDefinition.schema || store.outputDefinition.schema || store.mappings.length);
}
function choose(partner) {
  open.value = false;
  query.value = '';
  if (hasDefinition()) {
    pending.value = {
      kind: 'partner',
      partner,
      title: 'Change partner?',
      message: 'The definition that does not match the new partner’s transformation direction will be removed. The other partner processes stay unchanged.'
    };
    return;
  }
  store.selectPartner(partner);
}
function chooseSignal(key) {
  if (hasDefinition() && key !== store.selectedSignalKey) {
    pending.value = {
      kind: 'signal',
      key,
      title: 'Use this transformation?',
      message: 'A definition that does not match this inbound or outbound transformation will be removed.'
    };
    return;
  }
  store.selectSignal(key);
}
function startOver() {
  query.value = '';
  open.value = true;
  if (hasDefinition()) {
    pending.value = {
      kind: 'clear',
      title: 'Choose a different partner?',
      message: 'You can pick another partner. A definition for the previous direction will be removed if the new transformation needs the other file.'
    };
    return;
  }
  store.selectPartner(null);
}
function confirmPending() {
  const action = pending.value;
  pending.value = null;
  if (!action) return;
  if (action.kind === 'partner') store.selectPartner(action.partner);
  if (action.kind === 'signal') store.selectSignal(action.key);
  if (action.kind === 'clear') {
    open.value = true;
    store.selectPartner(null);
  }
}
function directionText(direction) {
  return direction === 'in' ? 'Inbound · output definition' : 'Outbound · input definition';
}
function groupLabel(group) {
  return PROCESS_GROUPS.find((item) => item.key === group)?.label || group;
}
</script>

<style scoped>
.partner-setup {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
h2, h3 { margin: 0; color: #1e293b; }
h2 { font-size: 16px; }
h3 { font-size: 13px; }
header p, .hint, .empty, .requirement { margin: 4px 0 0; color: #64748b; font-size: 12px; line-height: 1.45; }
.requirement { color: #1e3a5f; background: #f8fcff; border-radius: 8px; padding: 8px 10px; }
.error { margin: 0; color: #b91c1c; font-size: 12px; }
.warn { margin: 0; color: #9a3412; font-size: 12px; }
.picker input, .options { width: min(420px, 100%); }
.picker input {
  height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 10px;
}
.options {
  list-style: none;
  margin: 6px 0 0;
  padding: 4px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  max-height: 220px;
  overflow: auto;
  background: #fff;
}
.options button {
  width: 100%;
  text-align: left;
  border: 0;
  background: transparent;
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
}
.options button:hover { background: #f8fafc; }
.options strong, .chosen strong, .signal strong { display: block; color: #1e293b; font-size: 13px; }
.options span, .chosen span, .signal em { color: #64748b; font-size: 12px; font-style: normal; }
.chosen, .signal { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
.chosen button, .signal {
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 8px;
}
.chosen button { height: 32px; padding: 0 10px; cursor: pointer; }
.processes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.processes article { background: #f8fafc; border-radius: 10px; padding: 10px; min-width: 0; }
.processes ul { list-style: none; margin: 8px 0 0; padding: 0; }
.processes li { margin-top: 6px; }
.processes span, .signal span { color: #64748b; font-size: 11px; }
.signals { display: flex; flex-direction: column; gap: 6px; }
.signal { justify-content: flex-start; padding: 8px; cursor: pointer; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
@media (max-width: 992px) {
  .processes { grid-template-columns: 1fr 1fr; }
}
</style>
