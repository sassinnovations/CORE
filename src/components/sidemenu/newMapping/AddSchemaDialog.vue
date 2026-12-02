<template>
  <MovableDialog :open="open" width="720px" @close="$emit('close')" @submit="save">
    <template #title>
      <h3>{{ mode === 'node' ? 'Add Node' : 'Add Field' }} ({{ side === 'target' ? 'target' : 'source' }})</h3>
      <p>X12 segment/element schema — segment, element id, mandatory, repeat</p>
    </template>
        <p class="path"><span>Path</span> {{ shownPath }}</p>

        <section v-if="mode === 'node'" class="card">
          <label>Insert Position<input value="Inside selected node" readonly /></label>
        </section>

        <section class="card grid two">
          <label>Label <b>*</b><input v-model="form.label" required @input="onLabel" /></label>
          <label>Display Name<input v-model="form.displayName" @input="touched.displayName = true" /></label>
        </section>

        <section class="card grid three">
          <label>Segment<input v-model="form.segment" @input="touched.segment = true" /></label>
          <label>Element Code<input v-model="form.elementCode" @input="touched.elementCode = true" /></label>
          <label>Element ID<input v-model="form.elementId" /></label>
        </section>

        <section class="card grid flags">
          <label>Data Type<input v-model="form.dataType" /></label>
          <label v-if="mode === 'node'" class="check"><input v-model="form.mandatory" type="checkbox" /> Mandatory</label>
          <label v-else>Required
            <select v-model="form.required">
              <option value="M">M</option>
              <option value="O">O</option>
            </select>
          </label>
          <label class="check"><input v-model="form.isLoop" type="checkbox" /> Is loop</label>
        </section>

        <section class="card">
          <span class="card-label">Occurs</span>
          <div class="pair">
            <input v-model="form.minOccurs" aria-label="Min occurs" title="Min occurs" />
            <i>-</i>
            <input v-model="form.maxOccurs" aria-label="Max occurs" title="Max occurs" />
          </div>
        </section>

        <section v-if="mode === 'node'" class="card">
          <label>Example Value<input v-model="form.example" placeholder="Optional sample / instance value" /></label>
        </section>

        <section v-else class="card">
          <span class="card-label">Length</span>
          <div class="pair">
            <input v-model="form.lengthMin" placeholder="Min" aria-label="Minimum length" />
            <i>-</i>
            <input v-model="form.lengthMax" placeholder="Max" aria-label="Maximum length" />
          </div>
        </section>

        <section v-if="mode === 'field'" class="card">
          <div class="bulk-head">
            <span class="card-label">Bulk Field Rows (optional)</span>
            <button type="button" class="add-row" @click="addRow">+ Add Row</button>
          </div>
          <div v-for="(row, index) in form.rows" :key="row.id" class="bulk-row">
            <label>Label <b>*</b><input v-model="row.label" /></label>
            <label>Element Code<input v-model="row.elementCode" /></label>
            <label>Data Type<input v-model="row.dataType" /></label>
            <label>Min<input v-model="row.minOccurs" /></label>
            <label>Max<input v-model="row.maxOccurs" title="Max occurs" /></label>
            <div class="bulk-foot">
              <label>Required
                <select v-model="row.required">
                  <option value="M">M</option>
                  <option value="O">O</option>
                </select>
              </label>
              <button type="button" class="remove" @click="form.rows.splice(index, 1)">Remove</button>
            </div>
          </div>
        </section>
    <template #footer>
      <button type="button" class="ghost" @click="$emit('close')">Cancel</button>
      <button type="submit" class="save">Add</button>
    </template>
  </MovableDialog>
</template>

<script setup>
import { computed, defineEmits, defineProps, reactive, watch } from 'vue';
import MovableDialog from './MovableDialog.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  mode: { type: String, default: 'field' },
  side: { type: String, default: 'target' },
  context: { type: Object, default: null }
});
const emit = defineEmits(['close', 'save']);

const form = reactive(emptyForm());
const touched = reactive({ displayName: false, segment: false, elementCode: false });
let rowKey = 0;

const shownPath = computed(() => {
  const base = String(props.context?.parentPath || '').replace(/\./g, '/');
  if (props.mode !== 'node') return base;
  const label = String(form.label || '').trim();
  return label ? `${base}/${label}` : base;
});

watch(() => props.open, (open) => {
  if (open) reset();
});

function emptyForm() {
  return {
    label: '',
    displayName: '',
    segment: '',
    elementCode: '',
    elementId: '',
    dataType: 'string',
    mandatory: false,
    required: 'O',
    isLoop: false,
    minOccurs: '0',
    maxOccurs: '1',
    lengthMin: '',
    lengthMax: '',
    example: '',
    rows: []
  };
}
function reset() {
  const segment = props.mode === 'node' ? 'CustomNode' : (props.context?.segment || '');
  const label = props.mode === 'node' ? 'CustomNode' : 'CustomField';
  Object.assign(form, emptyForm(), {
    label,
    displayName: label,
    segment,
    elementCode: props.mode === 'field' ? label : '',
    isLoop: props.mode === 'node',
    rows: props.mode === 'field' ? [blankRow()] : []
  });
  touched.displayName = false;
  touched.segment = false;
  touched.elementCode = false;
}
function blankRow() {
  rowKey += 1;
  return { id: rowKey, label: '', elementCode: '', dataType: 'string', minOccurs: '0', maxOccurs: '1', required: 'O' };
}
function addRow() {
  form.rows.push(blankRow());
}
function onLabel() {
  if (!touched.displayName) form.displayName = form.label;
  if (props.mode === 'node' && !touched.segment) form.segment = form.label;
  if (props.mode === 'field' && !touched.elementCode) form.elementCode = form.label;
}
function save() {
  const label = String(form.label || '').trim();
  if (!label) return;
  const primary = {
    label,
    displayName: form.displayName,
    segment: form.segment,
    elementCode: form.elementCode,
    elementId: form.elementId,
    dataType: form.dataType,
    required: props.mode === 'node' ? (form.mandatory ? 'M' : 'O') : form.required,
    isLoop: form.isLoop,
    minOccurs: form.minOccurs,
    maxOccurs: form.maxOccurs,
    lengthMin: form.lengthMin,
    lengthMax: form.lengthMax,
    example: form.example
  };
  const extra = (form.rows || [])
    .filter((row) => String(row.label || '').trim())
    .map((row) => ({
      label: row.label.trim(),
      displayName: row.label.trim(),
      segment: form.segment,
      elementCode: row.elementCode,
      elementId: '',
      dataType: row.dataType || 'string',
      required: row.required,
      isLoop: false,
      minOccurs: row.minOccurs,
      maxOccurs: row.maxOccurs,
      lengthMin: '',
      lengthMax: '',
      example: ''
    }));
  emit('save', { parentId: props.context?.parentId, nodes: [primary, ...extra] });
}
</script>

<style scoped>
.path { margin: 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 10px; color: #64748b; font-size: 12px; width: fit-content; }
.path span { font-weight: 700; margin-right: 6px; }
.card { border: 1px solid #efe8dc; background: #fff; border-radius: 12px; padding: 12px; }
.grid { display: grid; gap: 10px; }
.grid.two { grid-template-columns: 1fr 1fr; }
.grid.three { grid-template-columns: 1fr 1fr 1fr; }
.grid.flags { grid-template-columns: 1fr 140px auto; align-items: flex-end; }
label, .card-label { display: flex; flex-direction: column; gap: 4px; min-width: 0; font-size: 12px; color: #64748b; font-weight: 650; }
label b { color: #dc2626; }
input, select { width: 100%; min-width: 0; box-sizing: border-box; border: 1px solid #eadfce; background: #fffdf8; border-radius: 10px; height: 36px; padding: 0 10px; font-size: 13px; color: #1e293b; font-weight: 500; }
input[readonly] { color: #78716c; }
.check { flex-direction: row; align-items: center; gap: 6px; height: 36px; }
.check input { width: 14px; height: 14px; accent-color: #2563eb; }
.pair { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.pair input { width: 88px; flex: none; }
.pair i { color: #94a3b8; font-style: normal; }
.bulk-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.add-row { border: 1px solid #e7e1d6; background: #fff; border-radius: 999px; height: 28px; padding: 0 10px; font-size: 12px; cursor: pointer; color: #334155; }
.bulk-row { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 0.9fr) 52px 52px; gap: 8px; min-width: 0; padding-top: 8px; border-top: 1px solid #f1f5f9; }
.bulk-row input { padding: 0 8px; }
.bulk-foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: flex-end; min-width: 0; }
.bulk-foot label { width: 72px; flex: none; }
.bulk-foot select { width: 72px; }
.remove { border: 0; background: transparent; color: #e11d48; font-size: 12px; font-weight: 650; cursor: pointer; }
footer { justify-content: flex-end; }
.ghost, .save { height: 36px; border-radius: 8px; padding: 0 16px; font-weight: 650; cursor: pointer; }
.ghost { border: 1px solid #e2e8f0; background: #fff; color: #334155; }
.save { border: 0; background: #2563eb; color: #fff; }
@media (max-width: 720px) {
  .grid.two, .grid.three, .grid.flags, .bulk-row { grid-template-columns: 1fr; }
}
</style>
