<template lang="">
    <!-- <div class="container">
        <div>
            <iframe title="Transaction Information_V2" height="520" 
                :src="powerBIReport" style="clip-path: inset(0 0 38px 0);width:100%"
                frameborder="0" allowFullScreen="true">
            </iframe>
        </div>
    </div> -->
    <div class="breadcrumb-fixed">
        <span class="breadcrumb-item" @click="scrollToTransaction">Reports</span>
        <span class="bradcrum-seperator"> / </span>
        <span class="breadcrumb-item breadcrumb-current">{{ currentCrumb }}</span>
    </div>
    <div class="container" style="max-width: 100%;">
        <!-- <div class="report-wrapper" ref="transactionRef"> -->
        <section class="report-wrapper" ref="transactionRef" id="transaction-report">
            <iframe
                title="Transaction Information_V2"
                height="520"
                src="https://app.powerbi.com/view?r=eyJrIjoiYjIwNTc4NDAtN2QxMC00MGIxLWJhMzItMjhiODlmYmIwN2I2IiwidCI6IjQ3NzVlMWJlLTEyMmUtNDE3Mi04YzUzLWY1MjY0Yjg1OGEzOCJ9"
                style="clip-path: inset(0 0 38px 0); width: 100%;"
                frameborder="0"
                allowFullScreen="true">
            </iframe>
        </section>
        <!-- </div> -->
        <!-- <h2>Customer Report</h2> -->
        <!-- <div class="report-wrapper" ref="customerRef"> -->
        <section class="report-wrapper" ref="customerRef" id="customer-report">
            <iframe
                title="Customer Report"
                height="520"
                src="https://app.powerbi.com/view?r=eyJrIjoiNmQ4ZmQ3MDItZDQzMC00NDBmLTgwOWItZjY4N2QzNTg4OWRlIiwidCI6IjQ3NzVlMWJlLTEyMmUtNDE3Mi04YzUzLWY1MjY0Yjg1OGEzOCJ9"
                style="clip-path: inset(0 0 38px 0); width: 100%;"
                frameborder="0"
                allowFullScreen="true">
            </iframe>
        </section>
        <!-- </div> -->
    </div>
</template>
<script setup>
import {ref,watchEffect,onMounted} from 'vue'
import {CUSTOMER_REPORT_PATH, TRANSACTION_REPORT_PATH} from '@/routepaths.js';
import {useRoute} from 'vue-router'

const route = useRoute()
const powerBIReport = ref()
const currentCrumb = ref("Transaction Report");
const containerRef = ref(null);
const transactionRef = ref(null);
const customerRef = ref(null);
watchEffect(() => {
  route.path === TRANSACTION_REPORT_PATH 
  ? powerBIReport.value =  'https://app.powerbi.com/view?r=eyJrIjoiYjIwNTc4NDAtN2QxMC00MGIxLWJhMzItMjhiODlmYmIwN2I2IiwidCI6IjQ3NzVlMWJlLTEyMmUtNDE3Mi04YzUzLWY1MjY0Yjg1OGEzOCJ9' 
  : null;
  route.path === CUSTOMER_REPORT_PATH 
  ? powerBIReport.value = 'https://app.powerbi.com/view?r=eyJrIjoiNmQ4ZmQ3MDItZDQzMC00NDBmLTgwOWItZjY4N2QzNTg4OWRlIiwidCI6IjQ3NzVlMWJlLTEyMmUtNDE3Mi04YzUzLWY1MjY0Yjg1OGEzOCJ9'
  :null;
})
const scrollToTransaction = () => {
  if (transactionRef.value) {
    transactionRef.value.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};
let observer;

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (entry.target.id === "transaction-report") {
            currentCrumb.value = "Transaction Report";
          }
          if (entry.target.id === "customer-report") {
            currentCrumb.value = "Customer Report";
          }
        }
      });
    },
    {
      root: containerRef.value,
      threshold: 0.5,
    }
  );

  if (transactionRef.value) observer.observe(transactionRef.value);
  if (customerRef.value) observer.observe(customerRef.value);
});

</script> 
<style scoped>
.container{
    height: calc(100vh - 200px);
    overflow-y: scroll;
    margin-top: 40px;
}
.breadcrumb-fixed {
    position: fixed;
    top: 105px;  /* adjust if needed */
    left: 20px;
    /* background: white; */
    z-index: 999;
    /* font-weight: 600; */
}
.breadcrumb-item {
    color: #455A64;
    cursor: pointer;
    font-size: 14px; 
    font-weight: 400;
}
.bradcrum-seperator {
    color: #455A64; 
}
.breadcrumb-current { 
    font-weight: 500; 
    text-decoration: underline;
}
</style>