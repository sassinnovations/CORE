<template>
  <Teleport to="body">
    <div v-if="open" class="shade" @mousedown.self="$emit('close')">
      <form
        ref="dialogRef"
        class="dialog"
        role="dialog"
        aria-modal="true"
        :style="dialogStyle"
        @submit.prevent="$emit('submit')"
      >
        <header @pointerdown="startDrag" @pointermove="onMove" @pointerup="endDrag" @pointercancel="endDrag">
          <div class="title">
            <slot name="title" />
          </div>
          <button type="button" class="icon" aria-label="Close" @pointerdown.stop @click="$emit('close')">×</button>
        </header>
        <div class="body">
          <slot />
        </div>
        <footer>
          <slot name="footer" />
        </footer>
      </form>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, defineEmits, defineProps, onBeforeUnmount, reactive, ref, watch } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  width: { type: String, default: '720px' }
});
defineEmits(['close', 'submit']);

const dialogRef = ref(null);
const offset = reactive({ x: 0, y: 0 });
const dialogStyle = computed(() => ({
  width: `min(${props.width}, 100%)`,
  transform: `translate(${offset.x}px, ${offset.y}px)`
}));

let dragging = false;
let originX = 0;
let originY = 0;
let startX = 0;
let startY = 0;

watch(() => props.open, (open) => {
  offset.x = 0;
  offset.y = 0;
  dragging = false;
  if (open) window.addEventListener('resize', recenter);
  else window.removeEventListener('resize', recenter);
});

onBeforeUnmount(() => window.removeEventListener('resize', recenter));

function recenter() {
  const next = clamp(offset.x, offset.y);
  offset.x = next.x;
  offset.y = next.y;
}
function startDrag(event) {
  if (event.button !== 0) return;
  if (event.target.closest('button, input, select, textarea, a')) return;
  dragging = true;
  startX = event.clientX;
  startY = event.clientY;
  originX = offset.x;
  originY = offset.y;
  event.currentTarget.setPointerCapture?.(event.pointerId);
}
function onMove(event) {
  if (!dragging) return;
  const next = clamp(originX + event.clientX - startX, originY + event.clientY - startY);
  offset.x = next.x;
  offset.y = next.y;
}
function endDrag() {
  dragging = false;
}
function clamp(x, y) {
  const el = dialogRef.value;
  if (!el) return { x, y };
  const rect = el.getBoundingClientRect();
  const baseLeft = rect.left - offset.x;
  const baseTop = rect.top - offset.y;
  const side = 16;
  const minLeft = side;
  const maxLeft = Math.max(minLeft, window.innerWidth - rect.width - side);
  const minTop = 116;
  const maxTop = Math.max(minTop, window.innerHeight - 71 - rect.height);
  const left = Math.min(Math.max(baseLeft + x, minLeft), maxLeft);
  const top = Math.min(Math.max(baseTop + y, minTop), maxTop);
  return { x: left - baseLeft, y: top - baseTop };
}
</script>

<style scoped>
.shade {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 116px 16px 71px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  overflow: hidden;
}
.dialog {
  position: relative;
  z-index: 1;
  max-width: 100%;
  max-height: 100%;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
header, footer {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  flex: 0 0 auto;
  background: #fff;
}
header { cursor: grab; touch-action: none; user-select: none; border-bottom: 1px solid #f1f5f9; }
header:active { cursor: grabbing; }
.title { min-width: 0; }
.title :deep(h3) { margin: 0; font-size: 16px; color: #111827; }
.title :deep(p) { margin: 4px 0 0; color: #94a3b8; font-size: 12px; }
.icon { border: 0; background: transparent; font-size: 22px; line-height: 1; cursor: pointer; color: #64748b; }
.body {
  padding: 12px 16px;
  overflow-x: hidden;
  overflow-y: auto;
  min-height: 0;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
footer { justify-content: flex-end; border-top: 1px solid #f1f5f9; }
@media (max-width: 720px) {
  .shade { padding: 88px 8px 56px; }
  .dialog { border-radius: 12px; }
  header, footer, .body { padding-left: 12px; padding-right: 12px; }
}
</style>
