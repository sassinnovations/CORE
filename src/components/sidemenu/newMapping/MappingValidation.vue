<template>
  <div v-if="messages.length" class="nm-validation" role="status">
    <p v-for="(message, index) in messages" :key="index">{{ message }}</p>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

defineProps({
  messages: { type: Array, default: () => [] }
});
</script>

<style scoped>
.nm-validation {
  background: #fff7ed;
  border: 1px solid #fed7aa;
  color: #9a3412;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12px;
}
.nm-validation p {
  margin: 0;
}
.nm-validation p + p {
  margin-top: 4px;
}
</style>
