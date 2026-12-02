<template>
  <Teleport to="body">
    <div
      v-if="open"
      ref="menuRef"
      class="field-menu"
      role="menu"
      :style="positionStyle"
      @contextmenu.prevent
    >
      <button type="button" role="menuitem" @click="choose('edit')">Edit</button>
      <button v-if="canUnlink" type="button" role="menuitem" @click="choose('unlink')">Unlink</button>
      <button type="button" role="menuitem" @click="choose('copy')">Copy</button>
      <button type="button" role="menuitem" :disabled="!canCut" @click="choose('cut')">Cut</button>
      <button type="button" role="menuitem" :disabled="!canPaste" @click="choose('paste-inside')">Paste inside</button>
      <button type="button" role="menuitem" :disabled="!canPaste || !canPasteSibling" @click="choose('paste-before')">Paste before</button>
      <button type="button" role="menuitem" :disabled="!canPaste || !canPasteSibling" @click="choose('paste-after')">Paste after</button>
      <div class="divider"></div>
      <p class="group">Insert</p>
      <button type="button" class="indent" role="menuitem" @click="choose('insert-segment')">Segment / Loop</button>
      <button type="button" class="indent" role="menuitem" @click="choose('insert-field')">Field</button>
      <div class="divider"></div>
      <p class="group">Rule</p>
      <button type="button" class="indent" role="menuitem" @click="choose('create-rule')">Create Rule</button>
      <button type="button" class="indent" role="menuitem" :disabled="!canDeleteRule" @click="choose('delete-rule')">Delete Rule</button>
      <div class="divider"></div>
      <button type="button" class="danger" role="menuitem" :disabled="!canDelete" @click="choose('delete')">Delete</button>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, defineEmits, defineProps, nextTick, onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  canPaste: { type: Boolean, default: false },
  canPasteSibling: { type: Boolean, default: false },
  canCut: { type: Boolean, default: true },
  canDelete: { type: Boolean, default: true },
  canDeleteRule: { type: Boolean, default: false },
  canUnlink: { type: Boolean, default: false }
});
const emit = defineEmits(['close', 'action']);

const menuRef = ref(null);
const left = ref(0);
const top = ref(0);
const positionStyle = computed(() => ({ left: `${left.value}px`, top: `${top.value}px` }));

watch(() => [props.open, props.x, props.y], async ([open]) => {
  if (!open) return;
  left.value = props.x;
  top.value = props.y;
  await nextTick();
  const menu = menuRef.value;
  if (!menu) return;
  const rect = menu.getBoundingClientRect();
  left.value = Math.max(8, Math.min(props.x, window.innerWidth - rect.width - 8));
  top.value = Math.max(8, Math.min(props.y, window.innerHeight - rect.height - 8));
});

function onPointerDown(event) {
  if (!props.open) return;
  if (menuRef.value && menuRef.value.contains(event.target)) return;
  emit('close');
}
function onKey(event) {
  if (props.open && event.key === 'Escape') emit('close');
}
function onScroll() {
  if (props.open) emit('close');
}
function choose(action) {
  emit('action', action);
  emit('close');
}

window.addEventListener('pointerdown', onPointerDown, true);
window.addEventListener('keydown', onKey);
window.addEventListener('scroll', onScroll, true);
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onPointerDown, true);
  window.removeEventListener('keydown', onKey);
  window.removeEventListener('scroll', onScroll, true);
});
</script>

<style scoped>
.field-menu {
  position: fixed;
  z-index: 80;
  width: 220px;
  padding: 6px 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
}
.field-menu button {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  padding: 7px 14px;
  font-size: 13px;
  color: #1f2937;
  cursor: pointer;
}
.field-menu button.indent { padding-left: 26px; }
.field-menu button:hover:enabled { background: #f8fafc; }
.field-menu button:disabled { color: #c5c8ce; cursor: default; }
.field-menu button.danger { color: #e11d48; }
.field-menu button.danger:disabled { color: #f3b4c0; }
.group {
  margin: 4px 0 0;
  padding: 4px 14px 2px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #94a3b8;
}
.divider { height: 1px; margin: 6px 0; background: #eceff3; }
</style>
