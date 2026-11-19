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
        :schema="sourceSchema"
        :active-ids="sourceActiveIds"
        :mapped-ids="sourceMappedIds"
        :invalid-ids="sourceInvalidIds"
        @select="$emit('select-source', $event)"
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
        :schema="targetSchema"
        :active-ids="targetActiveIds"
        :mapped-ids="targetMappedIds"
        :invalid-ids="targetInvalidIds"
        @select="$emit('select-target', $event)"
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
    <div class="relationships" aria-label="Mapping relationships">
      <div class="rel-head">
        <strong>Relationships</strong>
        <span>{{ mappings.length }}</span>
      </div>
      <p v-if="!mappings.length" class="empty">Select a source field and a target field to create a mapping.</p>
      <div v-else class="chips">
        <button
          v-for="mapping in mappings"
          :key="mapping.id"
          type="button"
          class="chip"
          :class="{ selected: mapping.id === selectedMappingId, invalid: mapping.invalid }"
          :title="chipTitle(mapping)"
          @click="$emit('select-mapping', mapping.id)"
        >
          <span>{{ mapping.sourceName || mapping.sourcePath }} → {{ mapping.targetName || mapping.targetPath }}</span>
          <span class="remove" role="presentation" @click.stop="$emit('remove-mapping', mapping.id)">Remove</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineEmits, defineProps, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import SchemaTree from './SchemaTree.vue';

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
defineEmits(['select-source', 'select-target', 'select-mapping', 'remove-mapping']);

const panesRef = ref(null);
const sourceTree = ref(null);
const targetTree = ref(null);
const lines = ref([]);
let frame = 0;
let observer;
let scrollTargets = [];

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

function chipTitle(mapping) {
  if (mapping.invalid) return mapping.invalidReason || 'This mapping does not match the current definitions.';
  if (mapping.warning) return `${mapping.sourcePath} → ${mapping.targetPath}. ${mapping.warning}`;
  return `${mapping.sourcePath} → ${mapping.targetPath}`;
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
  grid-template-columns: minmax(0, 1fr) 88px minmax(0, 1fr);
  gap: 0;
  min-height: 0;
  flex: 1;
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
.relationships {
  background: #fff;
  border: 1px solid #e7e1d6;
  border-radius: 12px;
  padding: 8px 10px;
  max-height: 132px;
  overflow: auto;
}
.rel-head { display: flex; justify-content: space-between; font-size: 12px; color: #334155; }
.empty { margin: 6px 0 0; color: #64748b; font-size: 12px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 999px;
  padding: 4px 8px 4px 10px;
  font-size: 12px;
  color: #1e293b;
  cursor: pointer;
  max-width: 100%;
}
.chip.selected { border-color: #1d4ed8; background: #eff6ff; }
.chip.invalid { border-color: #fecaca; background: #fef2f2; color: #991b1b; }
.chip span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.remove { color: #64748b; font-size: 11px; }
@media (max-width: 992px) {
  .panes { grid-template-columns: 1fr; }
  .gap, .links { display: none; }
  .panes :deep(.schema-pane) { min-height: 240px; height: auto; }
}
</style>
