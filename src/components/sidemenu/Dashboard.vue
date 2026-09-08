<template lang="">
    <div class="container mt-4 ms-0 me-0" style="max-width: 100%;">
        <!-- <div> -->
            <!-- <iframe  height="550" 
                :src="DashboardReports" style="clip-path: inset(0 0 38px 0);width:100% ;border-radius:10px;"
                frameborder="0" allowFullScreen="true">
            </iframe> -->
            <div style="width:100%; height:100vh; overflow:hidden; padding:0;">
           <iframe
             :src="DashboardReports"
             style="clip-path: inset(0 0 36px 0); width:100%; height:100%; border:none;"
             frameborder="0"
             allowFullScreen="true">
           </iframe>
       </div>
        <!-- </div> -->
    </div>
</template>
        <!-- <img class="menu-icon" alt="" src="/img/dexa_logo.085eae75.png"> -->
        <!-- <div class="row">
            <div class="reportssection sections">
                <div class="reportName">Transaction Reports</div>
                <div class="iframe-container">
                    <iframe title="Transaction Information_V2" height="100%" 
                        :src="TransactionReport" style="clip-path: inset(0 0 38px 0);width:100%"
                        frameborder="0" allowFullScreen="true">
                    </iframe>
                    <div class="iframe-overlay" @click="redirectToReports('transactionReport')"></div>
                </div>
            </div>
            <div class="reportssection sections">
                <div class="reportName">Customer Reports</div>
                <div class="iframe-container">
                    <iframe title="Transaction Information_V2" height="100%" 
                        :src="CustomerReport" style="clip-path: inset(0 0 38px 0);width:100%"
                        frameborder="0" allowFullScreen="true">
                    </iframe>
                    <div class="iframe-overlay" @click="redirectToReports('Customer')"></div>
                </div>
            </div>
        </div>
        // Partners Table data
        <div class="row p-0">
            <div class="sections parternsSection p-0 ">
                <div class="reportName">Recently Onboarded Partners</div>
                <div class="">
                    <div v-if="partnersStore.getDataLoad" class="nodata-msg">Loading data...</div>
                    <table v-else class="table table-light-custom table-hover text-left mb-1" >
                        <thead>
                            <tr>
                                <th v-for="{ title } in filteredPartnerColumns" :key="title">
                                    <div class="d-flex justify-content-center align-items-center gap-1">
                                    <span class="heading">{{ title }}</span>
                                    </div>
                                </th>
                            </tr>
                        </thead>
                        <tbody class="tablebody" v-if="partnersData.length > 0">
                            <tr v-for="partner in partnersData" :key="partner.partnersData"  @click="redirectToTables('Partners',partner)">
                                <td v-for="column in filteredPartnerColumns" :key="column.value" >
                                    <span class=" d-flex justify-content-center">
                                        {{ column.value === 'phoneNumber' ? '*'.repeat(partner[column.value].length) : partner[column.value] }} </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div v-if=" !partnersStore.getDataLoad && !partnersData.length" class="nodata-msg tablebody">No partners found.</div>

                </div>
            </div>
            // Incidents Table data
            <div class=" sections p-0">
                <div class="reportName">Incidents</div>
                <div class=""  @click="redirectToTables('Incidents')">
                    <div v-if="incidentsStore.getDataLoad" class="nodata-msg">Loading data...</div>
                    <table v-else class="table table-light-custom table-hover text-left mb-1">
                        <thead>
                            <tr>
                                <th v-for="{ title } in filteredIncidentColumns" :key="title" :width="width" :style="style">
                                    <div class="d-flex justify-content-center align-items-center gap-1">
                                    <span class="heading">{{ title }}</span>
                                    </div>
                                </th>
                            </tr>
                        </thead>
                        <tbody class="tablebody" v-if="incidentsData.length > 0">
                            <tr v-for="incident in incidentsData" :key="incident.incidentsData">
                                <td v-for="column in filteredIncidentColumns" :key="column.value" >
                                    <span class=" d-flex justify-content-center"> {{ incident[column.value] }} </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div v-if=" !incidentsStore.getDataLoad && !incidentsData.length" class="nodata-msg tablebody">No incidents found.</div>
                </div>
            </div>
        </div> -->
 
<script setup>
import { ref } from 'vue';
// import { usePartnersStore } from '@/store/partners/PartnersStore';
// import {useIncidentsStore} from '@/store/incidents/IncidentsStore'
// import { useRoute } from 'vue-router';

// const route = useRoute();
// const partnersStore = usePartnersStore();
// const incidentsStore = useIncidentsStore();
// const CustomerReport = ref()
const DashboardReports = ref()

// DashboardReports.value = 'https://app.powerbi.com/view?r=eyJrIjoiZjUxZjQxN2EtZGY5MC00NTdjLThhNTYtYmE4ZjdlYjZmYjE2IiwidCI6IjQ3NzVlMWJlLTEyMmUtNDE3Mi04YzUzLWY1MjY0Yjg1OGEzOCJ9';
DashboardReports.value = 'https://analytics.ciana.health/embedded/superset/dashboard/72c50b77-5972-4a18-8c6c-debaf9df5927';

// CustomerReport.value = 'https://app.powerbi.com/view?r=eyJrIjoiNmQ4ZmQ3MDItZDQzMC00NDBmLTgwOWItZjY4N2QzNTg4OWRlIiwidCI6IjQ3NzVlMWJlLTEyMmUtNDE3Mi04YzUzLWY1MjY0Yjg1OGEzOCJ9';

// const partnersData = computed(() => {
//   const allPartnersData = partnersStore.getData;
//   return allPartnersData.slice(-3); // Get the lastest 3 records from the api
// });
// console.log(partnersData,'partners data from store')

// // Filter the records that which you want to display based on the state & priority
// const incidentsData = computed(() => {
//   const allIncidentsData = incidentsStore.getData;
//   return allIncidentsData.slice(-3);
// });

// // Define the columns you want to display for partners
// const filteredPartnerColumns = computed(() => {
//   const allColumns = partnersStore.getColumns;
//   return allColumns.filter(column => ['PartnerName', 'phoneNumber', 'email'].includes(column.value)); // Add column keys you want to display
// });

// // Define the columns you want to display for incidents
// const filteredIncidentColumns = computed(() => {
//   const allColumns = incidentsStore.getColumns;
//   return allColumns.filter(column => ['incidentNumber', 'status', 'priority', 'subject'].includes(column.value)); // Add column keys you want to display
// });

// watch(() => route.path, () => {
//   partnersStore.loadData();
//   incidentsStore.loadData();
// });
// onMounted(() => {
//   partnersStore.loadData();
//   incidentsStore.loadData();
// });

// // functions to redirect to their original component
// function redirectToReports(reportType) {
//     if (hasReadAccess('dashboard')) {
//     if (reportType === 'transactionReport') {
//         window.location.href = '/reports/transactionReport';
//     } else if (reportType === 'Customer') {
//         window.location.href = '/reports/customerReport';
//     }
// }
// }
// function redirectToTables(type,rowData) {
//     if (hasReadAccess('dashboard')) {
//     console.log('Data to store:', rowData);
//     sessionStorage.setItem('selectedRowData', JSON.stringify(rowData));

//     if(type === 'Incidents'){
//         window.location.href = '/incidents'
//     }else if(type === 'Partners'){
//         window.location.href = '/partners'
//     }
// }
// }
// function hasReadAccess(screenName) {
//   const userInfo = JSON.parse(sessionStorage.getItem('user_info'));
//   const screenAccess = userInfo.screens[screenName];
// //   return screenAccess === 'write';
// return screenAccess && /\bRead\b/.test(screenAccess);
// }
</script>
<style scoped>
.container{
    height: calc(100vh - 200px);
    overflow-y: scroll;
}

.sections{
    height: 40vh;
    width: 49%;
    margin: 10px 5px;
    border: 1px solid #c7c7c7;
    border-radius: 5px;
    overflow-y: auto; 
    padding: 0px;
}

.reportName {
    font-weight: 500;
    font-size: 18px;
    margin: 5px;
    text-align: center;
    color: var(--blue-secondary)
}

.heading {
    font-size: 14px;
    font-weight: bold;
    color: var(--blue-secondary)
}
.nodata-msg{
    font-size: 14px;
    font-weight: 500;
    text-align: center;
    margin: 40px 0px;
}
.iframe-container {
    position: relative;
    height: 150% !important;
    width: 100%;
}

.iframe-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: transparent;
    cursor: pointer;
}
.tablebody{
    cursor: pointer;
}
.menu-icon{
    /* height: 50%;    
    width: 50%; */
    margin: 12% 26%;
}
</style>