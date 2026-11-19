<template>
  <div v-if="open" class="nm-backdrop" @click.self="$emit('close')">
    <div class="preview-dialog" role="dialog" aria-modal="true" aria-labelledby="mapping-preview-title">
      <header>
        <h2 id="mapping-preview-title">Mapping preview</h2>
        <button type="button" @click="$emit('close')">Close</button>
      </header>
      <p v-if="!mappings.length">No mappings yet.</p>
      <table v-else>
        <thead>
          <tr>
            <th>Source</th>
            <th>Target</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="mapping in mappings" :key="mapping.id">
            <td>{{ mapping.sourcePath }}</td>
            <td>{{ mapping.targetPath }}</td>
            <td>{{ mapping.invalid ? mapping.invalidReason : (mapping.warning || 'Mapped') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { defineEmits, defineProps } from 'vue';

defineProps({
  open: { type: Boolean, default: false },
  mappings: { type: Array, default: () => [] }
});
defineEmits(['close']);
</script>

<style scoped>
.nm-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.preview-dialog {
  width: min(860px, 100%);
  max-height: min(70vh, 640px);
  overflow: auto;
  background: #fff;
  border-radius: 14px;
  padding: 18px;
}
header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
h2 { margin: 0; font-size: 16px; color: #1e293b; }
button {
  border: 1px solid #cbd5e1;
  background: #fff;
  border-radius: 8px;
  height: 32px;
  padding: 0 12px;
  cursor: pointer;
}
table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
th, td { text-align: left; border-bottom: 1px solid #e2e8f0; padding: 8px; vertical-align: top; }
th { color: #64748b; font-weight: 600; }
</style>
