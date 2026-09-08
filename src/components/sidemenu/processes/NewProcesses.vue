<template>
  <div class="card p-3 card-height pt-2 mt-2"      :style="{
  height: $route.path.startsWith('/partnerProcessHub')
    ? 'calc(100vh - 200px)'
    : 'calc(100vh - 175px)'
     }">
    <div class="row align-items-center d-flex mb-2"
  style="border-bottom: 1px solid #dee2e6; padding-bottom: 8px;">
  <div class="col-11 currentTabTitle">
    {{ currentTabTitle }}
  </div>
  <div class="col-1 filter-icon d-flex justify-content-end tooltip-host"
    data-tooltip="Show Search options" >
    <span class="searchBtn">
    <img
      src="@/assets/newIcons/searchIcon1.png" alt="filter" style="width: 20px; height: 20px; cursor: pointer; " @click="toggleFilter"/>
    </span>
    </div>
</div>

 <NewDataGridProcesses :key="$route.path" :tabTitle="currentTabTitle" :hideAddIcon="showFilter" @updateSearchTerm="handleSearchTextUpdate" @resetSearchFilters="handleGridReset" />
  </div>

  <!-- Overlay -->
  <div v-if="showFilter" class="overlay" @click="toggleFilter"></div>

  <!-- Right-side Popup -->
  <div class="offcanvas offcanvas-end show" tabindex="-1" v-if="showFilter">
    <div class="offcanvas-header">
      <img src="@/assets/newIcons/backicon.png" class="backIcon" @click="toggleFilter"/>
      <h5 class="offcanvas-title">Search</h5>
      <!-- <button type="button" class="btn-close" @click="toggleFilter"></button> -->
    </div>
    <div class="offcanvas-body p-0 pt-2">
      <div class="" v-for="(field, index) in advancedSearchFields" :key="index">
        <div v-if="field.type === 'section'" class="section-title">
          {{ field.label }}
        </div>
        
        <AdvancedSearch v-else v-show="showFilter" :options="field.options" :label="field.label" :fieldIndex="index" :reset="resetFields" 
        @updateSearchTerm="handleSearchTextUpdate" :value="advancedSearchFields[index]" :type="field.type" @updatesearchTextDate="updateTxnSTD" @patternError="handlePatternError" />
      </div>
    </div>
    <!-- Fixed footer -->
    <div class="row align-items-center justify-content-end px-4 py-2 popup-footer">
      <button class="btn  clear-btn clear-btn-w me-2" type="submit" @click="resetSearch" title="reset">Clear All</button>
      <button class="btn  search-btn " type="submit" @click="onSearch" :disabled="isSearchButtonDisabled">Search</button>
    </div>
  </div>
  
   
</template>


<script setup>
import NewDataGridProcesses from './NewDataGridProcesses.vue';
// import SearchDropdown from '@/components/sidemenu/processes/searchDropdowns/SearchDropdown.vue'
import AdvancedSearch from '@/components/sidemenu/processes/searchDropdowns/AdvancedSearch.vue'
import {provide,ref,watchEffect,computed,defineProps,onMounted,watch,nextTick} from 'vue'
import {useRoute,onBeforeRouteLeave} from 'vue-router'
import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore';
import { useReceiveProcessStore } from '@/store/processes/ReceiveProcessStore';
import { useSplitProcessStore } from '@/store/processes/SplitProcessStore';
import { useRouteProcessStore } from '@/store/processes/RouteProcessStore';
import { useSendProcessStore } from '@/store/processes/SendProcessStore';
import { usePartnersStore } from '@/store/partners/PartnersStore';
import { useIncidentsStore } from '@/store/incidents/IncidentsStore'
import { useUsersStore } from '@/store/users/UsersStore';
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
  SHOW_DOCUMENTS_PATH,PARTNERS_PATH,REGISTER_USER_PATH,INCIDENTS_PATH,SUBMIT_FILE_PATH,partnerProcessTabs,reportTabs} from '@/routepaths.js';
//   import axios from 'axios'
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
// const selectedFile = ref(null)
const userIdError = ref('')
// const router = useRouter()
// const baseUrl = 'https://archentsstoragedev.blob.core.windows.net/mirth-input/partner-input/'

const usersStore = useUsersStore();
const orgUserIds = ref([]) // stores the userIds to be used for suggestions
// const searchText = ref("");
const showFilter = ref(false);

const toggleFilter = () => {
  showFilter.value = !showFilter.value;
  // When opening the form, validate dates and clear errors if valid
  // if (showFilter.value) {
  //   const startDateField = advancedSearchFields.value.find(f => f.label === 'Transaction Start Date&Time');
  //   const endDateField = advancedSearchFields.value.find(f => f.label === 'Transaction End Date&Time');
  //   const startDate = startDateField?.searchText;
  //   const endDate = endDateField?.searchText;
    
  //   // Clear errors if both dates are present or both are empty (valid states)
  //   if ((startDate && endDate) || (!startDate && !endDate)) {
  //     delete fieldErrors.value['Transaction Start Date&Time'];
  //     delete fieldErrors.value['Transaction End Date&Time'];
  //   }
  // }
};
const userInfo = JSON.parse(localStorage.getItem('user_info'));
const isSuperAdmin = userInfo.roleType === 'SuperAdmin';

// this fun is for reseting the binded search fields when loadData called
const handleGridReset = () => {
  resetSearch();          // 👈 reuse your existing clear-logic
  showFilter.value = false; // (optional) close the right-side search panel
};
const currentTabTitle = computed(() => {
  const allTabs = [...partnerProcessTabs, ...reportTabs]
  const match = allTabs.find(tab => tab.route === route.path)
  return match ? match.title : route.name
})
const patternError = ref(false);
const isSearchButtonDisabled = computed(() => {
  return searchFields.value.every(field => field.searchText === '') && 
         advancedSearchFields.value.every(field => field.searchText === '') || patternError.value;
});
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
// const handleSearchTextUpdate = ({type, index, value })=>{
//   // if (typeof value === 'object' && 'searchText' in value && 'selectedCountryCode' in value) {
//   //   console.log('Search Text:', value.searchText);
//   //   console.log('Selected Country Code:', value.selectedCountryCode);
//   // }
//     // type === 'basic' ? searchFields.value[index].searchText = value : ''
//     type === 'advance' ? advancedSearchFields.value[index].searchText = value : ''
//     // resetFields.value = false;
// }
const handleSearchTextUpdate = ({ type, index, value }) => {
  console.log('handleSearchTextUpdate called:', { type, index, value });

  if (type === 'advance') {
    advancedSearchFields.value[index].searchText = value.searchText ?? value;
    advancedSearchFields.value[index].selectedCountryCode = value.selectedCountryCode ?? '';
  }

  resetFields.value = false;
}

const handlePatternError=(error)=> {
  patternError.value = error
// console.log(patternError.value,'pppppppppppp')
}
watch(submitUserId, (newVal) => {
  if (newVal.trim() === '') {
    userIdError.value = ''
  } else if (!orgUserIds.value.includes(newVal)) {
    userIdError.value = 'Please enter a valid user ID/userName'
  } else {
    userIdError.value = ''
  }
})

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
const searchTerm_connectionNameRequired = ref('')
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
const searchTerm_streetAddress = ref('')
const searchTerm_landmark = ref('')
const searchTerm_state = ref('')
const searchTerm_city = ref('')
const searchTerm_postalCode = ref('')
const searchTerm_firstName = ref('')
const searchTerm_middleName = ref('')
const searchTerm_lastName = ref('')
const searchTerm_roleType = ref('')
const searchTerm_organizationName = ref('')
const searchTerm_organizationId = ref('')

const searchTerm_incidentNumber = ref('');
const searchTerm_incidentStatus = ref('');
const searchTerm_incidentPriority = ref('');
const searchTerm_incidentSubject = ref('');
const searchTerm_incidentCreatedAt = ref('');
const searchTerm_incidentDueBy = ref('');
const searchTerm_incidentAssignee = ref('');

const date = new Date();
date.setDate(date.getDate() - 7); 
date.setHours(0, 0, 0, 0); 
// const formattedDate = date.toISOString().slice(0, 10); 
// const formattedTime = '00:00'; 
// const searchTerm_txnSDT_Reset = ref(`${formattedDate}T${formattedTime}`);
// console.log('std',searchTerm_txnSDT.value.split('T').join(' '))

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
const ConnectionNameRequiredOptions = computed(() => getUniqueValues('connection_Name'));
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
const org_ISAIDOptions = computed(() => getUniqueValues('org_ISAID'));
const isa_CtrlNumOptions = computed(() => getUniqueValues('isa_CtrlNum'));
const gs_CtrlNumOptions = computed(() => getUniqueValues('gs_CtrlNum'));
const transStatusOptions = computed(() => getUniqueValues('transStatus'));
const ErrorTypeOptions = computed(() => getUniqueValues('ErrorType'));
const channelName1Options = computed(() => getUniqueValues('channelName1'));
const ConnectorTypeOptions = computed(() => getUniqueValues('ConnectorType'));
const OutputFileNameOptions = computed(() => getUniqueValues('OutputFileName'));
const actionOptions = computed(() => getUniqueValues('action'));

// Partner Dropdown Options
const emailOptions = computed(() => getUniqueValues('email'));
const phoneNumberOptions = computed(() => getUniqueValues('phoneNumber'));
// const addressOptions = computed(() => getUniqueValues('address'));
// const postalCodeOptions = computed(()=>getUniqueValues('postalCode'));
// const cityOptions = computed(()=>getUniqueValues('city'));
// const stateOptions = computed(()=>getUniqueValues('state'));
// const landmarkOptions = computed(()=>getUniqueValues('landmark'));
// const countryCodeOption = computed(()=>getSearchFields('countryCode'));

const firstnameOptions = computed(() => getUniqueValues('FirstName'));
const lastnameOptions = computed(()=>getUniqueValues('LastName'));
const useremailOptions = computed(() => getUniqueValues('email'));
// const userphoneNumberOptions = computed(() => getUniqueValues('phoneNumber'));
const orgNameOptions = computed(()=>getUniqueValues('organizationName'));
const roleTypeOptions = computed(()=>getUniqueValues('roleType'));


// Incidents Search dropdown options
const incidentNumberOptions = computed(() => getUniqueValues('incidentNumber'));
const statusOptions = computed(() => getUniqueValues('status'));
const priorityOptions = computed(() => getUniqueValues('priority'));
const subjectOptions = computed(() => getUniqueValues('subject'));
const createdAtOptions = computed(() => getUniqueValues('created_at'));
const dueByOptions = computed(() => getUniqueValues('due_by'));
const assigneeOptions = computed(() => getUniqueValues('assignee'));
const searchFieldsConfig = [
  {
    path: [RECEIVE_PROCESS_PATH],
    fields:
    {
        // basicFields: [
        //     {label: 'Partner Name',options: partnerNameOptions, searchText: '',},
        //     {label: 'Protocol Type',options: protocolTypeOptions,searchText: '',},
        //     {label: 'Protocol Status',options: protocolStatusOptions,searchText: '',},
        // ],
        advFields:[
            {label: 'Connection Name',options: ConnectionNameRequiredOptions, searchText: '',},
            {label: 'Protocol Type',options: protocolTypeOptions,searchText: '',},
            {label: 'Protocol Status',options: protocolStatusOptions,searchText: '',},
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
        // basicFields: [
        //     {label: 'Sender',options: senderOptions, searchText: '',},
        //     {label: 'Receiver', options: receiverOptions,searchText: '',},
        //     {label: 'Message Type',options: messageTypeOptions,searchText: '',},
        // ],
        advFields:[
            {label: 'Sender',options: senderOptions, searchText: '',},
            {label: 'Receiver', options: receiverOptions,searchText: '',},
            {label: 'Message Type',options: messageTypeOptions,searchText: '',},
            {label: 'Send Channel Name',options: sendChannelNameOptions,searchText: '',},
            {label: '80Bit Required',options: EightyBitRequiredOptions,searchText: '',},
            {label: 'Connection Name',options: ConnectionNameRequiredOptions,searchText: '',},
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
        // basicFields: [
        //     {label: 'Sender',options: senderOptions, searchText: '',},
        //     {label: 'Receiver', options: receiverOptions,searchText: '',},
        //   ],
        advFields:[
            {label: 'Sender',options: senderOptions, searchText: '',},
            {label: 'Receiver', options: receiverOptions,searchText: '',},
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
        // basicFields: [
        //     {label: 'Sender',options: senderOptions, searchText: '',},
        //     {label: 'Receiver', options:receiverOptions,searchText: '',},
        //   ],
        advFields:[
            {label: 'Sender',options: senderOptions, searchText: '',},
            {label: 'Receiver', options:receiverOptions,searchText: '',},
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
        // basicFields: [
        //     { label: 'Message ID', options: messageIdOptions, searchText: '' },
        //     { label: 'File Name', options: fileNameOptions, searchText: '' },
        //     { label: 'Transaction Type', options: transactionTypeOptions, searchText: '' },
        //     { label: 'Transaction Status', options: transStatusOptions, searchText: '' },
        // ],
        advFields:[
            { label: 'Message ID', options: messageIdOptions, searchText: '' },
            { label: 'File Name', options: fileNameOptions, searchText: '' },
            { label: 'Transaction Type', options: transactionTypeOptions, searchText: '' },
            { label: 'Transaction Status', options: transStatusOptions, searchText: '' },
            {label: 'Sender',options: senderIdOptions, searchText: '',},
            {label: 'Receiver', options:receiverIdOptions,searchText: '',},
            {label: 'Action',options: actionOptions,searchText: '',},
            {label: 'Partner GS ID',options: partner_GSIdOptions,searchText: '',},
            {label: 'Organisation GS ID',options: org_GSIDOptions,searchText: '',},
            {label: 'Partner ISA ID',options: partner_ISAIDOptions,searchText: '',},
            {label: 'Organisation ISA ID',options: org_ISAIDOptions,searchText: '',},
            {label: 'Reference',options: referenceOptions,searchText: '',},
            {label: 'Alt Reference',options: alternateReferenceOptions,searchText: '',},
            {label: 'Original Reference',options:originalReferenceOptions,searchText: '',},
            {label: 'ISA Control Number',options: isa_CtrlNumOptions,searchText: '',},
            {label: 'GS Control Number',options: gs_CtrlNumOptions,searchText: '',},
            {label: 'Channel Name',options: channelName1Options,searchText: '',},
            {label: 'Connector Type',options: ConnectorTypeOptions,searchText: '',},
            {label: 'Output Filename',options: OutputFileNameOptions,searchText: '',},
            {label: 'ErrorType',options: ErrorTypeOptions,searchText: '',},
            {label: 'Transaction Start Date&Time',options: [],searchText: '', type:'datetime-local'},
            {label: 'Transaction End Date&Time',options: [],searchText: '', type:'datetime-local'},
        ]
    }
  },
  {
    path: [PARTNERS_PATH],
    fields:
    {
        // basicFields: [
        //     {label: 'Partner Name',options: partnerNameOptions, searchText: '',}
        // ],
        advFields:[
            {label: 'Partner',options: partnerNameOptions, searchText: '',},
            {label: 'Email',options: emailOptions,searchText: '',},
            // {label: 'Select Country Code',options: countryCodeOption,searchText: '',},
            {label: 'Contact Number',options: phoneNumberOptions,searchText: '',},
            // {label: 'GS ID', type: 'section'},
            {label: 'GS ID',options: partner_GSIdOptions,searchText: '',},
            // { label: 'ADDRESS', type: 'section' },
            // { label: 'Street Address', options: addressOptions, searchText: '' },
            // { label: 'Landmark', options: landmarkOptions, searchText: '' },
            // { label: 'State', options: stateOptions, searchText: '' },
            // { label: 'City', options: cityOptions, searchText: '' },
            // { label: 'Postal Code', options: postalCodeOptions, searchText: '' },
        ]
    }
  },
  {
    path:REGISTER_USER_PATH,
    fields:{
      advFields:[
         {label: 'First Name',options: firstnameOptions, searchText: '',},
            {label: 'Last Name',options: lastnameOptions,searchText: '',},            
            {label: 'Contact Number',options: phoneNumberOptions,searchText: '',},
            {label: 'Email',options: useremailOptions,searchText: '',},
           ...(isSuperAdmin
    ? [{ label: 'Organization Name', options: orgNameOptions, searchText: '' }]
    : []),
            {label: 'Role Type',options: roleTypeOptions,searchText: '',},
    ]
    }
    
  },
  {
    path:INCIDENTS_PATH,
    fields:{
      advFields:[
            {label: 'Incident Number',options: incidentNumberOptions, searchText: '',},
            {label: 'Status',options: statusOptions,searchText: '',},            
            {label: 'Priority',options: priorityOptions,searchText: '',},
            {label: 'Subject',options: subjectOptions,searchText: '',},
            { label: 'Created At', options: createdAtOptions, searchText: '' },
            {label: 'Due By',options: dueByOptions,searchText: '',},
            {label: 'Assignee',options: assigneeOptions,searchText: '',},
    ]
    }
    
  }
  // Add more routes and their configurations as needed
];

const getSearchFields = () => {
      const config = searchFieldsConfig.find((config) => config.path.includes(route.path));
      return config ? config.fields : null;
};
watchEffect(() => {
    const fields = getSearchFields();
      if (fields) {
        // searchFields.value = [...fields.basicFields];
        advancedSearchFields.value = [...fields.advFields];
      } else {
        // searchFields.value = [];
        advancedSearchFields.value = [];
      }
});
const resetSearch = () => {
   // eslint-disable-next-line no-debugger
debugger;
  console.log('resetSearch called');
  
  resetFields.value = true; // trigger AdvancedSearch reset

  searchFields.value.forEach(field => {
    field.searchText = '';
    console.log('reset searchFields:', field);
  });

  advancedSearchFields.value.forEach(field => {
    field.searchText = '';
    console.log('reset advancedSearchFields:', field);
  });

  searchActive.value = false;

  // Reset the flag after next tick
  nextTick(() => {
    resetFields.value = false;
    console.log('resetFields set to false');
  });
};




// const resetSearch = ()=>{
//         resetFields.value = true;
//         searchFields.value.map(field => {
//         field.searchText = '';
//         });    
//         // commented to remove the default startdate as a week back date
//         // advancedSearchFields.value.map(field => {
//         // // field.searchText = '';
//         //     field.label === 'Transaction Start Date&Time' ? field.searchText = searchTerm_txnSDT_Reset.value : field.searchText = ''
//         // });  
//         const allSearchFieldsEmpty = searchFields.value.every(field => field.searchText === '') &&
//                                      advancedSearchFields.value.every(field => field.searchText === '');
//         if (allSearchFieldsEmpty) {
//           return; // exit the function if all search fields are empty
//         }
//     if(searchActive.value){ 
//         onSearch()
//         // route.path !== SHOW_DOCUMENTS_PATH ? onSearch() : onDocSearch()
//         // searchActive.value = false
//     }
//    } 


const searchFieldMap = {
    // Receive,Send
  'Partner': searchTerm_partnerName,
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
  'Connection Name':searchTerm_connectionNameRequired,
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
  'Contact Number':searchTerm_phoneNumber,
  'Select Country Code': searchTerm_selectedCountryCode,
  'Email':searchTerm_email,
  'Postal Code':searchTerm_postalCode,
  'State':searchTerm_state,
  'City':searchTerm_city,
  'Landmark':searchTerm_landmark,
  'Street Address':searchTerm_streetAddress,
    'First Name': searchTerm_firstName,
  'Last Name': searchTerm_lastName,
  'Middle Name': searchTerm_middleName,
  'Role Type': searchTerm_roleType,
  'Organization Name': searchTerm_organizationName,
  'Organization Id':searchTerm_organizationId,
  // Incidents
  'Incident Number': searchTerm_incidentNumber,
  'Status': searchTerm_incidentStatus,
  'Priority': searchTerm_incidentPriority,
  'Subject': searchTerm_incidentSubject,
  'Created At': searchTerm_incidentCreatedAt,
  'Due By': searchTerm_incidentDueBy,
  'Assignee': searchTerm_incidentAssignee,
};
const showdocstore = useShowDocumentsStore()

// watch(
//   () => showdocstore.filterRecordNum,
//   (newVal, oldVal) => {
//     if (newVal && newVal !== oldVal) {
//       console.log('Auto-search triggered with recordNum:', newVal)
//       searchTerm_messageID.value = newVal
//       onSearch()
//       // preserve value even if store resets
//     }
//   }
// )



const getSearchRequest = () => {
  // eslint-disable-next-line no-debugger
debugger;
  if (route.path === SHOW_DOCUMENTS_PATH) {
    const userData = JSON.parse(localStorage.getItem('user_info'));
    return {
       messageId: searchTerm_messageID.value || showdocstore.filterRecordNum || "",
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
        action: searchTerm_action.value,
        organizationId:userData.organizationId,
        organizationName: userData.organizationName
    };
  } else if (
    route.path === RECEIVE_PROCESS_PATH
  ) {
      const userData = JSON.parse(localStorage.getItem('user_info'));
    return {
        connection_Name: searchTerm_connectionNameRequired.value,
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
        organizationId:userData.organizationId,
        organizationName: userData.organizationName
    };
  } else if (
    route.path === SPLIT_PROCESS_PATH
  ) {
    const userData = JSON.parse(localStorage.getItem('user_info'));
    return {
        Sender: searchTerm_sender.value,
        Receiver: searchTerm_receiver.value,
        MessageType:searchTerm_messageType.value,
        TransactionType:searchTerm_transactionType.value,
        SplitRequired:searchTerm_splitRequired.value,
        "preSplit process": searchTerm_preSplit.value,
        "postSplit process": searchTerm_postSplit.value,
        organizationId:userData.organizationId,
        organizationName: userData.organizationName
    };
  } else if (
    route.path === ROUTE_PROCESS_PATH
  ) {
    const userData = JSON.parse(localStorage.getItem('user_info'));
    return {
        Sender: searchTerm_sender.value,
        Receiver: searchTerm_receiver.value,
        MessageType:searchTerm_messageType.value,
        TransactionType:searchTerm_transactionType.value,
        MapName:searchTerm_mapName.value, 
        "preRoute process": searchTerm_preRoute.value,
        "postRoute process": searchTerm_postRoute.value,
        organizationId:userData.organizationId,
        organizationName: userData.organizationName
    };
  } else if (
    route.path === SEND_PROCESS_PATH
  ) {
    const userData = JSON.parse(localStorage.getItem('user_info'));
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
        outputFileNamePattern:searchTerm_outputFilePattern.value,
        connection_Name:searchTerm_connectionNameRequired.value,
        organizationId:userData.organizationId,
        organizationName: userData.organizationName
    };
  } else if (
    route.path === PARTNERS_PATH
  ) {
    // ✅ Get organization details from sessionStorage
    const userData = JSON.parse(localStorage.getItem('user_info'));
     // ✅ Combine address fields (skip empty ones)
  const addressParts = [
    searchTerm_streetAddress.value,
    searchTerm_landmark.value,
    searchTerm_city.value,
    searchTerm_state.value,
    searchTerm_postalCode.value,
    searchTerm_address.value // assuming this holds the country
  ].filter(Boolean); // remove undefined or empty strings

  const fullAddress = addressParts.join(', ');
    return {
        PartnerName: searchTerm_partnerName.value,
        partner_GSId:searchTerm_partner_gsId.value,
        address:fullAddress,
        phoneNumber:searchTerm_phoneNumber.value,
        email:searchTerm_email.value,
        // countryCode:searchTerm_selectedCountryCode.value,
        // streetAddress:searchTerm_streetAddress.value,
        // landmark:searchTerm_landmark.value,
        // state:searchTerm_state.value,
        // city:searchTerm_transactionType.value,
        // postalCode:searchTerm_postalCode.value,
        // ✅ Add organization details
        createdBy: '',
        modifiedBy: '',
        organizationId: userData.organizationId,
        organizationName: userData.organizationName
    };
  } else if (
    route.path === REGISTER_USER_PATH
  ) {
    const userData = JSON.parse(localStorage.getItem('user_info'));
    return {
      FirstName: searchTerm_firstName.value,
      // MiddleName:searchTerm_middleName.value,
      LastName: searchTerm_lastName.value,
      phoneNumber: searchTerm_phoneNumber.value,
      email: searchTerm_email.value,
      // organizationName: searchTerm_organizationName.value,
      Requester : userData.username,
      roleType : searchTerm_roleType.value,
      OrgName : searchTerm_organizationName.value,
      OrgId : searchTerm_organizationId.value,
    };
  } else if (route.path === INCIDENTS_PATH) {
    // Incidents search - filter locally without API call
    return {
      incidentNumber: searchTerm_incidentNumber.value,
      status: searchTerm_incidentStatus.value,
      priority: searchTerm_incidentPriority.value,
      subject: searchTerm_incidentSubject.value,
      created_at: searchTerm_incidentCreatedAt.value,
      due_by: searchTerm_incidentDueBy.value,
      assignee: searchTerm_incidentAssignee.value,
    };
  }
}
// const patternError = ref(false);
// console.log(patternError,'error')
// const fieldErrors = ref({});

const onSearch =async  ()=>{
  // eslint-disable-next-line no-debugger
debugger;
//  if (recordNum) {
//     searchTerm_messageID.value = recordNum;
//   }
// fieldErrors.value = {};
// const startDateField = advancedSearchFields.value.find(f => f.label === 'Transaction Start Date&Time');
//   const endDateField = advancedSearchFields.value.find(f => f.label === 'Transaction End Date&Time');

//   const startDate = startDateField?.searchText;
//   const endDate = endDateField?.searchText;

//   // ✅ Validation
//   if (startDate && !endDate) {
//    fieldErrors.value['Transaction End Date&Time'] = 'Please select end date';
//     return;
//   }
//    if (!startDate && endDate) {
//    fieldErrors.value['Transaction Start Date&Time'] = 'Please select start date';
//     return;
//   }
  //  if (route.path === SHOW_DOCUMENTS_PATH) {
  //   const store = useShowDocumentsStore();
  //   store.clearFilterRecordNum(); // ✅ only clear on document page
  // }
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
    if (item.label === 'Contact Number') {
  searchFieldMap[item.label].value =
    item.selectedCountryCode && item.searchText
      ? `${item.selectedCountryCode} ${item.searchText}`
      : item.searchText || '';
} else {
  searchFieldMap[item.label].value = item.searchText;
}
}
    })
  
    const searchRequest = getSearchRequest();
    
    // For incidents, filter locally without calling API
    if (route.path === INCIDENTS_PATH) {
      console.log('Incidents search request:', searchRequest);
      store.value.filterData(searchRequest);
      searchActive.value = true;
      showFilter.value = false;
      return;
    }
    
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
      // store.value.data=filteredData;      // store.value.data=filteredData;
       store.value.filterData(searchRequest)   
    }   else if (route.path === REGISTER_USER_PATH ) {
       store.value.filterData(searchRequest)   
    }
    searchActive.value = true;
  }
   showFilter.value=false;
  
}
provide('searchTermDropdown',{searchActive,onSearch,resetSearch})
// Watch for changes in search fields to reload initial data if search text is cleared
watchEffect(() => {
  
  if (!store.value || typeof store.value.loadData !== 'function' ||store.value.filterRecordNum) {
    return; // skip loading for submit page or if store is undefined
  }
  const isAnySearchTextPresent = searchFields.value.some(field => field.searchText !== '');
  const isAnyAdvancedSearchTextPresent = advancedSearchFields.value.some(field => field.searchText !== '');

  if (!isAnySearchTextPresent && !isAnyAdvancedSearchTextPresent) {
    store.value.loadData();
  }
});
</script>
<style scoped>
.offcanvas.show {
  transform: translateX(0);
}
.offcanvas {
  width: 500px; /* adjust width of popup */
  background: #fff;
  position: fixed;
  top: 50px;
  right: 0;
  /* height: 85%; */
  height: calc(100vh - 89px);
  z-index: 1050;
  transition: transform 0.3s ease-in-out;
  /* box-shadow: -2px 0 s8px rgba(0,0,0,0.15); */
}
.overlay {
  position: fixed;
  top: 50px;
  left: 0;
  width: 100%;
  height: 85%;
  background: rgba(255, 255, 255, 0.3); /* transparent white overlay */
  backdrop-filter: blur(1px); 
  z-index: 1050;
}

.input-container {
      position: relative;
      margin-bottom: 10px;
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
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #3A506B !important;
    color: #FFFFFF;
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
    border: 1px solid #455A64;
    border-radius: 5px;
    color:#455A64;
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
    .section-title{
      color: #263238;
      font-size: 14px;
      font-weight: 500;
      background: #F8F8F8;
      padding: 10px 15px 10px 15px;
      margin-bottom: 6px;
    }
    .offcanvas-body{
      margin: 0px 0px 0px 15px;
      border-left: 1px solid #CBD5E1;
    }
    .offcanvas-header{
      border-bottom: 1px solid #CBD5E1;
    }
    .popup-footer{
      border-top: 1px solid #CBD5E1;
      margin-left: 1px;
    }
    .backIcon{
      height: 30px;
      width: 30px;
    }
    .offcanvas-title{
      font-size: 16px;
      color: #263238;
      font-weight: 500;
    }
    .offcanvas-header{
      display: flex;
      align-items: center;
      justify-content: flex-start !important;
    }
    /* .card-height{
          height: calc(100vh - 205px);
    } */
    .currentTabTitle{
      font-size: 14px;
      font-weight: 600;
      color: #475569;
    }
    .filter-icon{
      padding-left: 55px;
      display: flex;
      justify-content: end;
    }
    .filter-icon.tooltip-host::after {
      left: 20%;             
      transform: translateX(-40%);
    }
    /* .filter-icon:hover {
  border: none;
  box-shadow: none;
  background-color: #EFF6FF;
  border-radius: 50px;
} */
.searchBtn:hover {
  background-color: #EFF6FF;
  box-shadow: 0px 0px 12px rgba(0, 102, 255, 0.25); /* soft blue glow */
  transform: scale(1.07);
  cursor: pointer;
}
.searchBtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  transition: background-color 0.15s ease,
              box-shadow 0.15s ease,
              transform 0.15s ease;
  position: relative;
  z-index: 5; /* keeps tooltip above table */
}

.searchBtn img {
  width: 20px;
  height: 20px;
}

</style>