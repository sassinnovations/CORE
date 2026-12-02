<template>
  <li v-if="visible" class="tree-item" :style="{ paddingLeft: `${depth * 14}px` }">
    <div
      class="field-row"
      :class="{ active: active, mapped: mapped, invalid: invalid }"
      role="treeitem"
      :aria-expanded="hasChildren ? String(isOpen) : undefined"
      :aria-selected="active"
      tabindex="0"
      :data-field-id="node.id"
      :title="rowTitle"
      @click="onSelect"
      @contextmenu.prevent.stop="onContextMenu"
      @keydown.enter.prevent="onSelect"
      @keydown.space.prevent="onSelect"
    >
      <button
        v-if="hasChildren"
        type="button"
        class="chevron"
        :class="{ open: isOpen }"
        :aria-label="isOpen ? `Collapse ${node.name}` : `Expand ${node.name}`"
        @click.stop="onToggle"
      ></button>
      <span v-else class="chevron-spacer"></span>
      <span class="field-name">{{ node.name }}<sup v-if="node.required">*</sup></span>
      <span class="field-type">{{ typeLabel }}</span>
    </div>
    <ul v-if="hasChildren && isOpen" role="group">
      <SchemaTreeNode v-for="child in node.children" :key="child.id" :node="child" :depth="depth + 1" />
    </ul>
  </li>
</template>

<script>
export default { name: 'SchemaTreeNode' };
</script>

<script setup>
import { computed, defineProps, inject } from 'vue';
import { branchMatches } from '@/services/mapping/mappingService';

const props = defineProps({
  node: { type: Object, required: true },
  depth: { type: Number, default: 0 }
});

const ctx = inject('schemaTree');
const hasChildren = computed(() => (props.node.children || []).length > 0);
const visible = computed(() => branchMatches(props.node, ctx.query.value));
const isOpen = computed(() => {
  const query = ctx.query.value;
  if (query && (props.node.children || []).some((child) => branchMatches(child, query))) return true;
  return !!ctx.expanded.value[props.node.id];
});
const active = computed(() => ctx.activeIds.value.includes(props.node.id));
const mapped = computed(() => ctx.mappedIds.value.includes(props.node.id));
const invalid = computed(() => ctx.invalidIds.value.includes(props.node.id));
const typeLabel = computed(() => {
  if (props.node.type === 'array' && props.node.itemType) return `array of ${props.node.itemType}`;
  if (props.node.repeating && props.node.type !== 'array') return `${props.node.type} · repeating`;
  return props.node.type || 'unknown';
});
const rowTitle = computed(() => {
  const bits = [props.node.path, props.node.description].filter(Boolean);
  return bits.join(' — ');
});

function onToggle() {
  ctx.toggle(props.node.id);
}
function onSelect() {
  ctx.select(props.node);
}
function onContextMenu(event) {
  if (ctx.openMenu) ctx.openMenu(event, props.node);
}
</script>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; }
.field-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 30px;
  border-radius: 6px;
  padding: 0 6px;
  cursor: pointer;
}
.field-row:hover, .field-row:focus-visible { background: #f8fafc; outline: none; }
.field-row.active { background: #e0f2fe; }
.field-row.mapped { box-shadow: inset 2px 0 0 #3a506b; }
.field-row.invalid { box-shadow: inset 2px 0 0 #b91c1c; }
.field-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #1e293b;
  font-size: 12px;
}
.field-type {
  color: #64748b;
  font-size: 10px;
  text-transform: lowercase;
  flex: none;
}
.chevron, .chevron-spacer { width: 14px; height: 14px; flex: none; }
.chevron {
  border: 0;
  background: transparent;
  position: relative;
  cursor: pointer;
}
.chevron::before {
  content: '';
  position: absolute;
  left: 4px;
  top: 3px;
  border-right: 1.5px solid #64748b;
  border-bottom: 1.5px solid #64748b;
  width: 6px;
  height: 6px;
  transform: rotate(-45deg);
}
.chevron.open::before { transform: rotate(45deg); top: 2px; }
</style>
