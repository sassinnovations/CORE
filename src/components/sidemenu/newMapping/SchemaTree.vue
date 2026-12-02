<template>
  <section class="schema-pane" :class="side" :data-schema-side="side" :title="paneTitle">
    <div v-if="badges.length" class="meta" :aria-label="`${title} format`">
      <span v-for="badge in badges" :key="badge.label" class="badge" :title="badge.label">{{ badge.value }}</span>
    </div>
    <label class="search">
      <span class="sr">Search {{ title }}</span>
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.2 10.2 13 13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
      <input v-model="query" type="search" :placeholder="searchPlaceholder" />
    </label>
    <div ref="viewportRef" class="viewport" @scroll="emit('structure-change')">
      <p v-if="!schema" class="empty">{{ emptyText }}</p>
      <p v-else-if="query && !hasMatch" class="empty">No fields match this search.</p>
      <ul v-else role="tree" :aria-label="title">
        <SchemaTreeNode :node="schema" :depth="0" />
      </ul>
    </div>
  </section>
</template>

<script setup>
import { computed, defineEmits, defineExpose, defineProps, nextTick, provide, ref, watch } from 'vue';
import SchemaTreeNode from './SchemaTreeNode.vue';
import { branchMatches } from '@/services/mapping/mappingService';

const props = defineProps({
  schema: { type: Object, default: null },
  side: { type: String, required: true },
  eyebrow: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  badges: { type: Array, default: () => [] },
  emptyText: { type: String, default: 'No schema loaded.' },
  activeIds: { type: Array, default: () => [] },
  mappedIds: { type: Array, default: () => [] },
  invalidIds: { type: Array, default: () => [] }
});
const emit = defineEmits(['select', 'structure-change', 'context-menu']);

const viewportRef = ref(null);
const query = ref('');
const expanded = ref({});

watch(() => props.schema && props.schema.id, () => {
  expanded.value = defaultExpanded(props.schema);
  query.value = '';
  notify();
}, { immediate: true });

watch(query, () => notify());

function defaultExpanded(schema) {
  const map = {};
  const walk = (node, depth) => {
    if (!node) return;
    if (depth < 2 && node.children && node.children.length) map[node.id] = true;
    (node.children || []).forEach((child) => walk(child, depth + 1));
  };
  walk(schema, 0);
  return map;
}

function toggle(id) {
  expanded.value = { ...expanded.value, [id]: !expanded.value[id] };
  notify();
}

function select(node) {
  emit('select', node);
}

function openMenu(event, node) {
  emit('select', node);
  emit('context-menu', { node, x: event.clientX, y: event.clientY, side: props.side });
}

function expand(id) {
  expanded.value = { ...expanded.value, [id]: true };
  notify();
}

async function notify() {
  await nextTick();
  emit('structure-change');
}

const hasMatch = computed(() => props.schema && branchMatches(props.schema, query.value));
const searchPlaceholder = computed(() => (
  props.side === 'target' ? 'Search target segments / fields...' : 'Search source segments / fields...'
));
const paneTitle = computed(() => [props.eyebrow, props.subtitle].filter(Boolean).join(' · '));

provide('schemaTree', {
  side: computed(() => props.side),
  query,
  expanded,
  activeIds: computed(() => props.activeIds || []),
  mappedIds: computed(() => props.mappedIds || []),
  invalidIds: computed(() => props.invalidIds || []),
  toggle,
  select,
  openMenu
});

defineExpose({
  getViewportElement: () => viewportRef.value,
  expand
});
</script>

<style scoped>
.schema-pane {
  background: #fffdf8;
  border: 1px solid #e6dfd2;
  border-radius: 10px;
  min-width: 0;
  min-height: 0;
  height: auto;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.meta { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px 0; }
.badge {
  border: 1px solid #d9d3c8;
  background: #fff;
  color: #44403c;
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 650;
  line-height: 18px;
}
.search { display: flex; align-items: center; gap: 6px; margin: 8px 10px; padding: 0 8px; border: 1px solid #e4ddd0; border-radius: 8px; background: #fff; }
.search svg { width: 14px; height: 14px; color: #a8a29e; flex: none; }
.search input {
  width: 100%;
  height: 30px;
  border: 0;
  background: transparent;
  padding: 0;
  font-size: 12px;
  color: #44403c;
}
.search input:focus { outline: none; }
.viewport { overflow: auto; padding: 0 8px 12px; min-height: 0; flex: 1; }
.empty { color: #64748b; font-size: 12px; padding: 12px; }
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
ul { list-style: none; margin: 0; padding: 0; }
</style>
