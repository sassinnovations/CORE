<template>
  <div class="workspace">
    <div ref="panesRef" class="panes">
      <SchemaTree
        ref="sourceTree"
        side="source"
        eyebrow="Input definition"
        title="Source fields"
        empty-text="No input definition uploaded."
        :subtitle="sourceSubtitle"
        :badges="sourceBadges"
        :schema="sourceSchema"
        :active-ids="sourceActiveIds"
        :mapped-ids="sourceMappedIds"
        :invalid-ids="sourceInvalidIds"
        @select="$emit('select-source', $event)"
        @context-menu="openContextMenu"
        @structure-change="scheduleDraw"
      />
      <div class="gap" aria-hidden="true"></div>
      <SchemaTree
        ref="targetTree"
        side="target"
        eyebrow="Output definition"
        title="Target fields"
        empty-text="No output definition uploaded."
        :subtitle="targetSubtitle"
        :badges="targetBadges"
        :schema="targetSchema"
        :active-ids="targetActiveIds"
        :mapped-ids="targetMappedIds"
        :invalid-ids="targetInvalidIds"
        @select="$emit('select-target', $event)"
        @context-menu="openContextMenu"
        @structure-change="scheduleDraw"
      />
      <svg class="links" xmlns="http://www.w3.org/2000/svg">
        <path
          v-for="line in lines"
          :key="line.id"
          :d="line.d"
          :class="{ selected: line.selected, invalid: line.invalid }"
          @click.stop="$emit('select-mapping', line.id)"
        />
      </svg>
    </div>
    <FieldContextMenu
      :open="menu.open"
      :x="menu.x"
      :y="menu.y"
      :can-paste="!!clipboard"
      :can-paste-sibling="canPasteSibling"
      :can-cut="canChangeStructure"
      :can-delete="canChangeStructure"
      :can-delete-rule="!!menu.node?.rule"
      :can-unlink="canUnlink"
      @close="menu.open = false"
      @action="onMenuAction"
    />
    <EditFieldDialog :open="editOpen" :side="editSide" :field="editField" @close="editOpen = false" @save="saveField" />
    <AddSchemaDialog :open="addOpen" :mode="addMode" :side="addSide" :context="addContext" @close="addOpen = false" @save="saveAdd" />
    <RuleMappingDialog :open="ruleOpen" :side="ruleSide" :field="ruleField" @close="ruleOpen = false" @save="saveRule" />
  </div>
</template>

<script setup>
import { computed, defineEmits, defineProps, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import { locateNode } from '@/services/mapping/schemaEditService';
import SchemaTree from './SchemaTree.vue';
import FieldContextMenu from './FieldContextMenu.vue';
import EditFieldDialog from './EditFieldDialog.vue';
import AddSchemaDialog from './AddSchemaDialog.vue';
import RuleMappingDialog from './RuleMappingDialog.vue';

const props = defineProps({
  sourceSchema: { type: Object, default: null },
  targetSchema: { type: Object, default: null },
  sourceSubtitle: { type: String, default: '' },
  targetSubtitle: { type: String, default: '' },
  mappings: { type: Array, default: () => [] },
  selectedMappingId: { type: String, default: null },
  sourceActiveIds: { type: Array, default: () => [] },
  targetActiveIds: { type: Array, default: () => [] },
  sourceMappedIds: { type: Array, default: () => [] },
  targetMappedIds: { type: Array, default: () => [] },
  sourceInvalidIds: { type: Array, default: () => [] },
  targetInvalidIds: { type: Array, default: () => [] }
});
defineEmits(['select-source', 'select-target', 'select-mapping']);

const TRANSACTION_FORMATS = ['X12', 'EDIFACT', 'IDoc', 'HL7'];

const store = useNewMappingStore();
const sourceBadges = computed(() => sideBadges('source'));
const targetBadges = computed(() => sideBadges('target'));
const clipboard = ref(null);
const menu = ref({ open: false, x: 0, y: 0, side: 'source', node: null });
const editOpen = ref(false);
const editSide = ref('source');
const editField = ref(null);
const ruleOpen = ref(false);
const ruleSide = ref('target');
const ruleField = ref(null);
const addOpen = ref(false);
const addMode = ref('field');
const addSide = ref('target');
const addContext = ref(null);
const canChangeStructure = computed(() => !!menu.value.node && menu.value.node.id !== rootId(menu.value.side));
const canPasteSibling = computed(() => canChangeStructure.value);
const canUnlink = computed(() => {
  const node = menu.value.node;
  if (!node) return false;
  const ids = menu.value.side === 'source' ? props.sourceMappedIds : props.targetMappedIds;
  return (ids || []).includes(node.id);
});
const panesRef = ref(null);
const sourceTree = ref(null);
const targetTree = ref(null);
const lines = ref([]);
let frame = 0;
let observer;
let scrollTargets = [];

function sideChoice(side) {
  const declared = side === 'source' ? store.sourceFormat : store.targetFormat;
  const declaredVersion = side === 'source' ? store.sourceX12Version : store.targetX12Version;
  if (declared) return { format: declared, version: declared === 'X12' ? declaredVersion : '' };
  const picked = side === 'source' ? store.inputFormatPicked : store.outputFormatPicked;
  if (!picked) return { format: '', version: '' };
  const format = side === 'source' ? store.inputFormat : store.outputFormat;
  const version = side === 'source' ? store.inputX12Version : store.outputX12Version;
  return { format, version: format === 'X12' ? version : '' };
}
function sideBadges(side) {
  const choice = sideChoice(side);
  const badges = [];
  if (choice.format) badges.push({ label: 'File format', value: choice.format });
  const transaction = String(store.transactionCode || '').trim();
  if (transaction && TRANSACTION_FORMATS.includes(choice.format)) badges.push({ label: 'Transaction', value: transaction });
  if (choice.version) badges.push({ label: 'Version', value: choice.version });
  return badges;
}
function rootId(side) {
  return side === 'source' ? props.sourceSchema?.id : props.targetSchema?.id;
}
function schemaFor(side) {
  return side === 'source' ? props.sourceSchema : props.targetSchema;
}
function freshNode() {
  const schema = schemaFor(menu.value.side);
  return locateNode(schema, menu.value.node?.id)?.node || null;
}
function openContextMenu(payload) {
  menu.value = { open: true, x: payload.x, y: payload.y, side: payload.side, node: payload.node };
}
function expandNode(side, id) {
  const tree = side === 'source' ? sourceTree.value : targetTree.value;
  tree?.expand?.(id);
}
function onMenuAction(action) {
  const side = menu.value.side;
  const node = freshNode();
  if (!node) return;
  if (action === 'edit') openEdit(node, side);
  if (action === 'unlink') {
    props.mappings
      .filter((item) => (side === 'source' ? item.sourceFieldId : item.targetFieldId) === node.id)
      .forEach((item) => store.removeMapping(item.id));
  }
  if (action === 'copy') clipboard.value = JSON.parse(JSON.stringify(node));
  if (action === 'cut' && node.id !== rootId(side)) {
    clipboard.value = JSON.parse(JSON.stringify(node));
    store.deleteSchemaField(side, node.id);
  }
  if (action === 'paste-inside' && clipboard.value) {
    store.pasteSchemaNode(side, node.id, clipboard.value, 'inside');
    expandNode(side, node.id);
  }
  if ((action === 'paste-before' || action === 'paste-after') && clipboard.value && node.id !== rootId(side)) {
    const parent = locateNode(schemaFor(side), node.id)?.parent;
    store.pasteSchemaNode(side, node.id, clipboard.value, action === 'paste-before' ? 'before' : 'after');
    if (parent?.id) expandNode(side, parent.id);
  }
  if (action === 'insert-segment' || action === 'insert-field') openAdd(node, side, action === 'insert-segment' ? 'node' : 'field');
  if (action === 'create-rule') openRule(node, side);
  if (action === 'delete-rule') store.clearSchemaRule(side, node.id);
  if (action === 'delete' && node.id !== rootId(side)) store.deleteSchemaField(side, node.id);
  scheduleDraw();
}
function openAdd(node, side, mode) {
  addMode.value = mode;
  addSide.value = side;
  addContext.value = {
    parentId: node.id,
    parentPath: node.path || node.name || '',
    segment: node.name || ''
  };
  addOpen.value = true;
}
function saveAdd(payload) {
  if (!payload?.parentId || !payload.nodes?.length) return;
  store.addSchemaChildren(addSide.value, payload.parentId, payload.nodes);
  expandNode(addSide.value, payload.parentId);
  addOpen.value = false;
  scheduleDraw();
}
function openEdit(node, side) {
  const parent = locateNode(schemaFor(side), node.id)?.parent;
  editSide.value = side;
  editField.value = {
    id: node.id,
    path: node.path || '',
    label: node.name || '',
    displayName: node.displayName || node.name || '',
    description: node.description || '',
    segment: node.segmentName || parent?.name || '',
    elementCode: node.elementCode || node.name || '',
    elementId: node.elementId || '',
    dataType: node.type || 'string',
    required: node.required ? 'M' : '',
    isLoop: Boolean(node.repeating || node.type === 'array'),
    isAttribute: Boolean(node.attribute),
    minOccurs: node.minOccurs || '1',
    maxOccurs: node.maxOccurs || (node.repeating ? '' : '1'),
    length: node.length || ''
  };
  editOpen.value = true;
}
function openRule(node, side) {
  const rule = node.rule || {};
  ruleSide.value = side;
  ruleField.value = {
    id: node.id,
    path: node.path || '',
    text: rule.text || '',
    method: rule.method || 'custom',
    expression: rule.expression || '',
    defaultValue: rule.defaultValue || '',
    validation: rule.validation || '',
    condition: rule.condition || '',
    notes: rule.notes || ''
  };
  ruleOpen.value = true;
}
function saveField(form) {
  store.editSchemaField(editSide.value, form.id, form);
  editOpen.value = false;
  scheduleDraw();
}
function saveRule(form) {
  store.saveSchemaRule(ruleSide.value, form.id, {
    text: form.text,
    method: form.method,
    expression: form.expression,
    defaultValue: form.defaultValue,
    validation: form.validation,
    condition: form.condition,
    notes: form.notes
  });
  ruleOpen.value = false;
}
function scheduleDraw() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
}

function anchorY(rowRect, panelRect) {
  const top = Math.max(rowRect.top, panelRect.top);
  const bottom = Math.min(rowRect.bottom, panelRect.bottom);
  if (bottom - top >= 1) return (top + bottom) / 2;
  if (rowRect.bottom <= panelRect.top) return panelRect.top + 2;
  return panelRect.bottom - 2;
}

function draw() {
  const host = panesRef.value;
  const source = sourceTree.value?.getViewportElement?.();
  const target = targetTree.value?.getViewportElement?.();
  if (!host || !source || !target) {
    lines.value = [];
    return;
  }
  const hostRect = host.getBoundingClientRect();
  const sourceRect = source.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const next = [];
  props.mappings.forEach((mapping) => {
    const from = source.querySelector(`[data-field-id="${cssAttr(mapping.sourceFieldId)}"]`);
    const to = target.querySelector(`[data-field-id="${cssAttr(mapping.targetFieldId)}"]`);
    if (!from || !to) return;
    const x1 = sourceRect.right - hostRect.left;
    const x2 = targetRect.left - hostRect.left;
    const startY = anchorY(from.getBoundingClientRect(), sourceRect) - hostRect.top;
    const endY = anchorY(to.getBoundingClientRect(), targetRect) - hostRect.top;
    const bend = Math.max(24, (x2 - x1) / 2);
    next.push({
      id: mapping.id,
      d: `M ${x1} ${startY} C ${x1 + bend} ${startY}, ${x2 - bend} ${endY}, ${x2} ${endY}`,
      invalid: mapping.invalid,
      selected: mapping.id === props.selectedMappingId
    });
  });
  lines.value = next;
}

function bindScroll() {
  scrollTargets.forEach((element) => element.removeEventListener('scroll', scheduleDraw));
  scrollTargets = [
    sourceTree.value?.getViewportElement?.(),
    targetTree.value?.getViewportElement?.()
  ].filter(Boolean);
  scrollTargets.forEach((element) => element.addEventListener('scroll', scheduleDraw, { passive: true }));
}

function cssAttr(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

watch(() => [props.mappings, props.selectedMappingId, props.sourceSchema, props.targetSchema], scheduleDraw, { deep: true });

onMounted(() => {
  nextTick(() => {
    bindScroll();
    scheduleDraw();
  });
  if (typeof ResizeObserver !== 'undefined' && panesRef.value) {
    observer = new ResizeObserver(() => scheduleDraw());
    observer.observe(panesRef.value);
  }
  window.addEventListener('resize', scheduleDraw);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  scrollTargets.forEach((element) => element.removeEventListener('scroll', scheduleDraw));
  if (observer) observer.disconnect();
  window.removeEventListener('resize', scheduleDraw);
});
</script>

<style scoped>
.workspace { display: flex; flex-direction: column; min-height: 0; flex: 1; gap: 10px; }
.panes {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(140px, 1fr) minmax(0, 2fr);
  grid-template-rows: minmax(0, 1fr);
  gap: 0;
  min-height: 0;
  height: 100%;
  flex: 1;
  overflow: hidden;
  align-items: stretch;
}
.gap { pointer-events: none; }
.links {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
  overflow: visible;
}
.links path {
  fill: none;
  stroke: #3a506b;
  stroke-width: 2;
  pointer-events: stroke;
  cursor: pointer;
}
.links path.selected { stroke: #1d4ed8; stroke-width: 3; }
.links path.invalid { stroke: #b91c1c; stroke-dasharray: 5 4; }
@media (max-width: 992px) {
  .panes { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); }
  .gap, .links { display: none; }
  .panes :deep(.schema-pane) { min-height: 0; height: 100%; }
}
</style>
