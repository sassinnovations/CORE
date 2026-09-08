<template>
  <div class="superset-wrapper mt-4">
    <div id="superset_embedding_div" class="superset-container"></div>
  </div>
</template>


<script setup>
import { onMounted } from "vue";
import SupersetService from "@/services/supersetService";

const dashboardId = "3637883a-c930-4621-a34b-619f3c0f0b17";

onMounted(async () => {
  try {
    await SupersetService.embedDashboard(dashboardId);
    console.log("Dashboard embedded");
  } catch (err) {
    console.error("Embed error", err);
  }
});
</script>
<style>
.superset-wrapper {
  width: 100%;
  /* height: calc(100vh - 80px);  */
  height: calc(100vh - 200px);;
  overflow-y: hidden;    /* center vertically */
}
/* .superset-container {
  width: 100%;
  height: 100vh;
} */

.superset-container iframe {
  width: 100% !important;
  height: calc(100vh - 198px) !important;
  border: none !important;
  /* overflow: hidden; */
}
</style>

