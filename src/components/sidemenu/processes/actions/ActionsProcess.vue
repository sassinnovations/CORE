<template lang="">
  <div class="row mt-4 justify-content-between">
        <div class="col-md-2">
            <div class="mb-3 d-flex justify-content-center align-items-center gap-1 btn-mute">
                <label for="itemsPerPage">Show entries</label>
                <select id="itemsPerPage" v-model="itemsPerPageUpdated" class="form-select" @change="changeItemsPerPage">
                    <option :value="itemsPerPage" v-for="itemsPerPage in itemsPerPageList" :key="itemsPerPage">{{itemsPerPage}}</option>
                </select>
                <!-- <label for="itemsPerPage">Entries</label> -->
            </div>
        </div> 
        <div class="col-md-2 refreshImage inci-refresh"  v-if="$route.path === INCIDENTS_PATH" >
          <img class="refreshImg" src="@/assets/images/refresh.png" @click="refreshData" data-log="Refresh Icon"/>
        </div> 
        <!-- <div class="col-md-2"  v-if="$route.path === SHOW_DOCUMENTS_PATH" >
          <button class="btn btn-secondary btn-style import-opt-down" @click="resetSearch" :disabled="filteredItems.length === 0 && !searchActive">
            Refresh <i class="fa fa-refresh"></i>
          </button>
        </div>  -->
      <div class="col-md-8" :class="{'col-md-8':$route.path === SHOW_DOCUMENTS_PATH}">
        <div class="mb-3 d-flex justify-content-end flex-wrap align-items-center gap-1">
          <div class="refreshImage"  v-if="$route.path !== INCIDENTS_PATH" >
            <img class="refreshImg" src="@/assets/images/refresh.png" @click="refreshData" data-log="Refresh Icon"/>
          </div> 
          <!-- <div class="refreshImage"  v-if="$route.path === SHOW_DOCUMENTS_PATH" >
            <img class="refreshImg" src="@/assets/images/refresh.png" @click="resetSearch" :class="{ 'disabled-image': filteredItems.length === 0 && !searchActive }">
          </div> -->
          <button v-if="$route.path !== SHOW_DOCUMENTS_PATH && $route.path !== REGISTER_USER_PATH && $route.path !== INCIDENTS_PATH && hasImportAccess" class="btn btn-secondary btn-style import-opt-down" @click="openImportModal" >
            Import
          </button>
          <!-- <button v-if="$route.path === SHOW_DOCUMENTS_PATH" class="btn btn-dark">Refresh</button> -->
          <div class="dropdown action-opt-down btn-style" v-if="route.path === SHOW_DOCUMENTS_PATH && hasReprocessAccess">
            <a class="btn btn-secondary dropdown-toggle text-nowrap btn-style action-btn" href="#" role="button" id="dropdownMenuLink" data-bs-toggle="dropdown"
              aria-expanded="false">
              Actions<img class="ms-2" src="@/assets/integration-img-icons/chevron-down.png" />
            </a>
            <ul class="dropdown-menu" aria-labelledby="dropdownMenuLink">
              <li class="raleway-medium" v-for="actionItem in actionItems" :key="actionItem.actionName">
                <a class="dropdown-item"
                  @click="actionProcess(actionItem.actionName, data, selectedItems)">{{ actionItem.actionName }}</a>
              </li>
            </ul>
          </div>
          <div class="dropdown ms-2 export-opt-down" v-if="$route.path !== REGISTER_USER_PATH && $route.path !== INCIDENTS_PATH && hasExportAccess">
            <a class="btn btn-secondary dropdown-toggle text-nowrap btn-style" href="#" role="button" id="dropdownMenuLink" data-bs-toggle="dropdown"
              aria-expanded="false" >
              Export To
              <img class="ms-2" src="@/assets/integration-img-icons/chevron-down.png" />
            </a>
            <ul class="dropdown-menu " aria-labelledby="dropdownMenuLink">
              <li class="raleway-medium" v-for="exportDataItem in exportDataItems" :key="exportDataItem.formatType">
                <a class="dropdown-item"
                  @click="exportData(exportDataItem.formatType, data, selectedItems,route,exportDocTitle)">{{ exportDataItem.formatName }}</a>
              </li>
            </ul>
          </div>
          <button class="btn btn-danger text-nowrap btn-style" :class="{ 'border-dis': isSupportRole }" @click="deleteSelectedItems" v-if="$route.path !== SHOW_DOCUMENTS_PATH && $route.path !== INCIDENTS_PATH && hasDeleteAccess">
            Delete
          </button>
          <button class="btn btn-light text-nowrap btn-style" @click="openModalAdd" v-if="$route.path !== SHOW_DOCUMENTS_PATH && $route.path !== INCIDENTS_PATH && hasCreateNewAccess">
              <img src="@/assets/integration-img-icons/connector_icon.png" width="22" height="22" class="me-2" />{{getActionName}}
            </button>
        </div>
      </div>
  </div>
  <ImportModal v-if="isImportModalOpen" @importData="handleImport" @close="closeImportModal"/>
</template>
<script setup>
import {ref,defineEmits,defineProps,inject,reactive,computed} from 'vue'
import {useRoute} from 'vue-router'
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { xml2js } from 'xml-js';
import ImportModal from '../modals/ImportModal.vue';
import { actionProcess } from '@/utils/actionUtils.js'; // Import utility functions for exporting
import { exportData } from '@/utils/exportUtils.js'; // Import utility functions for exporting
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
  SHOW_DOCUMENTS_PATH,PARTNERS_PATH,REGISTER_USER_PATH,INCIDENTS_PATH,
  TRANSACTION_REPORT_PATH, CUSTOMER_REPORT_PATH} from '@/routepaths.js';
import 'vue3-toastify/dist/index.css';


const {importExistType,importExist} = reactive(inject('isImportExist'))
// const {searchActive,resetSearch} = reactive(inject('searchTermDropdown'))
const route = ref(useRoute()) 
const getActionName = computed(()=>{
    let { path,name } = route.value;
    path === RECEIVE_PROCESS_PATH ? name = 'Create Connection' : ''
    path === SPLIT_PROCESS_PATH ? name = 'Add Split' : ''
    path === ROUTE_PROCESS_PATH ? name = 'Add Route' : ''
    path === SEND_PROCESS_PATH ? name = 'Add Send' : ''
    path === PARTNERS_PATH ? name = 'Add Partner' : ''
    path === REGISTER_USER_PATH ? name = 'Add New User' : ''
    return name
   })
const exportDocTitle = computed(()=>{
  let { path,name } = route.value;
  path == RECEIVE_PROCESS_PATH ? name = 'Receive Rule' : ''
  path == SPLIT_PROCESS_PATH ? name = 'Split Rule' : ''
  path == SEND_PROCESS_PATH ? name =  'Send Rule' : ''
  path == ROUTE_PROCESS_PATH ? name = 'Route Rule' : ''
  path == SHOW_DOCUMENTS_PATH ? name = 'Document Search' : ''
  return name
})
const props = defineProps({
    itemsPerPage:{default:null},
    searchTerm:{default:null},
    selectedItems:{default:null},
    refreshData: Function,
    data:{
        type:Array,
        required:true
    },
    isModalOpen:{
        type:Boolean,
        required:true
    },
    filteredItems:{
      type:Array,
      required:true
    }
})
const emits = defineEmits(['update:changeItemsPerPage','updateSearchTerm',
'updateDeleteItems','showModal','updateImportedData','emptySelectedItems'])

const itemsPerPageUpdated = ref(props.itemsPerPage);
const itemsPerPageList = ref([5,10,15,20,25]);

// const user_roleType = ref(JSON.parse(sessionStorage.getItem('user_info')))
// console.log('roleType',user_roleType.value.roleType )

const actionItems = ref([
  { actionName: 'Re Process'}
])
const exportDataItems = ref([
  { formatName: 'Excel', formatType: 'excel' },
  // { formatName: 'CSV', formatType: 'csv' },
  { formatName: 'JSON', formatType: 'json' },
  // { formatName: 'PDF', formatType: 'pdf' },
  { formatName: 'XML', formatType: 'xml' },
])
// Import Data ref's
const  isImportModalOpen = ref(false)
const changeItemsPerPage = () => {
 emits('update:changeItemsPerPage',itemsPerPageUpdated.value)
};
const deleteSelectedItems = () => {
  let dataObj = [...props.data]
  let proxySelectedItems = props.selectedItems
  // dataObj = dataObj.filter(item => !proxySelectedItems.includes(item.id));
  dataObj = dataObj.filter(item => proxySelectedItems.includes(item.id));
  proxySelectedItems = [];    
  console.log('dataObj',dataObj)
  const values = { prop1: dataObj, prop2: proxySelectedItems };
  emits('updateDeleteItems',values)
};

// const isSupportRole = computed(() => {
//   const userRoleType = JSON.parse(sessionStorage.getItem('user_info')).roleType;
//   if (userRoleType === 'developer' && route.value.path === PARTNERS_PATH) {
//     return false;
//   }
//   else if(userRoleType === 'supportRole'){
//     return true;
//   }
//   else{
//     return false;
//   }
// });

const openModalAdd = () => {
  let show = props.isModalOpen
  show = true;
  emits('showModal',show)
};
// Import Data methods
const openImportModal = ()=>{
    isImportModalOpen.value = true;
    // let emptyValues = []
    emits('emptySelectedItems')
}

const closeImportModal = ()=>{
     isImportModalOpen.value = false;
     importExistType()
    }
const handleImport = (file)=>{
  const fileExtension = file.name.split('.').pop().toLowerCase();
  if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        parseExcelFile(file)
          .then((data) => {
            // Handle the imported data
            updateTableWithData(data);
            // closeImportModal();
          })
          .catch((error) => {
            console.error('Error parsing Excel file:', error);
            showImportError('Error parsing the Excel file. Please try again.');
          });
  } else if (fileExtension === 'json') {
        parseJsonFile(file)
          .then((data) => {
            // Handle the imported data
            updateTableWithData(data);
            // importExist.isExist == false ?  closeImportModal() : null;
          })
          .catch((error) => {
            console.error('Error parsing JSON file:', error);
            showImportError('Error parsing the JSON file. Please try again.');
          });
  } else if (fileExtension === 'csv') {
        parseCsvFile(file)
          .then((data) => {
            // Handle the imported data
            updateTableWithData(data);
            // closeImportModal();
          })
          .catch((error) => {
            console.error('Error parsing CSV file:', error);
            showImportError('Error parsing the CSV file. Please try again.');
      });
  } else if (fileExtension === 'xml') {
    parseXmlFile(file)
          .then((data) => {
            // Handle the imported data
            let items = data.items.item;
            if (!Array.isArray(items)) {
              items = [items];
            }
            const rowDataArray = items.map((item) => {
              const rowData = {};
              for (const prop in item) {
                if (item[prop] && item[prop]._text !== undefined) {
                    rowData[prop] = item[prop]._text; // Extract the '_text' property
                  }
              }
              return rowData;
            });

            console.log('rowDataArray:', rowDataArray);
            updateTableWithData(rowDataArray);
            // closeImportModal();
          })
          .catch((error) => {
            console.error('Error parsing XML file:', error);
            showImportError('Error parsing the XML file. Please try again.');
          });
  } else {
        showImportError('Unsupported file format. Please upload an Excel, JSON, CSV, or XML file.');
        // alert('Unsupported file format. Please upload an Excel, JSON or XML file.')
        importExist.isSupportFormatError = 'Unsupported file format. Please upload an Excel, JSON, CSV, or XML file.'
  }
}
const updateTableWithData = (data)=>{
      // Update the table with the imported data
      console.log('Imported data:',data)
      emits('updateImportedData',{data,closeImportModal})
}
const parseExcelFile = (file)=>{
      return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = (event) => {
          const data = event.target.result;
          // Parse the Excel file data 
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          console.log('json data',jsonData)
          const importedData = [];
          for (let i = 1; i < jsonData.length; i++) {
                const keys = jsonData[0];
                const values = jsonData[i];
                const importedObj = {};

                keys.forEach((key, index) => {
                  importedObj[key] = values[index];
                });

                importedData.push(importedObj);
              }
          resolve(importedData);
        };
        fileReader.onerror = (error) => {
          reject(error);
        };
        fileReader.readAsBinaryString(file);
      });
}
const parseCsvFile = (file)=>{
      return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = (event) => {
          const data = event.target.result;
          // Parse the CSV file data 
          // Using PapaParse library
          const parsedData = Papa.parse(data, { header: true, skipEmptyLines: true });
          resolve(parsedData.data);
        };
        fileReader.onerror = (error) => {
          reject(error);
        };
        fileReader.readAsText(file);
      });
}
const parseJsonFile = (file)=>{
      return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = (event) => {
          const data = event.target.result;
          try {
            const jsonData = JSON.parse(data);
            resolve(jsonData);
          } catch (error) {
            reject(error);
          }
        };
        fileReader.onerror = (error) => {
          reject(error);
        };
        fileReader.readAsText(file);
      });
}
const parseXmlFile = (file) => {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader();
    fileReader.onload = (event) => {
      const data = event.target.result;
      // Parse the XML file data using xml2js library
      const options = { compact: true, ignoreComment: true, spaces: 4 };
      try {
        const result = xml2js(data, options);
        resolve(result);
      } catch (error) {
        reject(error);
      }
    };
    fileReader.onerror = (error) => {
      reject(error);
    };
    fileReader.readAsText(file);
  });
};
const showImportError = (message)=>{
      // Show the import error message to the user
      console.error(message);
}
const screensAccess = ref(JSON.parse(sessionStorage.getItem('user_info')));
const currentScreen = computed(() => {
  const path = route.value.path;
  if (path === PARTNERS_PATH) return 'partners';
  if (path === INCIDENTS_PATH) return 'incidents';
  if(path=== RECEIVE_PROCESS_PATH ) return 'source';
  if(path===  ROUTE_PROCESS_PATH ) return 'translate';
  if(path=== SPLIT_PROCESS_PATH ) return 'manipulate';
  if(path=== SEND_PROCESS_PATH ) return 'destination';
  if(path=== SHOW_DOCUMENTS_PATH ) return 'showDocuments';
  if(path=== TRANSACTION_REPORT_PATH ) return 'transactionReport';
  if(path=== CUSTOMER_REPORT_PATH ) return 'customerReport';
  if(path=== REGISTER_USER_PATH ) return 'users';
  // if(path=== ROLES_PATH ) return 'roles';
  if(path === INCIDENTS_PATH) return 'incidents';
  return null;
});

// const hasWriteAccess = computed(() => {
//   const screen = currentScreen.value;
//   if (!screen) return false;
//   const screens = screensAccess.value.screens;
//   if (!screens) return false;
//   let access;
//   for (const key in screens) {
//     if (typeof screens[key] === 'object') {
//       for (const nestedKey in screens[key]) {
//         if (nestedKey.toLowerCase() === screen.toLowerCase()) {
//           access = screens[key][nestedKey];
//           break;
//         }
//       }
//     } else {
//       if (key.toLowerCase() === screen.toLowerCase()) {
//         access = screens[key];
//         break;
//       }
//     }
//   }
//   if (!access) return false;
//   if (typeof access === 'object') {
//     return Object.values(access).includes('Write');
//   } else {
//     return access.includes('Write');
//   }
// });

const hasDeleteAccess = computed(() => {
  const screen = currentScreen.value;
  if (!screen) return false;
  const screens = screensAccess.value.screens;
  if (!screens) return false;
  let access;
  for (const key in screens) {
    if (typeof screens[key] === 'object') {
      for (const nestedKey in screens[key]) {
        if (nestedKey.toLowerCase() === screen.toLowerCase()) {
          access = screens[key][nestedKey];
          break;
        }
      }
    } else {
      if (key.toLowerCase() === screen.toLowerCase()) {
        access = screens[key];
        break;
      }
    }
  }
  if (!access) return false;
  if (typeof access === 'object') {
    return Object.values(access).includes('Delete');
  } else {
    return access.includes('Delete');
  }
});
const hasCreateNewAccess = computed(() => {
  const screen = currentScreen.value;
  if (!screen) return false;
  const screens = screensAccess.value.screens;
  if (!screens) return false;
  let access;
  for (const key in screens) {
    if (typeof screens[key] === 'object') {
      for (const nestedKey in screens[key]) {
        if (nestedKey.toLowerCase() === screen.toLowerCase()) {
          access = screens[key][nestedKey];
          break;
        }
      }
    } else {
      if (key.toLowerCase() === screen.toLowerCase()) {
        access = screens[key];
        break;
      }
    }
  }
  if (!access) return false;
  if (typeof access === 'object') {
    return Object.values(access).includes('CreateNew');
  } else {
    return access.includes('CreateNew');
  }
});
const hasImportAccess = computed(() => {
  const screen = currentScreen.value;
  if (!screen) return false;
  const screens = screensAccess.value.screens;
  if (!screens) return false;
  let access;
  for (const key in screens) {
    if (typeof screens[key] === 'object') {
      for (const nestedKey in screens[key]) {
        if (nestedKey.toLowerCase() === screen.toLowerCase()) {
          access = screens[key][nestedKey];
          break;
        }
      }
    } else {
      if (key.toLowerCase() === screen.toLowerCase()) {
        access = screens[key];
        break;
      }
    }
  }
  if (!access) return false;
  if (typeof access === 'object') {
    return Object.values(access).includes('Import');
  } else {
    return access.includes('Import');
  }
});
const  hasExportAccess = computed(() => {
  const screen = currentScreen.value;
  if (!screen) return false;
  const screens = screensAccess.value.screens;
  if (!screens) return false;
  let access;
  for (const key in screens) {
    if (typeof screens[key] === 'object') {
      for (const nestedKey in screens[key]) {
        if (nestedKey.toLowerCase() === screen.toLowerCase()) {
          access = screens[key][nestedKey];
          break;
        }
      }
    } else {
      if (key.toLowerCase() === screen.toLowerCase()) {
        access = screens[key];
        break;
      }
    }
  }
  if (!access) return false;
  if (typeof access === 'object') {
    return Object.values(access).includes('Export');
  } else {
    return access.includes('Export');
  }
});
const hasReprocessAccess = computed(() => {
  const screen = currentScreen.value;
  if (!screen) return false;
  const screens = screensAccess.value.screens;
  if (!screens) return false;
  let access;
  for (const key in screens) {
    if (typeof screens[key] === 'object') {
      for (const nestedKey in screens[key]) {
        if (nestedKey.toLowerCase() === screen.toLowerCase()) {
          access = screens[key][nestedKey];
          break;
        }
      }
    } else {
      if (key.toLowerCase() === screen.toLowerCase()) {
        access = screens[key];
        break;
      }
    }
  }
  if (!access) return false;
  if (typeof access === 'object') {
    return Object.values(access).includes('Reprocess');
  } else {
    return access.includes('Reprocess');
  }
});

</script>
<style scoped>
@import'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css';
  .form-select {
     width: auto;
     height: 36px;
    border: 1px solid var(--gray-border-shadow);
    font-family: "Raleway-Medium";
    font-size:13px;
    color: var(--btn-mute-text);
    border-left: none;
    border-right: none;
    padding-left: 5px;
  }
  .form-select:focus{
    box-shadow: none !important;
  }
  .btn-style{
    height:36px;
    font-family: "Raleway-Medium";
    font-size: 13px;
    color: var(--white-color);
    margin-left:1.4% ;
  }
  .btn-danger{
    background-color: var(--bg-danger-color);
  }
  .btn-light{
    background-color: var(--white-color);
    color: var(--blue-secondary);
    border: 1px solid var(--gray-border-shadow);
    height: 36px;
    border-radius: 5px;
    font-family: "Raleway-Bold";
    font-size:12px;
  }
  .dropdown-toggle::after{
  border: none !important;
  content: '';
}
.export-opt-down .dropdown-toggle.btn.show,
.action-opt-down .dropdown-toggle.btn.show,
.import-opt-down:active{
  background-color: var(--blue-secondary);
  border-color: var(--blue-secondary);
}
.btn-mute{
  height: 36px;
background: var(--white-color) 0% 0% no-repeat padding-box;
border: 1px solid var(--gray-border-shadow);
border-radius: 5px;
font-family: "Raleway-Medium";
font-size:13px;
color: var(--btn-mute-text);
}
.export-opt-down .dropdown-menu.show,.action-opt-down .dropdown-menu.show{
  width: 120px;
  height: 87px;
  background-color: var(--white-color);
  box-shadow: 0px 1px 8px var(--black-border-shadow);
  border-radius: 5px;
}
.export-opt-down li{
  height: 26px;
  border-bottom: 1px solid var(--gray-border-color);
  cursor: pointer;
}
.action-opt-down .btn-style.action-btn{
  width: 100px;
}
.action-opt-down .dropdown-menu.show{
  height: 40px;
}
/* .action-opt-down .dropdown-menu.show .dropdown-item,
.export-opt-down .dropdown-menu.show .dropdown-item{
  padding-top: 0;
} */
.action-opt-down .dropdown-menu.show .dropdown-item:active,
.export-opt-down .dropdown-menu.show .dropdown-item:active{
  background-color: var(--blue-secondary);;
  color: var(--white-color);
}
.action-opt-down .dropdown-item{
  cursor: pointer;
}
.disabled-btn{
  background-color: var(--white-color) !important;
}
.border-dis{
  border-color:  var(--white-color) !important;
}
.disabled{
  pointer-events: none;
  opacity: 0.5;
  cursor: not-allowed;
}
.refreshImg{
  height: 24px;
  width: 24px;
  cursor: pointer;
}
.inci-refresh{
  margin-top: 0.2%;
}
.disabled-image {
  opacity: 0.5;
  pointer-events: none;
}
</style>