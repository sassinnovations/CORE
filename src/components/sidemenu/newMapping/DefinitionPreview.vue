<template>
  <ul v-if="nodes && nodes.length" class="preview-list">
    <li v-for="node in visibleNodes" :key="node.id || node.path">
      <div class="preview-row">
        <span class="preview-name">{{ node.name }}</span>
        <span class="preview-type">{{ labelFor(node) }}</span>
      </div>
      <DefinitionPreview
        v-if="node.children && node.children.length && depth < maxDepth"
        :nodes="node.children"
        :depth="depth + 1"
        :max-depth="maxDepth"
      />
    </li>
    <li v-if="hiddenCount" class="preview-more">+ {{ hiddenCount }} more</li>
  </ul>
</template>

<script>
export default { name: 'DefinitionPreview' };
</script>

<script setup>
import { computed, defineProps } from 'vue';

const props = defineProps({
  nodes: { type: Array, default: () => [] },
  depth: { type: Number, default: 0 },
  maxDepth: { type: Number, default: 3 }
});

const limit = 8;
const visibleNodes = computed(() => (props.nodes || []).slice(0, limit));
const hiddenCount = computed(() => Math.max(0, (props.nodes || []).length - visibleNodes.value.length));

function labelFor(node) {
  if (node.repeating && node.type !== 'array') return `${node.type || 'field'} · repeating`;
  if (node.type === 'array' && node.itemType) return `array of ${node.itemType}`;
  return node.type || 'field';
}
</script>

<style scoped>
.preview-list {
  list-style: none;
  margin: 0;
  padding-left: 14px;
}
.preview-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  line-height: 1.7;
}
.preview-name {
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.preview-type, .preview-more {
  color: #64748b;
  flex: none;
}
</style>
