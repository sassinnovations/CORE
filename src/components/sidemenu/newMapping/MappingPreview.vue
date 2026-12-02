<template>
  <div v-if="open" class="nm-backdrop" @click.self="$emit('close')">
    <div class="preview-dialog" role="dialog" aria-modal="true" aria-labelledby="mapping-preview-title">
      <header>
        <h2 id="mapping-preview-title">Mapping preview</h2>
        <button type="button" @click="$emit('close')">Close</button>
      </header>
      <div class="preview-body">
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
  background: rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.preview-dialog {
  width: min(860px, 100%);
  max-height: calc(100vh - 32px);
  max-height: calc(100dvh - 32px);
  overflow: hidden;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 8px 28px rgba(38, 50, 56, 0.18);
  display: flex;
  flex-direction: column;
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
  flex: 0 0 auto;
}
h2 { margin: 0; font-size: 15px; font-weight: 600; color: #263238; }
button {
  height: 36px;
  min-width: 96px;
  border: 1px solid #455a64;
  background: #fff;
  color: #455a64;
  border-radius: 7px;
  padding: 0 16px;
  font-size: 12px;
  font-weight: 650;
  text-transform: uppercase;
  cursor: pointer;
}
.preview-body { overflow: auto; min-height: 0; flex: 1 1 auto; padding: 12px 16px 16px; }
.preview-body p { margin: 0; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th, td { text-align: left; border-bottom: 1px solid #e2e8f0; padding: 8px; vertical-align: top; }
th { color: #64748b; font-weight: 600; }
</style>
