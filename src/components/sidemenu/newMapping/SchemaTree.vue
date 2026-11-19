<template>
  <section class="schema-pane" :class="side" :data-schema-side="side">
    <header>
      <div>
        <p class="eyebrow">{{ eyebrow }}</p>
        <h3>{{ title }}</h3>
        <p class="sub">{{ subtitle }}</p>
      </div>
    </header>
    <label class="search">
      <span class="sr">Search {{ title }}</span>
      <input v-model="query" type="search" :placeholder="`Search ${title.toLowerCase()}`" />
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
  emptyText: { type: String, default: 'No schema loaded.' },
  activeIds: { type: Array, default: () => [] },
  mappedIds: { type: Array, default: () => [] },
  invalidIds: { type: Array, default: () => [] }
});
const emit = defineEmits(['select', 'structure-change']);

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

async function notify() {
  await nextTick();
  emit('structure-change');
}

const hasMatch = computed(() => props.schema && branchMatches(props.schema, query.value));

provide('schemaTree', {
  side: computed(() => props.side),
  query,
  expanded,
  activeIds: computed(() => props.activeIds || []),
  mappedIds: computed(() => props.mappedIds || []),
  invalidIds: computed(() => props.invalidIds || []),
  toggle,
  select
});

defineExpose({
  getViewportElement: () => viewportRef.value
});
</script>

<style scoped>
.schema-pane {
  background: #fff;
  border: 1px solid #e7e1d6;
  border-radius: 12px;
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.schema-pane.source { border-top: 3px solid #1d4ed8; }
.schema-pane.target { border-top: 3px solid #0f766e; }
header { padding: 12px 12px 0; }
.eyebrow { margin: 0; font-size: 10px; letter-spacing: 0.04em; text-transform: uppercase; color: #64748b; font-weight: 600; }
h3 { margin: 2px 0; font-size: 14px; color: #1e293b; }
.sub { margin: 0; color: #64748b; font-size: 11px; }
.search { display: block; padding: 8px 12px; }
.search input {
  width: 100%;
  height: 32px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 10px;
  font-size: 12px;
}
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
