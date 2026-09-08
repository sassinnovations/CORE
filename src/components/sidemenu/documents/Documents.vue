<template>
  <div class="card p-3">
    <div
      class="row align-items-center d-flex mb-2"
      style="border-bottom: 1px solid #dee2e6; padding-bottom: 8px"
    >
      <div class="col">
        {{ currentTabTitle }}
      </div>
      <div class="col-auto ms-auto">
        <img
          src="@/assets/newIcons/filter.png"
          alt="filter"
          style="width: 20px; height: 20px; cursor: pointer"
          @click="toggleFilter"
        />
      </div>
    </div>

    <!-- <div class="card-box my-4" v-if="$route.path !== SUBMIT_FILE_PATH"> -->
      <DataGrid
        :data="documents"
        :columns="documentColumns"
        :loading="dataLoading"
        :show-action-column="true"
        :default-action="viewAction"
        :item-label="'Document'"
        :empty-message="'No documents found. Press search to perform a search.'"
        @row-click="handleRowClick"
        @row-double-click="handleRowDoubleClick"
        @row-select="handleRowSelect"
        @sort="handleSort"
        @refresh="handleRefresh"
        @action="handleViewDocument"
        @context-action="handleContextAction"
        @context-menu-close="resetSubmenuState"
        @export="handleExport"
      >
        <!-- Custom cell templates -->
        <template #cell-messageId="{ value }">
          <span class="message-id">{{ value }}</span>
        </template>
        
        <template #cell-transStatus="{ value }">
          <span 
            class="status-badge"
            :class="getStatusClass(value)"
          >
            {{ value }}
          </span>
        </template>
        
        <template #cell-transactionType="{ value }">
          <span class="transaction-type">{{ value }}</span>
        </template>

        <!-- Custom actions -->
        <template #actions="{ item }">
          <button 
            @click.stop="handleViewDocument(item)"
            class="view-btn"
            title="View Document Details"
          >
            <font-awesome-icon icon="fa-regular fa-eye" />
          </button>
        </template>

        <!-- Custom context menu -->
        <template #context-menu="{ item, close }">
          <li>
            <a class="dropdown-item" @click="handleContextAction('reprocess', item); close()">
              Re Process
            </a>
          </li>
          <li class="dropdown-submenu" @click.stop @contextmenu="handleContextMenuOpen">
            <a
              class="dropdown-item dropdown-toggle"
              href="#"
              @click.prevent="toggleExportSubmenu"
            >
              Export To
            </a>
            <ul 
              class="dropdown-menu" 
              :class="{ show: submenuOpen }"
              :style="getSubmenuStyle()"
            >
              <li>
                <a class="dropdown-item" @click="handleExport('excel', item); resetSubmenuState(); close()">
                  Excel
                </a>
              </li>
              <li>
                <a class="dropdown-item" @click="handleExport('json', item); resetSubmenuState(); close()">
                  JSON
                </a>
              </li>
              <li>
                <a class="dropdown-item" @click="handleExport('xml', item); resetSubmenuState(); close()">
                  XML
                </a>
              </li>
            </ul>
          </li>
        </template>
      </DataGrid>

  <!-- Submit File Page Design -->
  <div v-if="$route.path === SUBMIT_FILE_PATH" class="card submitfilecard p-4 w-50">
    <h5 class="mb-3">Submit File</h5>
    <div class="mb-3">
      <label>User ID</label>
      <input type="text" class="form-control" v-model="submitUserId" />
      <span v-if="userIdError" class="text-danger">{{ userIdError }}</span>
    </div>
    <div class="mb-3">
      <label>Select File</label>
      <input type="file" class="form-control" @change="handleFileUpload" />
    </div>
    <button class="submitfileBtn" @click="submitFile">Submit</button>
  </div>

  <!-- Document Details Modal -->
  <DocumentDetailsModal 
    v-if="showDocumentModal" 
    :selectedItem="selectedDocument"
    :showDocumentModal="showDocumentModal" 
    @close="closeDocumentModal"
  />

  <!-- Overlay -->
  <div v-if="showFilter" class="overlay" @click="toggleFilter"></div>

  <!-- Right-side Popup -->
  <div class="offcanvas offcanvas-end show" tabindex="-1" v-if="showFilter">
    <div class="offcanvas-header">
      <h5 class="offcanvas-title">Advanced Lookup</h5>
      <button type="button" class="btn-close" @click="toggleFilter"></button>
    </div>
    <div class="offcanvas-body p-0 pt-2">
      <div class="" v-for="(field, index) in advancedSearchFields" :key="index">
        <div v-if="field.type === 'section'" class="section-title">
          {{ field.label }}
        </div>
        <AdvancedSearch
          v-else
          :options="field.options"
          :label="field.label"
          :fieldIndex="index"
          :reset="resetFields"
          @updateSearchTerm="handleSearchTextUpdate"
          :type="field.type"
          @updatesearchTextDate="updateTxnSTD"
          @patternError="handlePatternError"
        />
      </div>
    </div>
    <!-- Fixed footer -->
    <div
      class="row align-items-center justify-content-end px-4 py-2 popup-footer"
    >
      <button
        class="btn btn-secondary clear-btn clear-btn-w me-2"
        type="submit"
        @click="resetSearch"
        title="reset"
      >
        Clear All
      </button>
      <button
        class="btn btn-secondary search-btn"
        type="submit"
        @click="onSearch"
        :disabled="isSearchButtonDisabled"
      >
        Search
      </button>
    </div>
  </div>
</div>

</template>
<script setup>
import DataGrid from '@/components/common/DataGrid.vue'
// import SearchDropdown from '@/components/sidemenu/processes/searchDropdowns/SearchDropdown.vue'
import AdvancedSearch from '@/components/sidemenu/processes/searchDropdowns/AdvancedSearch.vue'
import DocumentDetailsModal from '@/components/sidemenu/processes/modals/NewDocumentDetailsModal.vue'
import {provide,ref,watchEffect,computed,defineProps,onMounted,watch,nextTick} from 'vue'
import {useRoute,useRouter,onBeforeRouteLeave} from 'vue-router'
import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore';
import { useReceiveProcessStore } from '@/store/processes/ReceiveProcessStore';
import { useSplitProcessStore } from '@/store/processes/SplitProcessStore';
import { useRouteProcessStore } from '@/store/processes/RouteProcessStore';
import { useSendProcessStore } from '@/store/processes/SendProcessStore';
import { usePartnersStore } from '@/store/partners/PartnersStore';
import { useIncidentsStore } from '@/store/incidents/IncidentsStore'
import { useUsersStore } from '@/store/users/UsersStore';
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
  SHOW_DOCUMENTS_PATH,PARTNERS_PATH,REGISTER_USER_PATH,INCIDENTS_PATH,SUBMIT_FILE_PATH,
  partnerProcessTabs, reportTabs, documentTabs} from '@/routepaths.js';
  import axios from 'axios'
  // import { toast } from 'vue3-toastify';
  import 'vue3-toastify/dist/index.css';
defineProps({
  processName: {
    type:String
  },
  documentsList: {
    type:String
  }, // Declare the processName prop with the appropriate type
  usersList: {
    type:String
  } 
})
const route = useRoute()
const store = ref();
const submitUserId = ref('')
const selectedFile = ref(null)
const userIdError = ref('')
const router = useRouter()
const baseUrl = 'https://archentsstoragedev.blob.core.windows.net/mirth-input/partner-input/'

// DataGrid related state
const showDocumentModal = ref(false)
const selectedDocument = ref(null)
const submenuOpen = ref(false)

// Filter related state
const showFilter = ref(false)
const patternError = ref(false)
const toggleFilter = () => {
  showFilter.value = !showFilter.value;
};

const currentTabTitle = computed(() => {
  const allTabs = [...partnerProcessTabs, ...reportTabs, ...documentTabs];
  const match = allTabs.find((tab) => tab.route === route.path);
  return match ? match.title : route.name;
});

// Document columns configuration - fetch from store
const documentColumns = computed(() => {
  const storeColumns = store.value?.getColumns || []
  
  // Transform store columns to DataGrid format
  return storeColumns.map(column => {
    // Determine text handling strategy based on column type
    let textHandling = 'truncate' // default
    
    // Special handling for specific column types
    if (column.value === 'messageId' || column.value === 'fileName') {
      textHandling = 'truncate' // Keep truncation for IDs and filenames
    } else if (column.value === 'transStartDateTime' || column.value === 'transEndDateTime') {
      textHandling = 'truncate' // Keep truncation for dates
    } else if (column.value === 'reference' || column.value === 'alternateReference' || column.value === 'originalReference') {
      textHandling = 'truncate' // Keep truncation for references
    }
    
    return {
      key: column.value,
      title: column.title,
      sortable: true,
      width: column.width || 'auto',
      textHandling: textHandling
    }
  })
})

// Default action configuration
const viewAction = {
  type: 'view',
  icon: 'fa-regular fa-eye',
  tooltip: 'View Document Details'
}

// Computed properties for DataGrid
const documents = computed(() => {
  return store.value?.getData || []
})

const dataLoading = computed(() => {
  return store.value?.getDataLoad || false
})

const handleFileUpload = (event) => {
  selectedFile.value = event.target.files[0]
}
const usersStore = useUsersStore()
const orgUserIds = ref([]) // stores the userIds to be used for suggestions

onMounted(async () => {
  if (route.path === SUBMIT_FILE_PATH) {
    await usersStore.loadData()

    const orgId = JSON.parse(localStorage.getItem('user_info') || '{}').organizationId

    // Filter and extract userIds based on orgId
    orgUserIds.value = usersStore.data
      .filter(user => user.organizationId === orgId)
      .map(user => user.userId)
  }
  console.log(orgUserIds.value,'uuuuuuuuuuuuuuuu')
})
// Watch user input and validate

watch(submitUserId, (newVal) => {
  if (newVal.trim() === '') {
    userIdError.value = ''
  } else if (!orgUserIds.value.includes(newVal)) {
    userIdError.value = 'Please enter a valid user ID/userName'
  } else {
    userIdError.value = ''
  }
})
const submitFile = async () => {
  if (!submitUserId.value || !selectedFile.value) {
    alert('Please enter user ID and select a file.')
    return
  }
  if (userIdError.value) {
    // alert(userIdError.value)
    return
  }
  try {
    // Fetch token from backend
    const res = await axios.get(process.env.VUE_APP_RETRIEVE_MICROSOFT_BLOB_TOKEN)
    const token = res.data.token

    const file = selectedFile.value
    // Prefix file name with user id when available; otherwise just use original name
    const fileName = submitUserId.value
      ? `${submitUserId.value}-${file.name}`
      : file.name
    const match = fileName.match(/_(\d+)\.txt$/)
    const recordNum = match ? match[1] : null
    const uploadUrl = `${baseUrl}${fileName}`
    console.log(recordNum,'rrrrrrrrrrrrrrrrrrrrrrrr')

    const uploadRes = await axios.put(uploadUrl, file, {
      headers: {
        Authorization: `${token}`,
        'x-ms-version': '2023-01-03',
        'x-ms-blob-type': 'BlockBlob'
      }
    })

    if (uploadRes.status === 201) {
      console.log(recordNum,'uuuuuuuuuuuuuuuuuu')
      const showdocstore = useShowDocumentsStore();
      showdocstore.setFilterRecordNum(recordNum)
      alert('File uploaded successfully.')
      router.push(SHOW_DOCUMENTS_PATH)
    } else {
      throw new Error('Upload failed with status ' + uploadRes.status)
    }

  } catch (error) {
    console.error('Upload error:', error)
    alert('File upload failed. Please try again.')
  }
}

onBeforeRouteLeave(() => {
  if (route.path === SHOW_DOCUMENTS_PATH) {
    const store = useShowDocumentsStore();
    store.clearFilterRecordNum(); // ✅ only clear on document page
  }
});
watchEffect(() => {
  route.path === SHOW_DOCUMENTS_PATH ?  store.value =  useShowDocumentsStore() : null;
  route.path === RECEIVE_PROCESS_PATH ?  store.value =  useReceiveProcessStore() : null;
  route.path === SPLIT_PROCESS_PATH ? store.value = useSplitProcessStore() : null;
  route.path === ROUTE_PROCESS_PATH ? store.value = useRouteProcessStore() : null;
  route.path === SEND_PROCESS_PATH ? store.value = useSendProcessStore() : null;
  route.path === PARTNERS_PATH ? store.value = usePartnersStore() : null;
  route.path == INCIDENTS_PATH ? store.value = useIncidentsStore() : null;
  route.path == REGISTER_USER_PATH ? store.value = useUsersStore() : null;

})
// const isSearchButtonDisabled = computed(() => {
//   return searchFields.value.every(field => field.searchText === '') && 
//          advancedSearchFields.value.every(field => field.searchText === '') || patternError.value;
// });
// const advancedSearch = ref(false)
const resetFields = ref(false)
const searchActive = ref(false)
// Search Terms - Receive,Send,Route,Split
const searchTerm_partnerName = ref('')
const searchTerm_sender = ref('')
const searchTerm_receiver = ref('')
const searchTerm_filePattern = ref('')
const searchTerm_messageType = ref('')
const searchTerm_protocolType = ref('')
const searchTerm_transactionType = ref('')
const searchTerm_splitRequired = ref('')
const searchTerm_preSplit = ref('')
const searchTerm_postSplit = ref('')
const searchTerm_url = ref('')
const searchTerm_port = ref('')
const searchTerm_userName = ref('')
const searchTerm_password = ref('')
// const searchTerm_postReceiveChannel = ref('')
// const searchTerm_directory = ref('')
const searchTerm_inboundDirectory = ref('')
const searchTerm_outboundDirectory = ref('')
const searchTerm_protocolStatus = ref('')
// Search Terms - send 
const searchTerm_sendChannelName = ref('')
const searchTerm_80bitrequired = ref('')
const searchTerm_batchOutputFilesRequired = ref('')
const searchTerm_preSend = ref('')
const searchTerm_postSend = ref('')
const searchTerm_outputFilePattern = ref('')
// Search Term - Route
const searchTerm_mapName = ref('')
const searchTerm_preRoute = ref('')
const searchTerm_postRoute = ref('')
// Search Terms - Document Search
const searchTerm_fileName = ref('')
const searchTerm_reference = ref('')
const searchTerm_altReference = ref('')
const searchTerm_orignalReference = ref('')
const searchTerm_partner_gsId = ref('')
const searchTerm_org_gsId = ref('')
const searchTerm_partner_isaId = ref('')
const searchTerm_org_isaId = ref('')
const searchTerm_icn = ref('')
const searchTerm_gcn = ref('')
const searchTerm_txnSDT = ref('')
const searchTerm_txnEDT = ref('')
const searchTerm_txnStatus = ref('')
const searchTerm_channelName = ref('')
const searchTerm_connectorType = ref('')
const searchTerm_outputFileName = ref('')
const searchTerm_errType = ref('')
const searchTerm_action = ref('')
// const searchTerm_errMsg = ref('')
const searchTerm_messageID = ref('')

//search Terms - Partners
const searchTerm_address = ref('')
const searchTerm_email = ref('')
const searchTerm_phoneNumber = ref('')
const searchTerm_selectedCountryCode = ref('')


const date = new Date();
date.setDate(date.getDate() - 7); 
date.setHours(0, 0, 0, 0); 
// const formattedDate = date.toISOString().slice(0, 10); 
// const formattedTime = '00:00'; 
// const searchTerm_txnSDT_Reset = ref(`${formattedDate}T${formattedTime}`);
// console.log('std',searchTerm_txnSDT.value.split('T').join(' '))
// const updateTxnSTD = (value)=>{
//     searchTerm_txnSDT.value = value
// }
const searchFields = ref([])
const advancedSearchFields = ref([])

const getUniqueValues = (field) => {
  const uniqueValues = new Set();
  store.value.getData.forEach(item => {
      if (item[field] !== null) {
        uniqueValues.add(item[field]);
      }
    });
    return Array.from(uniqueValues);
};
// Receive Process Search Dropdown Options
const partnerNameOptions = computed(() => getUniqueValues('PartnerName'));
const senderOptions = computed(() => getUniqueValues('sender'));
const receiverOptions = computed(() => getUniqueValues('receiver'));
const senderIdOptions = computed(() => getUniqueValues('senderId'));
const receiverIdOptions = computed(() => getUniqueValues('receiverId'));
const protocolTypeOptions = computed(() => getUniqueValues('protocolType'));
const protocolStatusOptions = computed(() => getUniqueValues('protocolStatus'));
const filePatternOptions = computed(() => getUniqueValues('filePattern'));
const messageTypeOptions = computed(() => getUniqueValues('messageType'));
const transactionTypeOptions = computed(() => getUniqueValues('transactionType'));
const urlOptions = computed(() => getUniqueValues('url'));
const portOptions = computed(() => getUniqueValues('port'));
const userNameOptions = computed(() => getUniqueValues('userName'));
const inboundDirectoryOptions = computed(() => getUniqueValues('inboundDirectory'));
const outboundDirectoryOptions = computed(() => getUniqueValues('outboundDirectory'));
// const postReceiveChannelOptions = computed(() => getUniqueValues('postReceiveChannel'));
// Send Process Search dropdown options
const sendChannelNameOptions = computed(() => getUniqueValues('protocolChannel'));
const EightyBitRequiredOptions = computed(() => getUniqueValues('EightyBitRequired'));
const batchOutputFlagOptions = computed(() => getUniqueValues('batchOutputFlag'));
const preSendOptions = computed(() => getUniqueValues('preSend'));
const postSendOptions = computed(() => getUniqueValues('postSend'));
const outputFilePatternOptions = computed(() => getUniqueValues('filePattern'));
// Split Process Search dropdown options
const splitRequiredOptions = computed(() => getUniqueValues('splitRequired'));
const preSplitOptions = computed(() => getUniqueValues('preSplit'));
const postSplitOptions = computed(() => getUniqueValues('postSplit'));
// Route Process Search dropdown options
const mapNameOptions = computed(() => getUniqueValues('mapName'));
const preRouteOptions = computed(() => getUniqueValues('preRoute'));
const postRouteOptions = computed(() => getUniqueValues('postRoute'));
// Document Search dropdown options
const messageIdOptions = computed(() => getUniqueValues('messageId'));
const fileNameOptions = computed(() => getUniqueValues('fileName'));
const referenceOptions = computed(() => getUniqueValues('reference'));
const alternateReferenceOptions = computed(() => getUniqueValues('alternateReference'));
const originalReferenceOptions = computed(() => getUniqueValues('originalReference'));
const partner_GSIdOptions = computed(() => getUniqueValues('partner_GSId'));//show documents, partners
const org_GSIDOptions = computed(() => getUniqueValues('org_GSID'));
const partner_ISAIDOptions = computed(() => getUniqueValues('partner_ISAID'));
// const org_ISAIDOptions = computed(() => getUniqueValues('org_ISAID'));
// const isa_CtrlNumOptions = computed(() => getUniqueValues('isa_CtrlNum'));
// const gs_CtrlNumOptions = computed(() => getUniqueValues('gs_CtrlNum'));
const transStatusOptions = computed(() => getUniqueValues('transStatus'));
const ErrorTypeOptions = computed(() => getUniqueValues('ErrorType'));
// const channelName1Options = computed(() => getUniqueValues('channelName1'));
const ConnectorTypeOptions = computed(() => getUniqueValues('ConnectorType'));
// const OutputFileNameOptions = computed(() => getUniqueValues('OutputFileName'));
const actionOptions = computed(() => getUniqueValues('action'));

// Partner Dropdown Options
const emailOptions = computed(() => getUniqueValues('email'));
const phoneNumberOptions = computed(() => getUniqueValues('phoneNumber'));
const addressOptions = computed(() => getUniqueValues('address'));

const searchFieldsConfig = [
  {
    path: [RECEIVE_PROCESS_PATH],
    fields:
    {
        basicFields: [
            {label: 'Partner',options: partnerNameOptions, searchText: '',},
            {label: 'Protocol Type',options: protocolTypeOptions,searchText: '',},
            {label: 'Protocol Status',options: protocolStatusOptions,searchText: '',},
        ],
        advFields:[
            {label: 'File Pattern',options: filePatternOptions,searchText: '',},
            {label: 'URL',options: urlOptions,searchText: '',},
            {label: 'Port',options: portOptions,searchText: '',},
            {label: 'User Name',options: userNameOptions,searchText: '',},
            {label: 'Inbound Directory',options: inboundDirectoryOptions,searchText: '',},
            {label: 'Outbound Directory',options: outboundDirectoryOptions,searchText: '',},
            // {label: 'Post Receive Channel',options: postReceiveChannelOptions,searchText: '',},
        ]
    }
  },
  {
    path: [SEND_PROCESS_PATH],
    fields:
    {
        basicFields: [
            {label: 'Sender',options: senderOptions, searchText: '',},
            {label: 'Receiver', options: receiverOptions,searchText: '',},
            {label: 'Message Type',options: messageTypeOptions,searchText: '',},
        ],
        advFields:[
            {label: 'Send Channel Name',options: sendChannelNameOptions,searchText: '',},
            {label: '80Bit Required',options: EightyBitRequiredOptions,searchText: '',},
            {label: 'Transaction Type',options: transactionTypeOptions,searchText: '',},
            {label: 'Batch OutputFiles Required',options: batchOutputFlagOptions,searchText: '',},  
            {label: 'Pre Send Process',options: preSendOptions,searchText: '',},  
            {label: 'Post Send Process',options: postSendOptions,searchText: '',},  
            {label: 'Output File Pattern',options: outputFilePatternOptions,searchText: '',},  
        ]
    }
  },
  {
    path: [SPLIT_PROCESS_PATH],
    fields:
    {
        basicFields: [
            {label: 'Sender',options: senderOptions, searchText: '',},
            {label: 'Receiver', options: receiverOptions,searchText: '',},
          ],
        advFields:[
            {label: 'Message Type',options: messageTypeOptions,searchText: '',},
            {label: 'Split Required',options: splitRequiredOptions,searchText: '',},
            {label: 'Transaction Type',options: transactionTypeOptions,searchText: '',}, 
            {label: 'Pre Split Process',options: preSplitOptions,searchText: '',}, 
            {label: 'Post Split Process',options: postSplitOptions,searchText: '',}, 
        ]
    }
  },
  {
    path: [ROUTE_PROCESS_PATH],
    fields:
    {
        basicFields: [
            {label: 'Sender',options: senderOptions, searchText: '',},
            {label: 'Receiver', options:receiverOptions,searchText: '',},
          ],
        advFields:[
            {label: 'Message Type',options: messageTypeOptions,searchText: '',},
            {label: 'Transaction Type',options: transactionTypeOptions,searchText: '',}, 
            {label: 'Map Name',options: mapNameOptions,searchText: '',}, 
            {label: 'Pre Route Process',options: preRouteOptions,searchText: '',}, 
            {label: 'Post Route Process',options: postRouteOptions,searchText: '',}, 
        ]
    }
  },
  {
    path: [SHOW_DOCUMENTS_PATH],
    fields:
    {
        basicFields: [
            { label: 'Message ID', options: messageIdOptions, searchText: '' },
            { label: 'File Name', options: fileNameOptions, searchText: '' },
            { label: 'Transaction Type', options: transactionTypeOptions, searchText: '' },
            { label: 'Transaction Status', options: transStatusOptions, searchText: '' },
        ],
        advFields:[
            {label: 'Message ID', options: messageIdOptions, searchText: '', type: 'select'},
            {label: 'Transaction Type', options: transactionTypeOptions, searchText: '', type: 'chip'},
            {label: 'Transaction Status', options: transStatusOptions, searchText: '', type: 'dropdown'},
            {label: 'Error Type', options: ErrorTypeOptions, searchText: '', type: 'dropdown'},
            {label: 'Action', options: actionOptions, searchText: '', type: 'dropdown'},
            {label: 'Sender', options: senderIdOptions, searchText: '', type: 'dropdown'},
            {label: 'Receiver', options: receiverIdOptions, searchText: '', type: 'dropdown'},
            {label: 'Partner GS ID', options: partner_GSIdOptions, searchText: '', type: 'dropdown'},
            {label: 'Org GS ID', options: org_GSIDOptions, searchText: '', type: 'dropdown'},
            {label: 'Partner ISA ID', options: partner_ISAIDOptions, searchText: '', type: 'dropdown'},
            {label: 'Reference', options: referenceOptions, searchText: '', type: 'dropdown'},
            {label: 'Alt Reference', options: alternateReferenceOptions, searchText: '', type: 'dropdown'},
            {label: 'Original Reference', options: originalReferenceOptions, searchText: '', type: 'dropdown'},
            {label: 'ISA Control Number', options: [], searchText: '', type: 'text'},
            {label: 'GS Control Number', options: [], searchText: '', type: 'text'},
            {label: 'Channel Name', options: [], searchText: '', type: 'text'},
            {label: 'Connector Type', options: ConnectorTypeOptions, searchText: '', type: 'dropdown'},
            {label: 'Transaction Start Date&Time', options: [], searchText: '', type: 'datetime-local'},
            {label: 'Transaction End Date&Time', options: [], searchText: '', type: 'datetime-local'},
        ]
    }
  },
  {
    path: [PARTNERS_PATH],
    fields:
    {
        basicFields: [
            {label: 'Partner',options: partnerNameOptions, searchText: '',}
        ],
        advFields:[
            {label: 'GS ID',options: partner_GSIdOptions,searchText: '',},
            {label: 'Address',options: addressOptions,searchText: '',},
            {label: 'Phone Number',options: phoneNumberOptions,searchText: '',},
            {label: 'Email',options: emailOptions,searchText: '',}
        ]
    }
  },
  // Add more routes and their configurations as needed
];

const getSearchFields = () => {
      const config = searchFieldsConfig.find((config) => config.path.includes(route.path));
      return config ? config.fields : null;
};
watchEffect(() => {
    const fields = getSearchFields();
      if (fields) {
        searchFields.value = [...fields.basicFields];
        advancedSearchFields.value = [...fields.advFields];
      } else {
        searchFields.value = [];
        advancedSearchFields.value = [];
      }
});
// const toggelSearch = ()=>{
//     advancedSearch.value = !advancedSearch.value
// }
const resetSearch = ()=>{
        resetFields.value = true;
        searchFields.value.map(field => {
        field.searchText = '';
        });    
        // commented to remove the default startdate as a week back date
        // advancedSearchFields.value.map(field => {
        // // field.searchText = '';
        //     field.label === 'Transaction Start Date&Time' ? field.searchText = searchTerm_txnSDT_Reset.value : field.searchText = ''
        // });  
        const allSearchFieldsEmpty = searchFields.value.every(field => field.searchText === '') &&
                                     advancedSearchFields.value.every(field => field.searchText === '');
        if (allSearchFieldsEmpty) {
          return; // exit the function if all search fields are empty
        }
    if(searchActive.value){  
        onSearch()
        // route.path !== SHOW_DOCUMENTS_PATH ? onSearch() : onDocSearch()
        // searchActive.value = false
    }
   } 

// const handleSearchTextUpdate = ({type, index, value })=>{
//   // if (typeof value === 'object' && 'searchText' in value && 'selectedCountryCode' in value) {
//   //   console.log('Search Text:', value.searchText);
//   //   console.log('Selected Country Code:', value.selectedCountryCode);
//   // }
//     type === 'basic' ? searchFields.value[index].searchText = value : ''
//     type === 'advance' ? advancedSearchFields.value[index].searchText = value : ''
//     resetFields.value = false;
// }
const searchFieldMap = {
    // Receive,Send
  'Partner Name': searchTerm_partnerName,
  'Sender': searchTerm_sender,
  'Receiver': searchTerm_receiver,
  'Protocol Type': searchTerm_protocolType,
  'Protocol Status': searchTerm_protocolStatus,
  'File Pattern': searchTerm_filePattern,
  'Message Type': searchTerm_messageType, 
  'Transaction Type': searchTerm_transactionType, //Receive,Send, Doc search,Split
  // 'Post Receive Channel': searchTerm_postReceiveChannel, //Receive,Send, Doc search,Split
  // Send
  'Send Channel Name':searchTerm_sendChannelName,
  '80Bit Required':searchTerm_80bitrequired,
  'Batch OutputFiles Required':searchTerm_batchOutputFilesRequired,
  'Pre Send Process':searchTerm_preSend,
  'Post Send Process':searchTerm_postSend,
  'Output File Pattern':searchTerm_outputFilePattern,
  'Split Required': searchTerm_splitRequired, // Split
  'Pre Split Process': searchTerm_preSplit, // Split
  'Post Split Process': searchTerm_postSplit, // Split
  'URL': searchTerm_url,
  'Port': searchTerm_port,
  'User Name': searchTerm_userName,
  'Password': searchTerm_password,
  // 'Directory': searchTerm_directory,
  'Inbound Directory': searchTerm_inboundDirectory,
  'Outbound Directory': searchTerm_outboundDirectory,
  // Route
  'Map Name':searchTerm_mapName,
  'Pre Route Process':searchTerm_preRoute,
  'Post Route Process':searchTerm_postRoute,
    // Document Search
  'File Name': searchTerm_fileName,
  'Message ID': searchTerm_messageID,
  'Transaction Status': searchTerm_txnStatus,
  'Reference': searchTerm_reference,
  'Alt Reference': searchTerm_altReference,
  'Original Reference': searchTerm_orignalReference,
  'Partner GS ID': searchTerm_partner_gsId,
  'Organisation GS ID': searchTerm_org_gsId,
  'Partner ISA ID': searchTerm_partner_isaId,
  'Organisation ISA ID': searchTerm_org_isaId,
  'ISA Control Number': searchTerm_icn,
  'GS Control Number': searchTerm_gcn,
  'Transaction Start Date&Time': searchTerm_txnSDT,
  'Transaction End Date&Time': searchTerm_txnEDT,
  'Channel Name': searchTerm_channelName,
  'Connector Type': searchTerm_connectorType,
  'Output Filename': searchTerm_outputFileName,
  'ErrorType': searchTerm_errType,
  'Action':searchTerm_action,
  'GS ID': searchTerm_partner_gsId,
  'Address':searchTerm_address,
  'Phone Number':searchTerm_phoneNumber,
  'Country Code': searchTerm_selectedCountryCode,
  'Email':searchTerm_email
};
const getSearchRequest = () => {
  if (route.path === SHOW_DOCUMENTS_PATH) {
    return {
        messageId:searchTerm_messageID.value,
        fileName: searchTerm_fileName.value,
        transactionType:searchTerm_transactionType.value,
        reference: searchTerm_reference.value,
        alternateReference: searchTerm_altReference.value,
        originalReference: searchTerm_orignalReference.value,
        partner_GSId: searchTerm_partner_gsId.value,
        org_GSID: searchTerm_org_gsId.value,
        partner_ISAID: searchTerm_partner_isaId.value,
        org_ISAID:searchTerm_org_isaId.value,
        isa_CtrlNum: searchTerm_icn.value,
        gs_CtrlNum:searchTerm_gcn.value,
        transStatus: searchTerm_txnStatus.value,
        ErrorType:searchTerm_errType.value,
        channelName: searchTerm_channelName.value,
        ConnectorType: searchTerm_connectorType.value,
        OutputFileName: searchTerm_outputFileName.value,
        transStartDateTime: searchTerm_txnSDT.value,
        transEndDateTime: searchTerm_txnEDT.value,
        Sender: searchTerm_sender.value,
        Receiver: searchTerm_receiver.value,
        action: searchTerm_action.value
    };
  } else if (
    route.path === RECEIVE_PROCESS_PATH
  ) {
    return {
        PartnerName: searchTerm_partnerName.value,
        filePattern:searchTerm_filePattern.value,
        ProtocolType:searchTerm_protocolType.value,
        URL:searchTerm_url.value,
        port:searchTerm_port.value,
        userName:searchTerm_userName.value,
        password:searchTerm_password.value,
        inboundDirectory:searchTerm_inboundDirectory.value,
        outboundDirectory:searchTerm_outboundDirectory.value,
        ProtocolStatus:searchTerm_protocolStatus.value,
        // PostReceiveChannel:searchTerm_postReceiveChannel.value
    };
  } else if (
    route.path === SPLIT_PROCESS_PATH
  ) {
    return {
        Sender: searchTerm_sender.value,
        Receiver: searchTerm_receiver.value,
        MessageType:searchTerm_messageType.value,
        TransactionType:searchTerm_transactionType.value,
        SplitRequired:searchTerm_splitRequired.value,
        "preSplit process": searchTerm_preSplit.value,
        "postSplit process": searchTerm_postSplit.value,
    };
  } else if (
    route.path === ROUTE_PROCESS_PATH
  ) {
    return {
        Sender: searchTerm_sender.value,
        Receiver: searchTerm_receiver.value,
        MessageType:searchTerm_messageType.value,
        TransactionType:searchTerm_transactionType.value,
        MapName:searchTerm_mapName.value, 
        "preRoute process": searchTerm_preRoute.value,
        "postRoute process": searchTerm_postRoute.value,
    };
  } else if (
    route.path === SEND_PROCESS_PATH
  ) {
    return {
        Sender: searchTerm_sender.value,
        Receiver: searchTerm_receiver.value,
        MessageType:searchTerm_messageType.value,
        TransactionType:searchTerm_transactionType.value,
        SendChannelName:searchTerm_sendChannelName.value,
        "80BitRequired":searchTerm_80bitrequired.value,
        BatchOutputFilesRequired:searchTerm_batchOutputFilesRequired.value,
        "preSend process": searchTerm_preSend.value,
        "postSend process": searchTerm_postSend.value,
        outputFileNamePattern:searchTerm_outputFilePattern.value
    };
  } else if (
    route.path === PARTNERS_PATH
  ) {
    return {
        PartnerName: searchTerm_partnerName.value,
        partner_GSId:searchTerm_partner_gsId.value,
        address:searchTerm_address.value,
        phoneNumber:searchTerm_phoneNumber.value,
        email:searchTerm_email.value,
    };
  } 
};
// const patternError = ref(false);
// console.log(patternError,'error')
// const handlePatternError=(error)=> {
//   patternError.value = error
// // console.log(patternError.value,'pppppppppppp')
// }
const onSearch =async  ()=>{
   if (route.path === SHOW_DOCUMENTS_PATH) {
    const store = useShowDocumentsStore();
    store.clearFilterRecordNum(); // ✅ only clear on document page
  }
    searchFields.value.forEach((item) => {
        if (item.label in searchFieldMap) {
        searchFieldMap[item.label].value = item.searchText;
        }
    });
    advancedSearchFields.value.forEach((item) => {
        if (item.label in searchFieldMap) {
        // searchFieldMap[item.label].value = item.searchText;
        // // item.label === 'Transaction Start Date&Time' ?  searchFieldMap[item.label].value = item.searchText.split('T').join(' '): searchFieldMap[item.label].value = item.searchText;
        // }
      if (item.label === 'Phone Number') {
        searchFieldMap[item.label].value = item.searchText?.selectedCountryCode && item.searchText?.searchText ? `${item.searchText.selectedCountryCode} ${item.searchText.searchText}` : '';
      } else {
      searchFieldMap[item.label].value = item.searchText;
    }}
    })
  
    const searchRequest = getSearchRequest();
    const data = await store.value.loadData(); // Await the data
    //  store.value.loadData(); // Load fresh data from the store
    if(data){
    const filteredData = data.filter(record => {
        // Check if the record matches all the filters in combinedFilter
        return Object.entries(searchRequest).every(([key, value]) => {
            // Skip filters with empty values
            if (!value) return true;
    // Check if the record's property matches the filter
            return record[key] === value;
        });
    });
    
    console.log('searchfilter data',filteredData)


    if (route.path === SHOW_DOCUMENTS_PATH) {
         store.value.filterData(searchRequest);
    } else if (route.path === RECEIVE_PROCESS_PATH) {
       store.value.filterData(searchRequest)   
    }  else if (route.path === SEND_PROCESS_PATH ) {
       store.value.filterData(searchRequest)   
    }  else if (route.path === SPLIT_PROCESS_PATH ) {
       store.value.filterData(searchRequest)   
    }  else if (route.path === ROUTE_PROCESS_PATH ) {
       store.value.filterData(searchRequest)   
    }  else if (route.path === PARTNERS_PATH ) {
      store.value.data=filteredData;
      //  store.value.filterData(searchRequest)   
    } 
    searchActive.value = true
  }
} 
provide('searchTermDropdown',{searchActive,onSearch,resetSearch})

// Watch for changes in search fields to reload initial data if search text is cleared
watchEffect(() => {
  if (route.path === SUBMIT_FILE_PATH || !store.value || typeof store.value.loadData !== 'function' ||store.value.filterRecordNum) {
    return; // skip loading for submit page or if store is undefined
  }
  const isAnySearchTextPresent = searchFields.value.some(field => field.searchText !== '');
  const isAnyAdvancedSearchTextPresent = advancedSearchFields.value.some(field => field.searchText !== '');

  if (!isAnySearchTextPresent && !isAnyAdvancedSearchTextPresent) {
    store.value.loadData();
  }
});

// DataGrid event handlers
const handleRowClick = (item) => {
  console.log('Row clicked:', item)
}

const handleRowDoubleClick = (item) => {
  handleViewDocument(item)
}

const handleRowSelect = (selectedItems) => {
  console.log('Selected items:', selectedItems)
}

const handleSort = ({ column, order }) => {
  console.log('Sort by:', column, order)
  // Implement sorting logic if needed
}

const handleRefresh = () => {
  if (store.value && typeof store.value.loadData === 'function') {
    store.value.loadData()
  }
}

// Filter functions
const handleSearchTextUpdate = ({ type, index, value }) => {
  type === "advance"
    ? (advancedSearchFields.value[index].searchText = value)
    : "";
  resetFields.value = false;
};

const updateTxnSTD = (value) => {
  // Handle date update if needed
  console.log('Date updated:', value);
};

const handlePatternError = (error) => {
  patternError.value = error;
};

const isSearchButtonDisabled = computed(() => {
  return advancedSearchFields.value.every(field => field.searchText === '') || patternError.value;
});

const handleViewDocument = (item) => {
  selectedDocument.value = item
  showDocumentModal.value = true
}

const toggleExportSubmenu = (event) => {
  submenuOpen.value = !submenuOpen.value
  
  // Calculate position after DOM update
  if (submenuOpen.value) {
    nextTick(() => {
      const submenu = event.target.closest('.dropdown-submenu').querySelector('.dropdown-menu')
      const parentItem = event.target.closest('.dropdown-submenu')
      
      if (submenu && parentItem) {
        const parentRect = parentItem.getBoundingClientRect()
        const submenuWidth = 150 // estimated submenu width
        const submenuHeight = 120 // estimated submenu height
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        
        // Calculate available space on both sides
        const spaceRight = viewportWidth - parentRect.right
        const spaceLeft = parentRect.left
        
        // Calculate available space above and below
        const spaceBelow = viewportHeight - parentRect.bottom
        const spaceAbove = parentRect.top
        
        // Determine horizontal position based on available space
        if (spaceRight >= submenuWidth) {
          // Enough space on right side
          submenu.style.left = '100%'
          submenu.style.right = 'auto'
        } else if (spaceLeft >= submenuWidth) {
          // Not enough space on right, but enough on left
          submenu.style.left = 'auto'
          submenu.style.right = '100%'
        } else {
          // Not enough space on either side, choose the side with more space
          if (spaceRight > spaceLeft) {
            submenu.style.left = '100%'
            submenu.style.right = 'auto'
          } else {
            submenu.style.left = 'auto'
            submenu.style.right = '100%'
          }
        }
        
        // Determine vertical position based on available space
        if (spaceBelow >= submenuHeight) {
          // Enough space below
          submenu.style.top = '0'
          submenu.style.bottom = 'auto'
        } else if (spaceAbove >= submenuHeight) {
          // Not enough space below, but enough above
          submenu.style.top = 'auto'
          submenu.style.bottom = '0'
        } else {
          // Not enough space above or below, choose the side with more space
          if (spaceBelow > spaceAbove) {
            submenu.style.top = '0'
            submenu.style.bottom = 'auto'
          } else {
            submenu.style.top = 'auto'
            submenu.style.bottom = '0'
          }
        }
      }
    })
  }
}

// const resetSubmenuState = () => {
//   submenuOpen.value = false
// }

const handleContextMenuOpen = () => {
  submenuOpen.value = false
}

// Reset submenu state when context menu closes
const resetSubmenuState = () => {
  submenuOpen.value = false
}

const getSubmenuStyle = () => {
  return {
    position: 'absolute',
    zIndex: 1000
  }
}

const handleContextAction = (action, item) => {
  handleContextMenuOpen() // Reset submenu state
  switch (action) {
    case 'reprocess':
      // Handle re-process action
      console.log('Re-processing document:', item)
      // Add your re-process logic here
      break
    case 'view':
      handleViewDocument(item)
      break
    case 'download':
      console.log('Download:', item)
      break
    case 'export':
      console.log('Export:', item)
      break
    default:
      console.log('Unknown action:', action)
  }
}

const handleExport = (format, item) => {
  handleContextMenuOpen() // Reset submenu state
  console.log('Export as', format, ':', item)
  // Add your export logic here based on format (excel, json, xml)
}

const closeDocumentModal = () => {
  showDocumentModal.value = false
  selectedDocument.value = null
}

const getStatusClass = (status) => {
  switch (status?.toLowerCase()) {
    case 'success':
    case 'completed':
      return 'status-success'
    case 'error':
    case 'failed':
      return 'status-error'
    case 'pending':
    case 'processing':
      return 'status-pending'
    default:
      return 'status-default'
  }
}
</script>
<style scoped>
.input-container {
      position: relative;
      margin-bottom: 10px;
    }

/* Submenu positioning styles */
.dropdown-submenu {
  position: relative;
}

.dropdown-submenu .dropdown-menu {
  position: absolute;
  top: 0;
  left: 100%;
  margin-top: -1px;
  min-width: 150px;
}

.dropdown-submenu .dropdown-menu.show {
  display: block;
}

/* Prevent main dropdown from closing when clicking submenu */
.dropdown-submenu > .dropdown-toggle:after {
  display: inline-block;
  margin-left: 0.255em;
  vertical-align: 0.255em;
  content: "";
  border-top: 0.3em solid;
  border-right: 0.3em solid transparent;
  border-bottom: 0;
  border-left: 0.3em solid transparent;
}
    .card-box{
      background: var(--white-color) 0% 0% no-repeat padding-box;
      box-shadow: 0px 2px 16px var(--gray-border-shadow);
      border-radius: 5px;
      padding: 20px;
    }
    .search-btn,.search-btn:hover{
      width: 90px; 
     height: 36px;
    border-radius: 5px;
    font-size: 12px !important;
    font-family: "Raleway-Bold";
    text-transform: uppercase;
    background-color: var(--blue-secondary)
    }
    .disabled-search{
      background-color: var(--disabled-bg-color) !important;
      color:var(--disabled-text-color);
      border:none;
    }
    .btn[disabled]{
      cursor: not-allowed !important;
      pointer-events: all !important;
    }
    .adv-search-btn,.adv-search-btn:hover,.clear-btn,.clear-btn:hover{
    height: 36px;
    background: var(--white-color) !important;
    border: 1px solid var(--gray-border-shadow);
    border-radius: 5px;
    color:var(--blue-secondary) !important;
    font-family: 'Raleway-Bold';
    font-size: 12px;
    text-transform: uppercase;
    }
    .clear-btn-w{
      width:107px;
    }
    .submitfilecard{
      margin: 10% 25%;
      background: var(--white-color) 0% 0% no-repeat padding-box;
      box-shadow: 0px 2px 16px var(--gray-border-shadow);
      border-radius: 5px;
      padding: 20px;
      border: none;
    }
    .submitfileBtn{
    background: var(--blue-secondary);
    width: 20%;
    border-radius: 9px;
    border: none;
    color: white;
    padding: 8px;
    }

    /* DataGrid custom styling */
    .message-id {
      font-family: 'Courier New', monospace;
      font-size: 11px;
      color: var(--gray-primary);
    }

    .status-badge {
      padding: 2px 8px;
      border-radius: 12px;
      font-family: 'SegoeUI-Regular';
      font-size: 11px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .status-success {
      background-color: #d1fae5;
      color: #065f46;
    }

    .status-error {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .status-pending {
      background-color: #fef3c7;
      color: #92400e;
    }

    .status-default {
      background-color: #f3f4f6;
      color: var(--gray-primary);
    }

    .transaction-type {
      font-family: 'SegoeUI-Regular';
      font-weight: 500;
      color: var(--dark-color);
    }

    .view-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px;
      border-radius: 4px;
      color: var(--blue-secondary);
      transition: all 0.2s;
    }

    .view-btn:hover {
      background-color: var(--gray-border-shadow);
      color: var(--blue-primary);
    }
</style>
