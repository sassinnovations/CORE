<template>
  <MovableDialog :open="open" width="720px" @close="$emit('close')" @submit="save">
    <template #title>
      <h3>Rule Mapping</h3>
      <p>{{ side === 'target' ? 'Target' : 'Source' }}: {{ form.path }}</p>
    </template>
        <div class="rule-head">
          <span>Rule Text (plain English)</span>
          <button type="button" class="ai" @click="enhance">AI Enhance</button>
        </div>
        <textarea v-model="form.text" rows="4" placeholder="Describe the rule — type # then filter to insert a source field path"></textarea>
        <p class="hint">Type # then letters to search and insert a source field path (e.g. for conditions comparing multiple fields).</p>
        <label>Predefined Method
          <select v-model="form.method">
            <option v-for="method in methods" :key="method.id" :value="method.id">{{ method.id }}</option>
          </select>
        </label>
        <p class="hint">{{ methodHint }}</p>
        <div class="grid">
          <label>Expression<input v-model="form.expression" placeholder="Custom engine expression (e.g. value.toUpperCase().substring(0, 5))" /></label>
          <label>Default Value<input v-model="form.defaultValue" placeholder="Fallback output if expression errors" /></label>
          <label>Validation<input v-model="form.validation" /></label>
          <label>Condition<input v-model="form.condition" placeholder="e.g. #ST/B2/B201 equals value and #ST/B3/B302" /></label>
        </div>
        <label>Notes<textarea v-model="form.notes" rows="2"></textarea></label>
    <template #footer>
      <button type="button" class="ghost" @click="$emit('close')">Cancel</button>
      <button type="submit" class="save">Save</button>
    </template>
  </MovableDialog>
</template>

<script setup>
import { computed, defineEmits, defineProps, reactive, watch } from 'vue';
import MovableDialog from './MovableDialog.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  side: { type: String, default: 'target' },
  field: { type: Object, default: null }
});
const emit = defineEmits(['close', 'save']);
const methods = [
  { id: 'copy', hint: 'Copies the source value to the target unchanged.' },
  { id: 'constant', hint: 'Writes a fixed value. Enter that value in Expression.' },
  { id: 'trim', hint: 'Removes leading and trailing spaces from the source value.' },
  { id: 'uppercase', hint: 'Converts the source value to uppercase.' },
  { id: 'lowercase', hint: 'Converts the source value to lowercase.' },
  { id: 'substring', hint: 'Takes part of the value. Example: value.substring(0, 5)' },
  { id: 'concat', hint: 'Joins source values. Example: #ST/B2/B201 + #ST/B2/B202' },
  { id: 'replace', hint: 'Replaces text in the source value. Example: value.replace("old", "new")' },
  { id: 'date-format', hint: 'Formats a date. Example: yyyyMMdd or MM/dd/yyyy' },
  { id: 'date-add-days', hint: 'Adds or subtracts days. Enter the number of days in Expression.' },
  { id: 'date-add-months', hint: 'Adds or subtracts months. Enter the number of months in Expression.' },
  { id: 'date-add-years', hint: 'Adds or subtracts years. Enter the number of years in Expression.' },
  { id: 'current-date', hint: 'Uses today\'s date. Expression can set the output format.' },
  { id: 'number-format', hint: 'Formats a number. Example: 0.00 or #,##0.00' },
  { id: 'round', hint: 'Rounds the number. Expression is the number of decimal places.' },
  { id: 'floor', hint: 'Rounds the number down to the nearest integer.' },
  { id: 'ceil', hint: 'Rounds the number up to the nearest integer.' },
  { id: 'abs', hint: 'Returns the absolute value.' },
  { id: 'add', hint: 'Adds the values in Expression.' },
  { id: 'subtract', hint: 'Subtracts the values in Expression.' },
  { id: 'multiply', hint: 'Multiplies the values in Expression.' },
  { id: 'divide', hint: 'Divides the values in Expression.' },
  { id: 'map-lookup', hint: 'Looks up a target value from a map using the source value as the key.' },
  { id: 'code-list-lookup', hint: 'Looks up a code from a code list using the source value.' },
  { id: 'if-then-else', hint: 'Returns one value when Condition is true and another when it is false.' },
  { id: 'coalesce', hint: 'Uses the first source value that is not empty.' },
  { id: 'custom', hint: 'Executes custom expression/engine-specific logic. Example: value.toUpperCase().substring(0, 5)' }
];
const form = reactive(emptyRule());
const methodHint = computed(() => methods.find((method) => method.id === form.method)?.hint || methods[methods.length - 1].hint);

watch(() => [props.open, props.field], () => {
  Object.assign(form, emptyRule(), props.field || {});
});

function emptyRule() {
  return {
    id: '',
    path: '',
    text: '',
    method: 'custom',
    expression: '',
    defaultValue: '',
    validation: '',
    condition: '',
    notes: ''
  };
}
function enhance() {
  form.text = String(form.text || '').replace(/\s+/g, ' ').trim();
}
function save() {
  emit('save', { ...form });
}
</script>

<style scoped>
.rule-head { display: flex; justify-content: space-between; align-items: center; }
.rule-head span, label { font-size: 12px; font-weight: 650; color: #64748b; }
.ai { border: 0; background: #f3e8ff; color: #7c3aed; border-radius: 999px; height: 26px; padding: 0 10px; font-size: 12px; font-weight: 650; cursor: pointer; }
label { display: flex; flex-direction: column; gap: 4px; }
input, textarea, select { width: 100%; min-width: 0; box-sizing: border-box; border: 1px solid #e7e1d6; background: #fffdf8; border-radius: 10px; padding: 8px 10px; font-size: 13px; color: #1e293b; }
select { height: 36px; }
textarea {
  display: block;
  min-height: 72px;
  resize: vertical;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  overflow-x: hidden;
  flex: 0 0 auto;
}
.hint { margin: 0; color: #94a3b8; font-size: 11px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
footer { justify-content: flex-end; }
.ghost, .save { height: 36px; border-radius: 8px; padding: 0 16px; font-weight: 650; cursor: pointer; }
.ghost { border: 1px solid #e2e8f0; background: #fff; color: #334155; }
.save { border: 0; background: #2f6bff; color: #fff; }
@media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
</style>
