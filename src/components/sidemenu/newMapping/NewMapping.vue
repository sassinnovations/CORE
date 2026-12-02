<template>
  <div class="new-mapping">
    <MappingStudio v-if="studio" @back="closeStudio" />
    <MappingConfiguration v-else @open-studio="studio = true" />
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useNewMappingStore } from '@/store/newMapping/NewMappingStore';
import MappingConfiguration from './MappingConfiguration.vue';
import MappingStudio from './MappingStudio.vue';

const store = useNewMappingStore();
const studio = ref(false);

function onLeave(event) {
  if (!store.isDirty) return;
  event.preventDefault();
  event.returnValue = '';
}

onMounted(() => {
  store.refreshSavedList();
  const working = store.view === 'edit'
    || store.inputDefinition.status === 'ready'
    || store.outputDefinition.status === 'ready'
    || !!store.partnerName;
  if (working) studio.value = true;
  window.addEventListener('beforeunload', onLeave);
});
function closeStudio() {
  if (store.view === 'edit') store.backToConfiguration();
  studio.value = false;
}
onBeforeUnmount(() => window.removeEventListener('beforeunload', onLeave));
</script>

<style scoped>
.new-mapping {
  height: calc(100vh - 145px);
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 8px 4px 8px;
  overflow: hidden;
}
</style>
