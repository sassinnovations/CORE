<template>
  <div class="new-mapping">
    <MappingConfiguration v-if="store.view !== 'edit'" />
    <EditMap v-else />
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import MappingConfiguration from './MappingConfiguration.vue';
import EditMap from './EditMap.vue';

const store = useNewMappingStore();

function onLeave(event) {
  if (!store.isDirty) return;
  event.preventDefault();
  event.returnValue = '';
}

onMounted(() => {
  store.refreshSavedList();
  window.addEventListener('beforeunload', onLeave);
});
onBeforeUnmount(() => window.removeEventListener('beforeunload', onLeave));
</script>

<style scoped>
.new-mapping {
  height: calc(100vh - 180px);
  min-height: 520px;
  display: flex;
  flex-direction: column;
  padding: 8px 4px 0;
}
</style>
