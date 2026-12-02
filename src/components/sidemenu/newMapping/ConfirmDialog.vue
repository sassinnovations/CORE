<template>
  <div v-if="open" class="nm-backdrop" @click.self="$emit('cancel')">
    <div class="nm-dialog" role="dialog" aria-modal="true" :aria-labelledby="titleId">
      <h2 :id="titleId">{{ title }}</h2>
      <p>{{ message }}</p>
      <div class="nm-dialog-actions">
        <button type="button" class="nm-btn nm-btn-ghost" @click="$emit('cancel')">{{ cancelLabel }}</button>
        <button type="button" class="nm-btn nm-btn-primary" @click="$emit('confirm')">{{ confirmLabel }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Continue' },
  cancelLabel: { type: String, default: 'Cancel' }
});
defineEmits(['confirm', 'cancel']);
const titleId = `nm-dialog-${Math.random().toString(36).slice(2, 8)}`;
</script>

<style scoped>
.nm-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.nm-dialog {
  width: min(460px, 100%);
  background: #fff;
  border-radius: 14px;
  padding: 22px 22px 18px;
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.2);
}
.nm-dialog h2 {
  margin: 0 0 8px;
  font-size: 16px;
  color: #1e293b;
}
.nm-dialog p {
  margin: 0;
  color: #475569;
  font-size: 13px;
  line-height: 1.5;
}
.nm-dialog-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin: 18px -22px -18px;
  padding: 8px 16px;
  border-top: 1px solid #cbd5e1;
}
.nm-btn {
  height: 36px;
  min-width: 96px;
  border-radius: 7px;
  padding: 0 16px;
  font-size: 12px;
  font-weight: 650;
  text-transform: uppercase;
  cursor: pointer;
}
.nm-btn-ghost {
  background: #fff;
  border: 1px solid #455a64;
  color: #455a64;
}
.nm-btn-primary {
  background: #3a506b;
  border: 1px solid #3a506b;
  color: #fff;
}
</style>
