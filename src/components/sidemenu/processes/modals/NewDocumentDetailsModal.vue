<template>
    <div class="modal fade modal-doc-details d-flex align-items-center justify-content-center"
        :class="{ 'd-block': showDocumentModal, 'show': showDocumentModal }">
        <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div class="modal-content h-100">
                <div class="header row">
                    <p class="col-6 mod-title m-0">{{ title }}</p>
                    <div class="col-6 d-flex justify-content-end">
                        <a type="button" class="btn-close-icon" @click="closeModal">
                            <img src="@/assets/newIcons/close-icon.png"/>
                        </a>
                    </div>
                </div>
                <div class="tabs">
                    <div class="tab" v-for="(tab, index) in tabs" :key="index" :class="{ active: currentTab === index }"
                        @click="() => tabClickHandler(index)">{{ getDocTitleName() }}</div>
                </div>

                <!-- Transaction -->
                <div class="modal_body" v-if="selectedTab.title === 'Details'">
                    <div class="section">
                        <h3 class="section-title m-0 p-2">TRANSACTION</h3>
                        <div class="grid-2">
                            <div class=""><span class="label">Message ID:</span><span
                                    class="value ms-3">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Type:</span><span class="value"><span
                                        class="badge badge-blue">SFTP</span></span></div>
                            <div class=""><span class="label">Status:</span><span class="value"><span
                                        class="badge badge-green">Completed</span></span></div>
                            <div class=""><span class="label">Action:</span><span class="value">Import</span></div>
                            <div class=""><span class="label">Error:</span><span class="value"><span
                                        class="badge badge-gray">None</span></span></div>
                        </div>
                    </div>

                    <!-- Parties & Identifiers -->
                    <div class="section">
                        <h3 class="section-title m-0 p-2">PARTIES & IDENTIFIERS</h3>
                        <div class="grid-2">
                            <div class=""><span class="label">Sender:</span><span class="value">MSG-102345</span></div>
                            <div class=""><span class="label">Partner GS:</span><span class="value">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Receiver:</span><span class="value">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Partner ISA:</span><span class="value">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Organisation GS:</span><span
                                    class="value">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Organisation ISA:</span><span
                                    class="value">MSG-102345</span>
                            </div>
                        </div>
                    </div>

                    <!-- Reference Numbers -->
                    <div class="section">
                        <h3 class="section-title m-0 p-2">REFERENCE NUMBERS</h3>
                        <div class="grid-2">
                            <div class=""><span class="label">Reference:</span><span class="value">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Control Number ISA:</span><span
                                    class="value">MSG-102345</span></div>
                            <div class=""><span class="label">Alt Reference:</span><span class="value">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Control Number GS:</span><span
                                    class="value">MSG-102345</span>
                            </div>
                            <div class=""><span class="label">Original Reference:</span><span
                                    class="value">MSG-102345</span></div>
                        </div>
                    </div>

                    <!-- File & Channel -->
                    <div class="section">
                        <h3 class="section-title m-0 p-2">FILE & CHANNEL</h3>
                        <div class="grid-2">
                            <div class=""><span class="label">File Name:</span><span
                                    class="value">FIL-2025-09-12-01.xml</span></div>
                            <div class=""><span class="label">Output File Name:</span><span
                                    class="value">FIL-2025-09-12-01.xml</span></div>
                        </div>
                    </div>
                </div>
                <div class="modal_body" v-else-if="selectedTab.title === 'Inbound Message'">
                    <pre>{{ selectedTab.content }}</pre>
                </div>
                <div class="modal_body" v-else>
                    <pre>{{ selectedTab.content }}</pre>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { defineProps, ref, computed, defineEmits } from 'vue'
import axios from 'axios'
// import { useRoute } from 'vue-router'
// import { SHOW_DOCUMENTS_PATH } from '@/routepaths.js';
// const route = ref(useRoute())
const props = defineProps({
    showDocumentModal: {
        type: Boolean,
        required: true
    },
    selectedItem: {
        type: Object,
        default: null
    }
})
const emit = defineEmits(['close'])
const showDocumentDetails = ref({ ...props.selectedItem })
const currentTab = ref(0);
// const keyNames = ref({
//     messageId: 'Message ID',
//     fileName: 'File Name',
//     senderId: 'Sender',
//     receiverId: 'Receiver',
//     msgType: 'Message Type',
//     reference: 'Reference',
//     alternateReference: 'Alternate Reference',
//     originalReference: 'Original Reference',
//     channelName1: 'Channel Name',
//     action: 'Action',
//     partner_GSId: 'Partner GSID',
//     partner_ISAID: 'Partner ISA ID',
//     org_GSID: 'Organisation GSID',
//     org_ISAID: 'Organisation ISA ID',
//     isa_CtrlNum: 'ISA Control Number',
//     gs_CtrlNum: 'GS Control Number',
//     transactionType: 'Transaction Type',
//     transStatus: 'Transaction Status',
//     ErrorType: 'Error Type',
//     ConnectorType: 'Connector Type',
//     OutputFileName: 'Output File Name',
//     transStartDateTime: 'Transaction Start Date',
//     transEndDateTime: 'Transaction End Date'
// });
const title = ref(`Message ID: ${showDocumentDetails.value.messageId}`);
let inputData = ref('')
let outputData = ref('')
const tabs = ref([
    { title: 'Details', content: props.selectedItem },
    { title: 'Input', content: inputData },
    { title: 'Output', content: outputData },
]);
 const getDocTitleName = computed(() => {
     let name = ''
     selectedTab.value.title === 'Details' ? name = 'Document Details' : ''
     selectedTab.value.title === 'Input' ? name = 'Input Message File' : ''
     selectedTab.value.title === 'Output' ? name = 'Output Message File' : ''
     return name
 })
const closeModal = () => {
    emit('close');
}

const setCurrentTab = (index) => {
    currentTab.value = index;
};

const selectedTab = computed(() => {
    return tabs.value[currentTab.value];
});

// const halfLength = Math.ceil(Object.keys(selectedTab.value.content).length / 2);

// const leftKeys = computed(() => {
//     return Object.keys(selectedTab.value.content)
//         .slice(0, halfLength)
//         .filter((key) => key !== 'id');
// });
// const rightKeys = computed(() => {
//     return Object.keys(selectedTab.value.content)
//         .slice(halfLength)
//         .filter((key) => key !== 'id');
// });
// const getSelectedContentValue = (key) => {
//     // Check if the key exists in keyNames, if not, return an empty string
//     return keyNames.value[key] ? selectedTab.value.content[key] : '';
// };

// axios call
const tabClickHandler = async (tabIndex) => {
    setCurrentTab(tabIndex); // Update the current tab when clicked

    if (tabs.value[tabIndex].title === 'Input') {
        // inputData.value = ` Input Message File \n Input Message File \n Input Message File \n Input Message File \n Input Message File`
        const headers = { 'Content-Type': 'text/plain' };
        const reqObj = {
            DocumentVisibility: {
                fileName: `${showDocumentDetails.value.fileName}`,
                // fileName:'Sample12.json',
                requestType: "input"
            }
        }
        try {
            if (inputData.value === '') {
                inputData.value = 'Loading....'
            }
            const response = await axios.post(process.env.VUE_APP_INPUT_OUTPUT_URI, JSON.stringify(reqObj), { headers });
            console.log('input res', response)
            if (response.data !== '') {
                inputData.value = response.data;
            } else {
                inputData.value = 'File Content not available'
                console.error('Failed to fetch input content');
            }
        } catch (error) {
            console.error('Error fetching input content:', error);
            error ? inputData.value = 'File Content not available' : ''
        }
    } else if (tabs.value[tabIndex].title === 'Output') {
        // outputData.value = `Output Message File \n Output Message File \n Output Message File \n Output Message File \n Output Message File \n` }
        // for extract the content directly from downloadable link
        const headers = { 'Content-Type': 'text/plain' };
        const reqObj = {
            DocumentVisibility: {
                fileName: `${showDocumentDetails.value.OutputFileName}`,
                // fileName:'204_carrier_Input.txt_Split_2_output',
                requestType: "output"
            }
        }
        try {
            if (outputData.value === '') {
                outputData.value = 'Loading....'
            }
            const response = await axios.post(process.env.VUE_APP_INPUT_OUTPUT_URI, JSON.stringify(reqObj), { headers });
            console.log('output res', response)
            if (response.data !== '') {
                outputData.value = response.data;
            } else {
                outputData.value = 'File Content not available'
            }
        } catch (error) {
            console.log('error', error)
            error ? outputData.value = 'File Content not available' : ''
        }
    }
};
// Download files
// const download = () => {
//     if (selectedTab.value.title === 'Input') {
//         // let encodedUri = '';
//         const encodedUri = 'data:text/xml;charset=utf-8,' + encodeURIComponent(inputData.value);
//         const link = document.createElement('a');
//         link.setAttribute('href', encodedUri);
//         link.setAttribute('download', `${showDocumentDetails.value.fileName}_${showDocumentDetails.value.messageId}.txt`);
//         document.body.appendChild(link);
//         link.click();
//     } else if (selectedTab.value.title === 'Output') {
//         const encodedUri = 'data:text/xml;charset=utf-8,' + encodeURIComponent(outputData.value);
//         const link = document.createElement('a');
//         link.setAttribute('href', encodedUri);
//         link.setAttribute('download', `${showDocumentDetails.value.OutputFileName}_${showDocumentDetails.value.messageId}.txt`);
//         document.body.appendChild(link);
//         link.click();
//     }
// };

// const screensAccess = ref(JSON.parse(sessionStorage.getItem('user_info')));
// const currentScreen = computed(() => {
//     const path = route.value.path;
//     if (path === SHOW_DOCUMENTS_PATH) return 'showDocuments';
//     return null;
// });
// const hasDownloadAccess = computed(() => {
//     const screen = currentScreen.value;
//     if (!screen) return false;
//     const screens = screensAccess.value.screens;
//     if (!screens) return false;
//     let access;
//     for (const key in screens) {
//         if (typeof screens[key] === 'object') {
//             for (const nestedKey in screens[key]) {
//                 if (nestedKey.toLowerCase() === screen.toLowerCase()) {
//                     access = screens[key][nestedKey];
//                     break;
//                 }
//             }
//         } else {
//             if (key.toLowerCase() === screen.toLowerCase()) {
//                 access = screens[key];
//                 break;
//             }
//         }
//     }
//     if (!access) return false;
//     if (typeof access === 'object') {
//         return Object.values(access).includes('Download');
//     } else {
//         return access.includes('Download');
//     }
// });
</script>
<style scoped>
@import "@/assets/styles/variables.css";

.modal.show .modal-dialog {
    height: 80%;
    width: 80%;
}

.modal {
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    overflow: auto;
}

.modal-content {
    overflow: auto;
}

.modal_body {
    height: 100%;
    overflow-y: auto;
}

/* Header */
.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 20px;
    border-bottom: 1px solid #e5e7eb;
    font-size: 15px;
    font-weight: 600;
}

.mod-title {
    margin-top: 5px;
    margin-left: 10px;
    font-size: 13px;
    font-weight: 500;

}

.close-btn {
    cursor: pointer;
    font-size: 20px;
    font-weight: 400;
    color: #666;
}

/* Tabs */
.tabs {
    display: flex;
    gap: 12px;
    padding: 12px 20px;
    border-bottom: 1px solid #e5e7eb;
    background: #fafafa;
}

.tab {
    padding: 6px 14px;
    border-radius: 16px;
    font-size: 13px;
    cursor: pointer;
    background: #f3f4f6;
    color: #374151;
}

.tab.active {
    background: #e0e7ff;
    color: #1d4ed8;
    font-weight: 600;
}

/* Section */
.section {
    padding: 18px 20px;
    border-bottom: 1px solid #f0f0f0;
}


.section h3 {
    background-color: #F8F8F8;
    font-size: 13px;
    font-weight: 600;
    text-transform: uppercase;
    color: #6b7280;
    margin-bottom: 8px !important;
}

/* Two-column rows */
.grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px 40px;
}

.row {
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #f9fafb;
    padding: 2px 0;
}

.label {
    color: #374151;
    font-weight: 500;
    font-size: 14px;
}

.value {
    color: #111827;
    font-weight: 600;
    font-size: 13px;
    margin-left: 8px;
}

/* Badges */
.badge {
    display: inline-block;
    padding: 2px 8px;
    font-size: 12px;
    border-radius: 12px;
    font-weight: 500;
    background-color: #F8F8F8;
    color: #666;
    padding: 6px 12px;
    margin-left: 8px;
}
.btn-close-icon{
    margin-right: 20px;
    margin-top: 5px;
}
</style>