<template>
  <MovableDialog :open="open" width="640px" @close="$emit('close')" @submit="save">
    <template #title>
      <h3>Edit Field ({{ side === 'target' ? 'target' : 'source' }})</h3>
      <p>Field schema — datatype, occurs, loop, attribute flags</p>
    </template>
        <p class="path"><span>Path</span> {{ form.path }}</p>
        <div class="grid two">
          <label>Label <b>*</b><input v-model="form.label" required /></label>
          <label>Display Name<input v-model="form.displayName" /></label>
        </div>
        <label>Description<textarea v-model="form.description" rows="2"></textarea></label>
        <div class="grid three">
          <label>Segment<input v-model="form.segment" /></label>
          <label>Element Code<input v-model="form.elementCode" /></label>
          <label>Element ID<input v-model="form.elementId" /></label>
        </div>
        <div class="grid flags">
          <label>Data Type<input v-model="form.dataType" /></label>
          <label>Required<input v-model="form.required" placeholder="M" /></label>
          <label class="check"><input v-model="form.isLoop" type="checkbox" /> Is loop</label>
          <label class="check"><input v-model="form.isAttribute" type="checkbox" /> Is attribute</label>
        </div>
        <div class="occurs">
          <span>Occurs</span>
          <input v-model="form.minOccurs" aria-label="Minimum occurs" />
          <i>-</i>
          <input v-model="form.maxOccurs" aria-label="Maximum occurs" />
        </div>
        <label>Length<input v-model="form.length" /></label>
    <template #footer>
      <button type="button" class="ghost" @click="$emit('close')">Cancel</button>
      <button type="submit" class="save">Save</button>
    </template>
  </MovableDialog>
</template>

<script setup>
import { defineEmits, defineProps, reactive, watch } from 'vue';
import MovableDialog from './MovableDialog.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  side: { type: String, default: 'source' },
  field: { type: Object, default: null }
});
const emit = defineEmits(['close', 'save']);
const form = reactive(emptyForm());

watch(() => [props.open, props.field], () => {
  Object.assign(form, emptyForm(), props.field || {});
});

function emptyForm() {
  return {
    id: '',
    path: '',
    label: '',
    displayName: '',
    description: '',
    segment: '',
    elementCode: '',
    elementId: '',
    dataType: 'string',
    required: '',
    isLoop: false,
    isAttribute: false,
    minOccurs: '1',
    maxOccurs: '1',
    length: ''
  };
}
function save() {
  if (!String(form.label || '').trim()) return;
  emit('save', { ...form });
}
</script>

<style scoped>
.path { margin: 0; color: #94a3b8; font-size: 12px; }
.path { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 10px; }
.path span { font-weight: 700; color: #64748b; margin-right: 6px; }
.grid { display: grid; gap: 10px; }
.grid.two { grid-template-columns: 1fr 1fr; }
.grid.three { grid-template-columns: 1fr 1fr 1fr; }
.grid.flags { grid-template-columns: 1fr 120px auto auto; align-items: flex-end; }
label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #64748b; font-weight: 600; }
label b { color: #dc2626; }
input, textarea { border: 1px solid #e7e1d6; background: #fffdf8; border-radius: 10px; padding: 8px 10px; font-size: 13px; color: #1e293b; font-weight: 500; }
.check { flex-direction: row; align-items: center; gap: 6px; height: 38px; }
.check input { width: 14px; height: 14px; }
.occurs { display: flex; align-items: center; gap: 8px; }
.occurs span { font-size: 12px; font-weight: 600; color: #64748b; }
.occurs input { width: 72px; }
footer { justify-content: flex-end; }
.ghost, .save { height: 36px; border-radius: 8px; padding: 0 16px; font-weight: 650; cursor: pointer; }
.ghost { border: 1px solid #e2e8f0; background: #fff; color: #334155; }
.save { border: 0; background: #2f6bff; color: #fff; }
@media (max-width: 720px) {
  .grid.two, .grid.three, .grid.flags { grid-template-columns: 1fr; }
}
</style>
