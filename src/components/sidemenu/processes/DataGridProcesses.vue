<template>
  <div>
      <ActionsProcess :key="$route.path"
      :itemsPerPage="itemsPerPage" @update:changeItemsPerPage="changeItemsPerPage"
      :searchTerm="searchTerm" @updateSearchTerm="searchTerm=$event"
      :data="data" :selectedItems="selectedItems" :filteredItems="filteredItems"
      @updateDeleteItems="deleteSelected" :isModalOpen="isModalOpen" 
      @showModal="isModalOpen=$event" @updateImportedData="saveUpdatedImportedData"
      @emptySelectedItems="selectedItems = []" :refreshData="refreshData"/>
    <div class="row">
      <div class="col-md-12 table-responsive ">
        <table class="table table-light-custom table-hover text-center mb-1">
          <thead>
            <tr>
              <th v-if="$route.path !== INCIDENTS_PATH">
                <input class="check-all" type="checkbox" v-model="selectAll" @change="selectAllItems" :disabled="data.length < 1">
              </th>
              <th v-if="$route.path === SHOW_DOCUMENTS_PATH"></th>
              <th v-for="{ title, value,width,style } in columns"  :key="title" :width="width" :style="style">
                <div class="d-flex justify-content-center align-items-center gap-1">
                  <span class="segoeui-semibold">{{ title }}</span>
                  <!-- <span :class="sortOrder === 'asc' ? 'caret-up segoeui-semibold' : 'caret-down segoeui-semibold'"></span> -->
                   <div class="d-flex flex-column align-items-center ms-1">
                    <span class="caret-up" :class="{ 'text-primary': sortColumnKey === value && sortOrder === 'asc' }" @click="sortColumn(value, 'asc')" style="cursor: pointer;height: 9px;"></span>
                    <span class="caret-down" :class="{ 'text-primary': sortColumnKey === value && sortOrder === 'desc' }" @click="sortColumn(value, 'desc')" style="cursor: pointer"></span>
                  </div>
                </div>
              </th>
            </tr>
          </thead>
          <span v-if="dataLoading" class="text-dark d-flex align-items-center gap-1 position-sticky start-50 my-2">Loading
            <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
          </span>
          <span v-if="filteredItems.length === 0 && !dataLoading && $route.path !== SHOW_DOCUMENTS_PATH"
             class="text-dark position-sticky start-50 fw-bold text-nowrap segoeui-semibold">No items found.
          </span>
          <span v-if="filteredItems.length === 0 && $route.path === SHOW_DOCUMENTS_PATH  && !dataLoading"
             class="text-dark position-sticky start-50 fw-bold text-nowrap segoeui-semibold">No items found.
          </span>
          <tbody>
            <tr v-for="item in paginatedItems" @contextmenu.prevent="openContextMenu($event, item)" @click="toggleRowSelection(item, $event)"
            :key="item.id" @dblclick="$route.path !== SHOW_DOCUMENTS_PATH ? openModal(item) : null" :class="{ 'table-active': selectedItems.includes(item) }"
            >
              <td v-if="$route.path !== INCIDENTS_PATH">
                <input class="check-item" type="checkbox" v-model="selectedItems" :value="item.id" @change="updateSelectAll">
              </td>
              <td v-if="$route.path === SHOW_DOCUMENTS_PATH" >
                <span class="ms-4" @click="openDocumentModal(item)">
                  <font-awesome-icon icon="fa-regular fa-eye" :data-log="`Viewed record with Message ID: ${item.messageId}`" />
                </span>
              </td>
              <td v-for="column in columns" :key="column.value" :style="column.style">
                <span class="segoeui-regular" :class="{'over-content':column.value === 'errMsg'}">
                <!-- {{ item[column.value] === undefined || item[column.value] === 'undefined' ? '' :  column.value === 'password' ? '*'.repeat(item[column.value].length) :column.value === 'phoneNumber' ? '*'.repeat(item[column.value].length) : item[column.value] }} -->
                  {{
                    column.value === 'encryptionAlgorithm'
                    ? encryptionBackendToLabel[item[column.value]] ?? item[column.value]
                    : column.value === 'sign_Algorithm'
                    ? signBackendToLabel[item[column.value]] ?? item[column.value]
                    
                    :column.value === 'url'  && item.protocolType === 'AS2' ? item.as2Url ?? ''
                    // : column.value === 'port' && item.protocolType === 'AS2' ? item.as2_PORT ?? ''
                    :item[column.value] === undefined || item[column.value] === 'undefined' || item[column.value] === null ? '' 
                    : column.value === 'password' || column.value === 'phoneNumber' ? '*'.repeat((item[column.value] || '').length) 
                    : item[column.value] 
                  }}
                </span>
              </td>
            </tr>
          </tbody>
          <!-- Context Menu -->
          <ul v-if="contextMenu.visible" class="dropdown-menu show" :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px', position: 'absolute' }">
            <li><a class="dropdown-item" @click="handleImport(contextMenu.row)">Import</a></li>
            <!-- Export with submenu -->
            <li class="dropdown-submenu">
              <a class="dropdown-item dropdown-toggle" href="#"  @click.prevent="toggleSubmenu">Export To</a>
              <ul class="dropdown-menu" :class="{ show: submenuOpen }">
                <li><a class="dropdown-item" @click="handleExport('xml', contextMenu.row)">XML</a></li>
                <li><a class="dropdown-item" @click="handleExport('excel', contextMenu.row)">Excel</a></li>
                <li><a class="dropdown-item" @click="handleExport('json', contextMenu.row)">JSON</a></li>
              </ul>
            </li>

            <li><a class="dropdown-item text-danger" @click="deleteSelected(contextMenu.row)">Delete</a></li>
          </ul>
        </table>
      </div>
    </div>
    <!-- <div class="text-center fw-bold segoeui-semibold" v-if="filteredItems.length === 0 && !searchActive && $route.path === SHOW_DOCUMENTS_PATH">
      Press the search button to perform a search
    </div> -->
    <div class="row">
      <div class="col-md-4">
        <div class="text-left my-2 segoeui-regular">
          <span v-if="filteredItems.length > 0">
            Showing {{ startIndex }} - {{ endIndex }} of {{ filteredItems.length }} entries.
          </span>
          <span v-else>
            Showing 0 - 0 of 0 entries.
          </span>
        </div>
      </div>
      <div class="col-md-8" v-if="totalPages !== 0">
        <nav aria-label="Page navigation">
          <ul class="pagination justify-content-end align-items-center">
            <li class="page-item posi-relative" :class="{ 'disabled': currentPage === 1 }">
              <a class="page-link" href="#" @click="changePage(1)">
                <img src="@/assets/integration-img-icons/pagi-chevron-left.png" />
              </a>
            </li>
            <li class="page-item" :class="{ 'disabled': currentPage === 1 }">
              <a class="page-link segoeui-semibold" href="#" @click="changePage(currentPage - 1)">Prev</a>
            </li>
            <li class="page-item" v-for="page in displayedPages" :key="page" :class="{ 'active': page === currentPage }">
              <a class="page-link" href="#" @click="changePage(page)">{{ page }}</a>
            </li>
            <li class="page-item" :class="{ 'disabled': currentPage === totalPages || filteredItems.length === 0 }">
              <a class="page-link segoeui-semibold" href="#" @click="changePage(currentPage + 1)">Next</a>
            </li>
            <li class="page-item" :class="{ 'disabled': currentPage === totalPages || filteredItems.length === 0 }">
              <a class="page-link" href="#" @click="changePage(totalPages)">
                <img src="@/assets/integration-img-icons/pagi-chevron-right.png" />
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
    <AddNewProcessLatest v-if="isModalOpen" :isModalOpen="isModalOpen" :isSaving="isSaving" @save="saveNewData" @close="closeModalAdd" />
    <EditProcess v-if="showEditModal" :selectedItem="selectedRow" @update="updateData" @close="closeModal" :showEditModal="showEditModal" :isSaving="isSaving" />
    <DocumentDetailsModal v-if="showDocumentModal" :selectedItem="selectedRow"
     :showDocumentModal="showDocumentModal"  @close="closeModal"/>
    <ToastAsyncComp v-if="toastOpen" 
    :isToastOpen="toastOpen"
     @closeToast="toastOpen = false"
     :toastTitle="toastTitle"
     :toastSubTitle="toastSubTitle"/>
  </div>
</template>
<script setup>
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faEye } from '@fortawesome/free-regular-svg-icons'
import {faCircleNotch } from '@fortawesome/free-solid-svg-icons'
import { ref, computed, watch,watchEffect,onMounted,onBeforeUnmount } from 'vue';
import {provide } from 'vue';
import AddNewProcessLatest from './modals/AddNewProcessLatest.vue';
import EditProcess from './modals/EditProcess.vue';
import DocumentDetailsModal from './modals/NewDocumentDetailsModal.vue'
import ActionsProcess from './actions/ActionsProcess.vue';
import { useReceiveProcessStore } from '@/store/processes/ReceiveProcessStore';
import { useSplitProcessStore } from '@/store/processes/SplitProcessStore';
import { useRouteProcessStore } from '@/store/processes/RouteProcessStore';
import { useSendProcessStore } from '@/store/processes/SendProcessStore';
import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore';
import { usePartnersStore } from '@/store/partners/PartnersStore';
import { useUsersStore } from '@/store/users/UsersStore';
import { useIncidentsStore } from '@/store/incidents/IncidentsStore'
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
        SHOW_DOCUMENTS_PATH,PARTNERS_PATH,REGISTER_USER_PATH,INCIDENTS_PATH} from '@/routepaths.js';
import {useRoute} from 'vue-router'
import { toast } from 'vue3-toastify';
import { defineAsyncComponent } from 'vue'
import 'vue3-toastify/dist/index.css';
library.add(faEye,faCircleNotch)
const route = useRoute()
const store = ref();
// const { searchActive} = inject('searchTermDropdown')
const selectedItems = ref([]);
const currentPage = ref(1);
const itemsPerPage = ref(10);
const sortOrder = ref('asc');
const searchTerm = ref('');
const selectAll = ref(false)
const showEditModal = ref(false);
const selectedRow = ref(null);
const isModalOpen = ref(false);
const showDocumentModal = ref(false);
const isSaving = ref(false);
const columns = ref('')
const data = ref('')
const dataLoading = ref('')
const counter = ref(''); // Initial counter value for add new data
const importExist = ref({
  isExist:false,
  item:'',
  isoverWrite:false,
  ovrWrite:false,
  fileCheck:false,
  isSupportFormatError:'',
  isPasswordFieldEnable:''
})
const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  row: null
});

const openContextMenu = (event, row) => {
  contextMenu.value = {
    visible: true,
    x: event.pageX,
    y: event.pageY,
    row
  };
};
const closeContextMenu = () => {
  contextMenu.value.visible = false;
};

onMounted(() => {
  window.addEventListener("click", closeContextMenu);
});
onBeforeUnmount(() => {
  window.removeEventListener("click", closeContextMenu);
});

const toggleRowSelection = (item, event) => {
  if (event.ctrlKey || event.metaKey) {
    // Multi-select toggle
    if (selectedItems.value.includes(item)) {
      selectedItems.value = selectedItems.value.filter(i => i !== item);
    } else {
      selectedItems.value.push(item);
    }
  } else {
    // Single select
    if (selectedItems.value.length === 1 && selectedItems.value[0] === item) {
      selectedItems.value = [];
    } else {
      selectedItems.value = [item];
    }
  }
};

const submenuOpen = ref(false);
const toggleSubmenu = () => {
  submenuOpen.value = !submenuOpen.value;
};
const toastOpen = ref(false) 
const toastTitle = ref('') 
const toastSubTitle = ref('') 
// const usersStore = useUsersStore();

// onMounted(() => {
//   const submittedData = usersStore.getSubmittedData();
//   console.log(submittedData,'ssssssssssssssss')
//   if (submittedData) {
//     saveNewData(submittedData);
//   }
// });
// onMounted(() => {
//   const currentRoute = useRoute();
//   if (currentRoute.path.startsWith('/users/all-users')) {
//     const updatedData = usersStore.getUpdatedSubmittedData();
//     const submittedData = usersStore.getSubmittedData();

//     if (updatedData && typeof updatedData === 'object') {
//       updateData(updatedData);
//       // usersStore.updatedData(null);
//       return
//     } else if (submittedData && typeof submittedData === 'object') {
//       saveNewData(submittedData);
//       usersStore.saveSubmittedData(null);
//       return
//     }else{
//       return
//     }
//   }
// });
watchEffect(() => {
  route.path === RECEIVE_PROCESS_PATH ?  store.value =  useReceiveProcessStore() : null;
  route.path === SPLIT_PROCESS_PATH ? store.value = useSplitProcessStore() : null;
  route.path === ROUTE_PROCESS_PATH ? store.value = useRouteProcessStore() : null;
  route.path === SEND_PROCESS_PATH ? store.value = useSendProcessStore() : null;
  route.path === SHOW_DOCUMENTS_PATH ? store.value = useShowDocumentsStore() : null;
  route.path === PARTNERS_PATH ? store.value = usePartnersStore() : null;
  route.path === REGISTER_USER_PATH ? store.value = useUsersStore() : null;
  route.path === INCIDENTS_PATH ? store.value = useIncidentsStore() : null;
  columns.value = store.value.getColumns
  dataLoading.value = store.value.getDataLoad
  data.value = store.value.getData;
 counter.value = data.value.length;
 selectedItems.value=[];
});
onMounted(() => {
  route.path === RECEIVE_PROCESS_PATH ?  store.value.loadData() : null 
  route.path === SEND_PROCESS_PATH ?  store.value.loadData() : null 
  route.path === SPLIT_PROCESS_PATH ?  store.value.loadData() : null 
  route.path === ROUTE_PROCESS_PATH ?  store.value.loadData() : null 
  route.path === REGISTER_USER_PATH ?  store.value.loadData() : null 
  route.path === PARTNERS_PATH ?  store.value.loadData() : null 
  route.path === INCIDENTS_PATH ?  store.value.loadData() : null
  route.path === SHOW_DOCUMENTS_PATH ? store.value.loadData():null
})
watch(currentPage, () => {
  const table = document.querySelector('.table-light-custom');
  if (table) {
    const startPosition = window.pageYOffset;
    const targetPosition = table.getBoundingClientRect().top + window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = 500; // milliseconds
    let startTime = null;

    const animateScroll = (currentTime) => {
      if (startTime === null) {
        startTime = currentTime;
      }

      const timeElapsed = currentTime - startTime;
      const progress = timeElapsed / duration;
      const newPosition = startPosition + (distance * progress);

      if (progress < 1) {
        window.scrollTo(0, newPosition);
        requestAnimationFrame(animateScroll);
      } else {
        window.scrollTo(0, targetPosition);
      }
    };

    requestAnimationFrame(animateScroll);
  }
});
// const totalColumns = computed(() => columns.value.length + 2);
// const sortedItems = computed(() => {
//   const sorted =  [...data.value];
//   sorted.sort((a, b) => {
//     const modifier = sortOrder.value === 'asc' ? 1 : -1;
//     if (a.id < b.id) return -1 * modifier;
//     if (a.id > b.id) return 1 * modifier;
//     return 0;
//   });
//   return sorted;
// });
const sortColumnKey = ref('')
const sortColumn = (column, direction) => {
  sortColumnKey.value = column
  sortOrder.value = direction
}
const sortedItems = computed(() => {
  const sorted = [...data.value]
  const column = sortColumnKey.value
  const direction = sortOrder.value
  const modifier = direction === 'asc' ? 1 : -1

  sorted.sort((a, b) => {
    let aVal = a[column] ?? ''
    let bVal = b[column] ?? ''

    // Handle numbers
    const aNum = Number(aVal)
    const bNum = Number(bVal)
    if (!isNaN(aNum) && !isNaN(bNum)) {
      return (aNum - bNum) * modifier
    }

    // Handle strings/dates
    if (aVal < bVal) return -1 * modifier
    if (aVal > bVal) return 1 * modifier
    return 0
  })

  return sorted
})

const filteredItems = computed(()=>{
  return sortedItems.value
})

const paginatedItems = computed(() => {
  const startIndex = (Number(currentPage.value - 1)) * Number(itemsPerPage.value);
  const endIndex = Number(startIndex) + Number(itemsPerPage.value); 
  return filteredItems.value.slice(startIndex, endIndex);
});
const totalPages = computed(() => Math.ceil(filteredItems.value.length / itemsPerPage.value));
// Calculate the range of displayed page numbers based on the current page and total pages
const displayedPages = computed(() => {
  const maxDisplay = 5; // Maximum number of pages to display
  const pages = [];

  // Calculate the start and end page numbers for the range
  let startPage = Math.max(currentPage.value - Math.floor(maxDisplay / 2), 1);
  let endPage = Math.min(startPage + maxDisplay - 1, totalPages.value);

  // Adjust the start page if the end page is at the maximum
  if (endPage === totalPages.value) {
    startPage = Math.max(endPage - maxDisplay + 1, 1);
  }

  // Create the range of displayed page numbers
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return pages;
});

const startIndex = computed(() => {
  if (filteredItems.value.length === 0 || paginatedItems.value.length === 0) return 0;
  return (currentPage.value - 1) * itemsPerPage.value + 1;
});

const endIndex = computed(() => {
  if (filteredItems.value.length === 0 || paginatedItems.value.length === 0) return 0;
  const lastIndex = currentPage.value * itemsPerPage.value;
  return Math.min(lastIndex, filteredItems.value.length);
});
const updateSelectAll = () => {
  if (selectedItems.value.length === filteredItems.value.length) {
    selectAll.value = true;
  } else {
    selectAll.value = false;
  }
};

watch(selectedItems, (newValue) => {
  console.log('newValue-watch', newValue)
  updateSelectAll();
});

watch([startIndex,endIndex],()=>{
  console.log(paginatedItems.value,'2');
  if(paginatedItems.value.length === 0 && currentPage.value !== 0 && filteredItems.value.length !==0){
    return currentPage.value--
  }else{
    return 0
  }
})
watch(filteredItems,()=>{
  if(paginatedItems.value.length === 0 && currentPage.value !== 0 && filteredItems.value.length !==0){
    return currentPage.value = 1
  }else{
    return 0
  }
})
const selectAllItems = () => {
  if (selectAll.value) {
    selectedItems.value = filteredItems.value.map((item) => item.id);
  } else {
    selectedItems.value = [];
  }
};
const changeItemsPerPage = (updatedItemsPerPage) => {
  currentPage.value = 1;
  itemsPerPage.value = updatedItemsPerPage
};

// const sortColumn = (column) => {
//   console.log('column', column)
//   sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
//   sortedItems.value.sort((a, b) => {
//     const modifier = sortOrder.value === 'asc' ? 1 : -1;
//     if (a[column] < b[column]) return -1 * modifier;
//     if (a[column] > b[column]) return 1 * modifier;
//     return 0;
//   });
//   sortedItems.value.sort((a, b) => {
//     const modifier = sortOrder.value === 'asc' ? 1 : -1;
//     return (Number(a[column]) - Number(b[column])) * modifier;
//   });
// };
const changePage = (page) => {
  currentPage.value = page;
};
// Toast Modal
const ToastAsyncComp = defineAsyncComponent(() =>
  import('@/components/sidemenu/processes/modals/ToastModal.vue')
)

//save new data(add new data)
const saveNewData = (newData) => {
  // Prevent multiple clicks
  if (isSaving.value) return;
  
  isSaving.value = true;
  console.log(newData)
  // const newItem = { id: generateUniqueId(), ...newData };
  const newItem = { id: generateUniqueId(), ...newData };
  const duplicateCheckProps =
    route.path === RECEIVE_PROCESS_PATH
      ? ['url', 'port', 'userName', 'protocolType','organizationId' ]
      : route.path === SEND_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'protocolChannel','EightyBitRequired','batchOutputFlag','organizationId']
      : route.path === SPLIT_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'splitRequired','organizationId']
      : route.path === ROUTE_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'mapName','organizationId']
      : route.path === PARTNERS_PATH
      ? ['partner_GSId','email']
      : route.path === REGISTER_USER_PATH
      ? ['userId','email']
      : route.path === INCIDENTS_PATH
      ? ['subject']
      : [];
    if (duplicateCheckProps.length > 0) {
      const isDuplicate = data.value.some((existing) => {
        // console.log('existing',existing)
        console.log('existing:', existing);
        console.log('newItem:', newItem);
        if (route.path === REGISTER_USER_PATH) {
          return (
            existing.userId.toLowerCase() === newItem.userId.toLowerCase() ||
            existing.email.toLowerCase() === newItem.email.toLowerCase()
          );
        } else if(route.path === PARTNERS_PATH){
            return(
              existing.partner_GSId.toLowerCase() === newItem.partner_GSId.toLowerCase()||
              existing.email.toLowerCase() === newItem.email.toLowerCase()
            );
        }else {
          // return duplicateCheckProps.every((prop) => existing[prop].toLowerCase() === newItem[prop].toLowerCase());
          return duplicateCheckProps.every((prop) => {
            if (!existing[prop] || !newItem[prop]) return false;
            return existing[prop].toLowerCase() === newItem[prop].toLowerCase();
          });
        }
      });
      console.log('isDuplicate',isDuplicate)
      if(!isDuplicate){
        // store.value.addNewData(newItem)        
        store.value.addNewData(newItem)
        .then((res) => {
          if(route.path !== REGISTER_USER_PATH && route.path !== PARTNERS_PATH){
            if(res.name !== "AxiosError"){
            console.log('New item added:', newItem);
              toastOpen.value = true;
              toastTitle.value = "Added successfully"
              toastSubTitle.value = ""
            closeModalAdd();
            }
          }
          // else if(route.path === PARTNERS_PATH){
          //   if(res.data === false){
          //     console.log('New item added:', newItem);
          //     toastOpen.value = true;
          //     toastTitle.value = "Added successfully"
          //     toastSubTitle.value = ""
          //     closeModalAdd();
          //   }else{
          //     toastOpen.value = true;
          //     toastTitle.value = "Details Already Exists."
          //     toastSubTitle.value = ""
          //   }
          //   }
          // }
          // else{
          //     toastOpen.value = true;
          //     toastTitle.value = "Added successfully"
          //     toastSubTitle.value = ""
          //     closeModalAdd();
          //   }
        })
        .catch((error) => {
          console.error('Error adding new item:', error);
          toast.warning("Error adding new item!", {
              autoClose: 1500,
            });
          // toastOpen.value = true;
          // toastTitle.value = "Error adding new item!"
          // toastSubTitle.value = ""
        })
        .finally(() => {
          isSaving.value = false;
        });
      }
      else {
      // Handle case when duplicate is found
      toastOpen.value = true;
      toastTitle.value = "Details Already Exists."
      toastSubTitle.value = ""
      isSaving.value = false;
    }
      // else{
      //   console.log('existed',)
      //   // alert('already existed')
      //   toastOpen.value = true;
      //   toastTitle.value = route.path === REGISTER_USER_PATH 
      //   ? "User ID Already Existed" 
      //   : route.path === REGISTER_USER_PATH 
      //   ? "Partner Already Existed"
      //   : "Details Already Existed"
      //   toastSubTitle.value = ""
      // }
    }else {
    console.log('Invalid route path');
    isSaving.value = false;
  }
};
const saveUpdatedImportedData = (importedData) => {
    importedData.data.forEach(item => {
        let existingItem = false;
        let fileCheck;
        const propertyName = "password";
        switch (route.path) {
            case RECEIVE_PROCESS_PATH: 
                if(item.url && item.userName && item.port){  
                  console.log('item password',item.password)            
                  if(item.password === '' || item.password === undefined || !(propertyName in item)){
                    importExist.value.isPasswordFieldEnable = 'Please add "password" field in the file'
                    return;
                  }
                }
              existingItem = data.value.some(existing =>
                    existing.url === item.url && existing.port === item.port && existing.userName === item.userName && existing.protocolType === item.protocolType
                ); 
                item.url && item.userName && item.port && item.protocolType && item.password ? fileCheck = true : fileCheck = false
               break;

            case SPLIT_PROCESS_PATH:
                existingItem = data.value.some(existing =>
                    existing.sender === item.sender && existing.receiver === item.receiver &&
                    existing.messageType === item.messageType && existing.transactionType === item.transactionType &&
                    existing.splitRequired === item.splitRequired
                );
                item.splitRequired && item.sender && item.receiver && item.messageType && item.transactionType ? fileCheck = true : fileCheck = false;
                break;

            case ROUTE_PROCESS_PATH:
                existingItem = data.value.some(existing =>
                    existing.sender === item.sender && existing.receiver === item.receiver &&
                    existing.messageType === item.messageType && existing.transactionType === item.transactionType.toString() &&
                    existing.mapName === item.mapName
                );
                item.mapName &&  item.sender && item.receiver && item.messageType && item.transactionType ? fileCheck = true : fileCheck = false;
                break;

            case SEND_PROCESS_PATH:
                existingItem = data.value.some(existing =>
                    existing.sender === item.sender && existing.receiver === item.receiver &&
                    existing.messageType === item.messageType && existing.transactionType === item.transactionType.toString() &&
                    existing.protocolChannel === item.protocolChannel && existing.EightyBitRequired === item.EightyBitRequired &&
                    existing.batchOutputFlag === item.batchOutputFlag
                );
                item.sender && item.receiver && item.messageType && item.transactionType && item.protocolChannel 
                && item.EightyBitRequired && item.batchOutputFlag ? fileCheck = true : fileCheck = false;
                break;

            case PARTNERS_PATH:
                existingItem = data.value.some(existing =>
                  existing.partner_GSId === item.partner_GSId
                );
                item.PartnerName && item.partner_GSId && item.address && item.phoneNumber && item.email 
                ? fileCheck = true : fileCheck = false;
                break;
        }
        console.log('existingItem',existingItem)
        console.log('file check',fileCheck)
        if (fileCheck && existingItem) {
            importExist.value.isExist = true;
            importExist.value.isoverWrite = true;
            importExist.value.item = item;
            if (importExist.value.ovrWrite) {
                store.value.updatedData(item)
                .then(() => {
                  console.log('New item Imported:', item);
                  // toast.success("Imported successfully!", {
                  //     autoClose: 3000,
                  //   });                    
              toastOpen.value = true;
              toastTitle.value = "Imported successfully"
              toastSubTitle.value = ""
                  closeModalAdd();
                })
                .catch((error) => {
                  console.error('Error Importing item:', error);
                  toast.warning("Error Importing item!", {
                      autoClose: 3000,
                    });
                });
                importedData.closeImportModal();
            }
        } else if (fileCheck && !existingItem) {
            store.value.addNewData(item)
            .then(() => {
                  console.log('New item Imported:', item);
                  // toast.success("Imported successfully!", {
                  //     autoClose: 3000,
                  //   });
                    toastOpen.value = true;
                    toastTitle.value = "Imported successfully"
                    toastSubTitle.value = ""
                  closeModalAdd();
                })
                .catch((error) => {
                  console.error('Error Importing item:', error);
                  toast.warning("Error Importing item!", {
                      autoClose: 1500,
                    });
                });
            importedData.closeImportModal();
        } else if (!fileCheck) {
            importExist.value.fileCheck = true;
        }
    });
};
const importExistType = ()=>{
  importExist.value.isExist = false
  importExist.value.isoverWrite = false
  importExist.value.ovrWrite = false
  importExist.value.fileCheck = false
  importExist.value.isSupportFormatError = ''
  importExist.value.isPasswordFieldEnable = ''
}
provide('isImportExist',{importExist,importExistType})
//update
const updateData = (updatedItem) => {
  // Prevent multiple clicks
  if (isSaving.value) return;
  
  isSaving.value = true;
  console.log(updatedItem)
  // const newItem = { id: generateUniqueId(), ...newData };
  const newItem = { id: generateUniqueId(), ...updatedItem };
  const duplicateCheckProps =
    route.path === RECEIVE_PROCESS_PATH
      ? [ 'url', 'port', 'userName','protocolType','organizationId' ]
      : route.path === SEND_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'protocolChannel','EightyBitRequired','batchOutputFlag','organizationId']
      : route.path === SPLIT_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'splitRequired','organizationId']
      : route.path === ROUTE_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'mapName','organizationId']
      : route.path === PARTNERS_PATH
      ? ['PartnerName', 'partner_GSId','organizationId']
      : route.path === REGISTER_USER_PATH
      ? ['userId','organizationId']
      : route.path === INCIDENTS_PATH
      ? ['subject']
      : [];
    if (duplicateCheckProps.length > 0) {
      const isDuplicate = data.value.some((existing) => {
        console.log('existing:', existing);
        console.log('newItem:', newItem);
         return duplicateCheckProps.every((prop) => {
        const existingVal = existing[prop];
        const newVal = newItem[prop];

        // If the property is required (in duplicateCheckProps), and any value is null → treat as mismatch (fail)
        if (existingVal == null || newVal == null) return false;

        // Safe case-insensitive comparison
        return String(existingVal).toLowerCase() === String(newVal).toLowerCase();
      }) && existing.id !== newItem.id;
      });
      console.log('isDuplicate',isDuplicate)

      if(!isDuplicate){
      store.value.updatedData(updatedItem)
      .then(() => {
          console.log('updatedItem:', updatedItem);
          // toast.success("Updated  successfully! Click on Search to see the results", {
          //   position: 'top-right',
          //   autoClose: 3000,
          //   });
          toastOpen.value = true;
          toastTitle.value = "Updated successfully"
          // toastSubTitle.value = route.path !== REGISTER_USER_PATH && route.path !== PARTNERS_PATH
          // ? "Click on search to see the results" : null
        closeModal();
        })
      
        .catch((error) => {
          console.error('Error Updating item:', error);
          toast.warning("Error Updating item!", {
              autoClose: 1500,
            });
        })
        .finally(() => {
          isSaving.value = false;
        });
      }else {
      // Handle case when duplicate is found
      toastOpen.value = true;
      toastTitle.value = "Details Already Exists."
      toastSubTitle.value = ""
      isSaving.value = false;
    } }else {
    console.log('Invalid route path');
    isSaving.value = false;
  }
};


// delete data
const deleteSelected = () => {
  if (selectedItems.value.length === 0) {
    alert('Please select at least one record');
  } else {
    store.value.deleteData(selectedItems.value)
      .then(() => {
        console.log('Deleted items:', selectedItems.value);
        toastOpen.value = true;
        toastTitle.value = "Deleted successfully";
        
        closeModal();
        store.value.loadData();

        // clear selection after delete
        selectedItems.value = [];
      })
      .catch((error) => {
        console.error('Error deleting item:', error);
        toast.warning("Error deleting item!", { autoClose: 1500 });
      });
  }
};


const generateUniqueId = () => {
  counter.value++; // Increment the counter
  return `${counter.value}`; // Return the generated ID
};

// open modal - Edit Modal
const openModal = (item) => {
  console.log(route.path,'path')
  if (hasWriteAccess.value) {
    selectedRow.value = { ...item };   
  showEditModal.value = true;
  
  // const user_roleType = ref(JSON.parse(sessionStorage.getItem('user_info')))
  // console.log(user_roleType.value.roleType,'role')
  // user_roleType.value.roleType !== 'admin' ? showEditModal.value = false : showEditModal.value = true;
  // route.path === PARTNERS_PATH  ? showEditModal.value = true : showEditModal.value = false;
  // route.path === RECEIVE_PROCESS_PATH  ? showEditModal.value = true : showEditModal.value = false;
  }else{
    return
    // toast.warning('You donot have permission to write','warning',{autoClose: 1500})
  }
};
// open document modal
const openDocumentModal = (item) => {
  if (hasWriteAccess.value) {
  selectedRow.value = { ...item }; 
  showDocumentModal.value = true;
  // const user_roleType = ref(JSON.parse(sessionStorage.getItem('user_info')))
  // user_roleType.value.roleType !== 'supportRole' ? showDocumentModal.value = true : showDocumentModal.value = false;
  }
  else{
    return
  }
};

const closeModal = () => {
  selectedRow.value = null;
  route.path === SHOW_DOCUMENTS_PATH ? showDocumentModal.value = false : showEditModal.value = false
};

const closeModalAdd = () => {
  isModalOpen.value = false;
  store.value.loadData();
};
const refreshData = () => {
  store.value.loadData();
};
const screensAccess = ref(JSON.parse(sessionStorage.getItem('user_info')));

const currentScreen = computed(() => {
  if (route.path === PARTNERS_PATH) return 'partners';
  if (route.path === INCIDENTS_PATH) return 'incidents';
  if(route.path=== RECEIVE_PROCESS_PATH ) return 'source';
  if(route.path===  ROUTE_PROCESS_PATH ) return 'translate';
  if(route.path=== SPLIT_PROCESS_PATH ) return 'manipulate';
  if(route.path=== SEND_PROCESS_PATH ) return 'destination';
  if(route.path=== SHOW_DOCUMENTS_PATH ) return 'showDocuments';
  // if(path=== TRANSACTION_REPORT_PATH ) return 'transactionReport';
  // if(path=== CUSTOMER_REPORT_PATH ) return 'customerReport';
  if(route.path=== REGISTER_USER_PATH ) return 'users';
  // if(path=== ROLES_PATH ) return 'roles';
  if(route.path === INCIDENTS_PATH) return 'incidents';
  return null;
});

const hasWriteAccess = computed(() => {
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
    return Object.values(access).includes('Write');
  } else {
    return access.includes('Write');
  }
});
const encryptionBackendToLabel = {
  AES128_CBC: 'AES with 128-bit key',
  AES192_CBC: 'AES with 192-bit key',
  AES256_CBC: 'AES with 256-bit key',
  DES_EDE3_CBC: 'Triple DES'
};

const signBackendToLabel = {
  'SHA1withRSA': 'SHA1withRSA (legacy)',
  'SHA224withRSA': 'SHA224withRSA',
  'SHA256withRSA': 'SHA256withRSA (commonly used)',
  'SHA384withRSA': 'SHA384withRSA',
  'SHA512withRSA': 'SHA512withRSA (high security)',
  'NA': 'NA'
};
</script>
<style scoped>
@import "@/assets/styles/variables.css";
.selected-row {
  background-color: lightblue;
}
.caret-up:before {
  content: '^';
}

.caret-down:before {
  content: 'v';
}
/* .page-item{
  border: 1px solid var(--dark-color);
} */
.disabled>.page-link{
  color:var(--disabled-color)
}

.page-link{
  color: var(--dark-color);
  font-family: 'SegoeUI-Regular';  
  border: none !important;
}
.page-link:focus{
  background-color: none;
  box-shadow: none;
}
.active>.page-link{
  background-color: transparent;
  /* border: 1px solid var(--dark-color); */
  color: var(--dark-color);
  font-family: "SegoeUI-Bold";
  font-size: 14px;
}
.page-item.disabled{
  cursor: not-allowed;
}
.page-item.posi-relative{
  position: relative; 
    left: 8px; 
    top: -1px; 
}
/* .over-content{
  width:100px;
  height:40px;
  display: inline-block;
} */
.table-light-custom thead{
  background-color: var(--disabled-bg-color);
}
.table-light-custom tbody tr:nth-child(even) {
  background-color: var(--gray-border-shadow);
}
.table-light-custom tbody tr:nth-child(odd) {
  background-color: var(--white-color);
}
.table-light-custom {
      border-collapse: separate; /* Use 'separate' to enable border-spacing */
      border-spacing: 0 15px; /* 10px margin after each border */
}
.table-light-custom td {
      border: 1px solid var(--table-td-border); /* Add border to cells */
      padding: 10px; /* Add padding to cells for spacing */
  }
  .table-light-custom td:not(:first-child) {
      border-left: none !important /* Add border to cells */
  }
  .table-light-custom td:first-child {
    border-top-left-radius: 5px;
    border-bottom-left-radius: 5px;
  }
  .table-light-custom td:last-child {
    border-top-right-radius: 5px;
    border-bottom-right-radius: 5px;
  }
  .table-light-custom td:not(:last-child) {
    border-right: none !important /* Add border to cells */
}
.table-light-custom thead th,.table-light-custom tbody tr{
  position: relative;
}
.table-light-custom thead .check-all{
    width: 15px;
    height: 15px;
    background: var(--white-color) 0% 0% no-repeat padding-box;
    border: 1px solid var(--checkbox-border);
    border-radius: 3px;
    position: absolute;
    bottom: 10px;
    left: 10px;
}
.table-light-custom tbody .check-item{
  width: 15px;
    height: 15px;
    background: var(--white-color) 0% 0% no-repeat padding-box;
    border: 1px solid var(--checkbox-border);
    border-radius: 3px;
    position: absolute;
    bottom: 15px;
    left: 10px;
}
tr.table-active {
  background-color: #dbeafe !important; /* Tailwind's light-blue-100 */
}
.dropdown-submenu {
  position: relative;
}

.dropdown-submenu .dropdown-menu {
  top: 0;
  left: 100%;
  margin-top: -1px;
}
</style>