<template>
  <div class="container-fluid">
   
    <div class="card-box">
      
       <div class="currentTabTitle mb-2 " style="border-bottom: 1px solid #dee2e6; padding-bottom: 5px;">Mappings</div>
       <!-- <div class="row align-items-center" style="border-bottom: 1px solid #dee2e6; padding-bottom: 8px;"></div> -->
        <div class="card">
<div class="table-wrapper" style="position: relative;">
         <div class="add-icon-container">
          <span class="tooltip-host left-tooltip" data-tooltip="Upload">
            <img src="@/assets/newIcons/upload.png" alt="Upload" class="add-icon" @click="openImportModal()" />
          </span>
        </div>
        <div class="table-container" :style="{ minHeight: dataLoading ? '100px' : '' }">
          <!-- Table Header -->
          <div class="table-row table-header px-2">
            <div class="table-cell table-header-cell" v-for="(col, colIndex) in visibleColumns" :key="col.value"
              @contextmenu.prevent="handleHeaderRightClick($event)" :data-col-index="colIndex"
              :style="{ minWidth: '150px', position: 'relative' }">
              <span class="header-title" @click.stop>
                {{ col.title }}

                <!-- Only show filter icon for Status column -->
                <span v-if="col.value === 'status'" class="status-filter">
                  <img src="@/assets/newIcons/down-arrow.png" alt="filter" class="filter-icon"
                    @click.stop="toggleStatusMenu($event, col.value)" />
                </span>
              </span>
            </div>
          </div>

          <!-- Dropdown menu for Status filter -->
          <div v-if="showStatusMenu" class="status-dropdown" :style="{ top: dropdownTop + 'px', left: dropdownLeft + 'px' }">
            <div v-for="option in statusOptions" :key="option" class="dropdown-item"
              @click="applyStatusFilter(option, filterColumn)">
              {{ option }}
            </div>
          </div>
           <span v-if="dataLoading" class="text-dark d-flex  gap-1 justify-content-center align-items-center  start-50 my-2">Loading
              <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
            </span>
            <span v-if="data.length === 0 && !dataLoading"
              class="text-dark d-flex fw-bold text-nowrap segoeui-semibold justify-content-center pt-5">No items found.
            </span>


          <!-- Table Body -->
          <div class="tablebody-scroll" v-if="!dataLoading">
            <div class="table-row px-2" v-for="(item, index) in filteredData" :key="index"
              @mousedown="startDrag(item, $event)" @mouseenter="dragOver(item)" @mouseup="endDrag(item, $event)">

              <div class="table-cell" v-for="col in visibleColumns" :key="col.value">
                <template v-if="col.value === 'inputMrsFilePath' || col.value === 'updatedMrsFilePath'">
                  <span class="tooltip-host right-tooltip" data-tooltip="Download">
                    <font-awesome-icon icon="fa-solid fa-download"
                      :data-log="`Downloaded the MRS File: ${item[col.value]}`" class="download-icon me-3"
                      @click="downloadMrsFile(item, col.value)" />
                  </span>
                  <!-- <font-awesome-icon icon="fa-regular fa-eye" :data-log="`Viewed the MRS File: ${item[col.value]}`"
                    class="eye-icon" @click="openModal(item[col.value])" /> -->
                </template>
                <template v-else>
                  {{ item[col.value] || '-' }}
                </template>

              </div>
            </div>
          </div>
        </div>

      </div>
     
        <!-- Column Selector Popup (only for ShowDocumentsPath) -->
      <div v-if="showColumnPopup" class="dropdown-menu show custom-column-popup"
        :style="{ top: popupY + 'px', left: popupX + 'px', position: 'fixed', zIndex: 9999, overflowY: 'auto' }">
        <div v-for="(cols, category) in groupedColumns" :key="category" class="mb-2">
          <div class="dropdown-header">{{ category }}</div>
          <div v-for="col in cols" :key="col.value"
            class="dropdown-item customColumnDropdownItems d-flex align-items-center justify-content-between"
            @click="toggleColumn(col.value)">
            <label class="mb-0">{{ col.title }}</label>
            <img :src="selectedColumnValues.includes(col.value)
              ? require('@/assets/newIcons/checkedcolumn-img.png')
              : require('@/assets/newIcons/uncheckedcolumn-img.png')" width="18" height="18" />
          </div>
        </div>

      </div>
      <MappingUpload v-if="showUploadMoadal" :showUploadMoadal="showUploadMoadal" @close="closeUploadModal" />
      <ViewDynamicMappingModal v-if="showViewModal" @close="closeModal" :showViewModal="showViewModal"
        :fileData="fileContent.fileData" :originalFileName="fileNameContent" />
        </div>
    </div>
      <!-- <div class="mb-1">
        <marquee scrollamount="6" style="width: 95%;">
          <span class="scorable scroll-content">Please check the rule_set for MRS file before uploading the file</span>
        </marquee>
        <a :href="xlsxSource" download="RuleSet-for-MRS.xlsx" style="width: 20%;">
          <button class="btn btn-secondary" title="Download"><font-awesome-icon icon="fa-solid fa-download" /></button>
        </a>
      </div> -->
      <!-- File upload section -->
      <!-- <div class="file-upload row">
        <div class="col-3 uploadText">Please upload MRS file</div>
        <div class="col-5">
          <input type="file" class="form-control segoeui-regular" @change="(e) => handleFileUpload(e, 'mrs')"
            placeholder="Please upload MRS file">
        </div>
      </div>
      <div class="file-upload row">
        <div class="col-3 uploadText">Please Upload Input File</div>
        <div class="col-5">
          <input type="file" class="form-control segoeui-regular" @change="(e) => handleFileUpload(e, 'input')"
            placeholder="Please upload MRS file">
        </div>
      </div>
      <div class="file-upload row">
        <div class="col-3 uploadText">Please Upload Output File</div>
        <div class="col-5">
          <input type="file" class="form-control segoeui-regular" @change="(e) => handleFileUpload(e, 'output')"
            placeholder="Please upload MRS file">
        </div>
      </div>

      <-- Submit button --
      <div class="submit-btn"><span class="form-control btn" @click="submitFile" :disabled="!canSubmit"
          :class="{ 'disabled-submit': !canSubmit, 'disabled-cursor': !canSubmit }">Submit</span></div> -->

      <!-- File table section (shown only after file is uploaded) -->
      <!-- <div class="row">
        <div  class=" col-md-12 table-responsive">
          <table v-if="mappedData.length>0" class="table table-light-custom table-hover text-center mb-1">
            <thead>
              <tr>
                <th v-for="{ title,width,style } in columns" :key="title" :width="width" :style="style">
                  <div class="d-flex justify-content-center align-items-center gap-1">
                    <span class="segoeui-semibold">{{ title }}</span>
                    <span :class="sortOrder === 'asc' ? 'caret-up segoeui-semibold' : 'caret-down segoeui-semibold'"></span>
                  </div>
                </th>
              </tr>
            </thead>
            <span v-if="dataLoading" class="text-dark d-flex align-items-center gap-1 position-sticky start-50 my-2">Loading
              <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
            </span>
            <span v-if="data.length === 0 "
              class="text-dark position-sticky start-50 fw-bold text-nowrap segoeui-semibold">No items found.
            </span>
            <span v-if="data.length === 0 && !dataLoading"
              class="text-dark position-sticky start-50 fw-bold text-nowrap segoeui-semibold">No items found.
            </span>
            <tbody>
              <tr v-for="(item, index) in mappedData" :key="index">
                <td v-for="col in columns" :key="col.value" class="segoeui-regular text-center">
                  <template v-if="col.value === 'inputMrsFilePath' || col.value === 'updatedMrsFilePath'">
                    <font-awesome-icon icon="fa-solid fa-download" :data-log="`Downloaded the MRS File: ${item[col.value]}`" class="download-icon me-3" @click="downloadMrsFile(item[col.value])"/>
                    <font-awesome-icon icon="fa-regular fa-eye" :data-log="`Viewed the MRS File: ${item[col.value]}`" class="eye-icon" @click="openModal(item[col.value])"/>
                  </template>
<template v-else>
                    {{ item[col.value] || '-' }}
                  </template>
</td>
</tr>
</tbody>
</table>
</div>
</div> -->

 
</div>
</template>


<script setup>
import { ref, computed, onMounted, watchEffect, watch,onBeforeUnmount } from 'vue';
// import * as XLSX from 'xlsx';
// import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
// import axios from 'axios';
import ViewDynamicMappingModal from './processes/modals/ViewDynamicMappingModal.vue';
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faEye } from '@fortawesome/free-regular-svg-icons'
import { faCircleNotch } from '@fortawesome/free-solid-svg-icons'
import { faDownload } from '@fortawesome/free-solid-svg-icons'; // Import the download icon
// import ruleSetFile from '@/assets/mrs-rules/RuleSet-for-MRS.xlsx';
import { useDynamicMappingStore } from '@/store/dynamicMapping/DynamicMappingStore'
import { storeToRefs } from 'pinia';
const store = useDynamicMappingStore();

import MappingUpload from './processes/modals/MappingUpload.vue';
// const xlsxSource = ref(ruleSetFile);
library.add(faEye, faDownload, faCircleNotch)
// const mrsFile = ref(null);
// const inputFile = ref(null);
// const outputFile = ref(null);
// const isTested = ref(false);
// const isSubmitted = ref(false);
const showViewModal = ref(false);
const showUploadMoadal = ref(false);
// const canSubmit = computed(() => mrsFile.value && inputFile.value && outputFile.value);
const columns = ref('')
const dataLoading = ref('')
const data = ref('')
const closeModal = () => {
  showViewModal.value = false;
};
const { visibleColumns } = storeToRefs(store)

const showColumnPopup = ref(false)
const popupX = ref(0)
const popupY = ref(0)
const selectedColumnValues = ref([])
const handleClickOutsideStatus = (event) => {
  const dropdown = document.querySelector(".status-dropdown");
  if (dropdown && !dropdown.contains(event.target)) {
    showStatusMenu.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutsideStatus);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutsideStatus);
});

// Right-click handler
const handleHeaderRightClick = (event) => {
  openColumnPopup(event)
}

// Open popup and sync selected columns
const openColumnPopup = (event) => {
  popupX.value = event.clientX
  popupY.value = event.clientY
  showColumnPopup.value = true

  // ✅ Use storeToRefs correctly
  selectedColumnValues.value = visibleColumns.value.map(col => col.value)
}

// Toggle column selection
const toggleColumn = (colValue) => {
  const index = selectedColumnValues.value.indexOf(colValue)
  if (index === -1) {
    selectedColumnValues.value.push(colValue)
  } else {
    selectedColumnValues.value.splice(index, 1)
  }
}

// Apply changes whenever selectedColumnValues updates
watch(selectedColumnValues, (newVal) => {
  store.setVisibleColumns(newVal)
}, { deep: true })

// Group columns by category
const groupedColumns = computed(() => {
  const groups = {}
  store.allColumns.forEach(col => {
    if (!groups[col.category]) groups[col.category] = []
    groups[col.category].push(col)
  })
  return groups
})
const statusOptions = ref(["All", "Processing", "Completed"]);
const showStatusMenu = ref(false);
const filterColumn = ref(null);
const selectedStatus = ref({
  status: "All" // default value for the "status" column
});

const dropdownTop = ref(0);
const dropdownLeft = ref(0);

const toggleStatusMenu = (event, column) => {
  event.stopPropagation();
  showStatusMenu.value = !showStatusMenu.value;
  filterColumn.value = column;
  dropdownTop.value = event.clientY + 20;
  dropdownLeft.value = event.clientX - 50;
};

const applyStatusFilter = (status, column) => {
  selectedStatus.value[column] = status;
  showStatusMenu.value = false;
};


// Example usage with dynamic table data
const filteredData = computed(() => {
  return mappedData.value.filter(item => {
    for (const column in selectedStatus.value) {
      const filterVal = selectedStatus.value[column];
      if (
        filterVal &&
        filterVal !== "All" &&
        String(item[column]).toLowerCase() !== filterVal.toLowerCase()
      ) {
        return false;
      }
    }
    return true;
  });
});


// const setStatusFilter = (val) => {
//   statusFilter.value = val;
//   showStatusMenu.value = false; // close menu after selection
// };
const closeUploadModal = () => {
  showUploadMoadal.value = false;
};
const mappedData = computed(() => store.getData);
watchEffect(() => {
  columns.value = store.getColumns
  dataLoading.value = store.getDataLoad
  data.value = store.getData;
})
// Handle file upload
// const handleFileUpload = (event, type) => {
//   const uploadedFile = event.target.files[0];
//   // Check if a file is selected before proceeding
//   if (!uploadedFile) {
//     console.warn('No file selected for upload.');
//     return;
//   }
//   // Define allowed file extensions based on the input type
//   let allowedExtensions = [];
//   if (type === 'mrs') {
//     allowedExtensions = ['xlsx'];
//   } else if (type === 'input' || type === 'output') {
//     allowedExtensions = ['xlsx', 'csv', 'txt'];
//   }
//   // Extract file extension
//   const fileExtension = uploadedFile.name.split('.').pop().toLowerCase();
//   // Validate file extension after upload
//   if (!allowedExtensions.includes(fileExtension)) {
//     toast.error(`Invalid file format. Please upload a valid ${allowedExtensions.join(', ')} file.`, {
//       position: 'top-right',
//       autoClose: 1500,
//     });
//     // Clear the input field value to prevent binding the invalid file
//     event.target.value = '';
//     return;
//   }
//   if (type === 'mrs') {
//     mrsFile.value = uploadedFile;
//   } else if (type === 'input') {
//     inputFile.value = uploadedFile;
//   } else if (type === 'output') {
//     outputFile.value = uploadedFile;
//   }
//   console.log(`${type} file uploaded:`, uploadedFile);
//   isTested.value = false;
//   isSubmitted.value = false;  // Reset testing state
//   // readFile(uploadedFile); // Read the uploaded file
// };

onMounted(() => {
  store.resetToDefault();
  data.value = store.loadData()
  console.log(data.value, 'retrievedata')
})

// Submit file and enable table
// const submitFile = (newData) => {
//   console.log(newData, 'ddddddddddddddd')
//   const newItem = ref({
//     mrsFileName: mrsFile.value.name,
//     inputFileName: inputFile.value.name,
//     outputFileName: outputFile.value.name,
//     mrsFile: mrsFile.value,
//     inputFile: inputFile.value,
//     outputFile: outputFile.value,
//     status: 'pending',
//   });
//   console.log(newItem, 'iiiiiiiiiiiiiiiiii')
//   if (!mrsFile.value || !inputFile.value || !outputFile.value) {
//     isSubmitted.value = false;
//     return
//   }
//   isSubmitted.value = true;
//   store.getTokenAndSubmitFiles(newItem.value)
// };

const fileContent = ref({ fileData: [] });
console.log(fileContent, 'fffffffffccccccccccccccccccc')
const fileNameContent = ref("");
const openImportModal = () => {
  showUploadMoadal.value = true;
}
// fun for opening the fileData modal popup 
// const openModal = async (path) => {
//   try {
//     // Get the blob token
//     const tokenResponse = await fetch('https://dexa.archents.com/api/commonChannel/retrieveToken');
//     const tokenData = await tokenResponse.json();
//     // Fetch the Excel file as a Blob
//     const headers = {
//       Authorization: tokenData.token,
//       'x-ms-version': '2023-01-03'
//     };
//     const fileResponse = await fetch(path, { headers });
//     if (fileResponse?.status !== 200 || fileResponse?.statusText !== 'OK') {
//       toast.error(fileResponse?.statusText || 'Error fetching file.')
//       return
//     }
//     const blob = await fileResponse.blob();
//     console.log("Blob Response:", blob);
//     // Read the Excel file
//     const reader = new FileReader();
//     reader.onload = (e) => {
//       const data = new Uint8Array(e.target.result);
//       const workbook = XLSX.read(data, { type: 'array' });
//       // Get first sheet name
//       const sheetName = workbook.SheetNames[0];
//       // Convert sheet to JSON
//       const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
//       console.log("Excel Data:", sheetData);
//       // fileContent.value = { path, fileData: sheetData };
//       const fileName = path.split('/').pop();
//       fileContent.value = { fileData: sheetData };
//       fileNameContent.value = fileName;
//       console.log("File Content:", fileContent.value);
//       console.log("File Name:", fileNameContent.value);
//       console.log(fileContent.value,'fffffffffffffffffffffffffff')
//       // fileContent.value = sheetData; // Bind this data to your modal
//       showViewModal.value = true;
//     };
//     reader.readAsArrayBuffer(blob);
//   } catch (error) {
//     console.error('Error reading Excel file:', error);
//   }
// };
onMounted(async () => {
  store.resetToDefault();
  // if loadData returns a Promise, await it:
  if (store.loadData instanceof Function) {
    const maybePromise = store.loadData();
    if (maybePromise?.then) await maybePromise;
  }
  // optional debug:
  console.log('mappedData sample', mappedData.value?.slice?.(0,5));
});
// fun for downloading the uploaded/updated mrs file from blob storage.
const downloadMrsFile = async (itemOrPath, colKey = '') => {
  try {
    // Resolve path: accept either (path string) or (item object + colKey)
    let path = '';
    if (typeof itemOrPath === 'object' && itemOrPath !== null) {
      const item = itemOrPath;
      // prefer the actual column value, then try known fallback keys
      path = (colKey && (item[colKey] ?? '')) ||
             item.inputMrsFilePath ||
             item.updatedMrsFilePath ||
             item.mrsFilePath ||
             item.mrsFileUrl ||
             item.filePath ||
             '';
    } else {
      path = String(itemOrPath ?? '');
    }

    console.log('downloadMrsFile -> resolved path:', path, 'colKey:', colKey, 'item:', itemOrPath);

    // Guard: missing or invalid path
    if (!path || path === 'null' || path === 'undefined') {
      console.warn('downloadMrsFile: no valid file path for this record.');
      // optionally show a toast/alert here
      return;
    }

    // Ensure path is absolute URL; if relative, make it absolute against origin
    if (!/^https?:\/\//i.test(path)) {
      if (path.startsWith('/')) path = `${window.location.origin}${path}`;
      else path = `${window.location.origin}/${path}`;
    }

    // Retrieve blob token
    const tokenResponse = await fetch('https://dexa.archents.com/api/commonChannel/retrieveToken');
    if (!tokenResponse.ok) {
      console.error('Failed to retrieve token', tokenResponse.status, tokenResponse.statusText);
      return;
    }
    const tokenJson = await tokenResponse.json();
    const token = tokenJson?.token ?? tokenJson; // defensive

    // Fetch file with token
    const response = await fetch(path, {
      headers: {
        Authorization: `${token}`,
        'x-ms-version': '2023-01-03'
      }
    });

    if (!response.ok) {
      console.error('File download failed', response.status, response.statusText);
      return;
    }

    const blob = await response.blob();

    // Try to get filename from headers, fallback to path's last segment
    let filename = '';
    const cd = response.headers.get('content-disposition');
    if (cd) {
      // attempt to parse both filename* and filename patterns
      const fnMatch = cd.match(/filename\*=UTF-8''(.+)|filename="(.+?)"/i);
      if (fnMatch) filename = decodeURIComponent(fnMatch[1] || fnMatch[2]);
    }
    if (!filename) filename = path.split('/').pop().split('?')[0] || 'download';

    // download
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    console.log('downloadMrsFile -> completed', filename);

  } catch (err) {
    console.error('Error in downloadMrsFile:', err);
  }
};


const dragging = ref(false);
const dragStartItem = ref(null);
const tempSelection = ref([]);
const startDrag = (item, event) => {
  if (event.button !== 0) return; // only left mouse
  dragging.value = true;
  dragStartItem.value = item;
  tempSelection.value = [item];
};

const dragOver = (item) => {
  if (!dragging.value) return;
  if (!tempSelection.value.includes(item)) {
    tempSelection.value.push(item);
  }
};

const endDrag = () => {
  if (dragging.value) {
    // selectedItems.value = [...new Set([...selectedItems.value, ...tempSelection.value])];
    dragging.value = false;
    dragStartItem.value = null;
    tempSelection.value = [];
  }
};
//     let resizingColumn = null;
// let startX = 0;
// let startWidth = 0;

// const startResize = (e, column) => {
//   resizingColumn = column;
//   startX = e.pageX;
//   startWidth = column.width || e.target.parentElement.offsetWidth;

//   document.addEventListener("mousemove", handleResize);
//   document.addEventListener("mouseup", stopResize);
// };

// const handleResize = (e) => {
//   if (!resizingColumn) return;
//   const diffX = e.pageX - startX;
//   resizingColumn.width = Math.max(50, startWidth + diffX); // min width 50px
// };

// const stopResize = () => {
//   document.removeEventListener("mousemove", handleResize);
//   document.removeEventListener("mouseup", stopResize);
//   resizingColumn = null;
// };
</script>

<style scoped>
.disabled-cursor {
  cursor: not-allowed;
  /* Change the cursor to show it's disabled */
}

.container-fluid {
  margin-top: 20px;
}
 .currentTabTitle{
      font-size: 14px;
      font-weight: 600;
      color: #475569;
    }
.file-upload {
  margin: 25px 0px;
}

.uploadText {
  font-weight: 500;
  font-size: 18px;
  color: var(--blue-secondary);
}

.submit-btn {
  margin: 24px 0% 10px 70%;
  color: #fff;
  width: 100px;
}

.submit-btn span,
.test-file span,
.submit-btn span:focus,
.submit-btn span:active,
.test-file span:active,
.test-file span:focus {
  background-color: var(--blue-secondary);
  color: #fff;
  outline: none !important;
  /* Remove focus outline */
}

.download-icon,
.eye-icon {
  cursor: pointer;
  height: 15px;
}

.disabled-submit {
  opacity: var(--bs-btn-disabled-opacity) !important;
  color: var(--disabled-text-color);
  border: none;
}

/* table {
  table-layout: fixed;
  width: 100%;
} */

/* Ensure that long text breaks within cells */
table td {
  word-wrap: break-word;
  /* Break long words */
  overflow: hidden;
  /* Hide overflowed content */
  text-overflow: ellipsis;
  /* Show ellipsis for overflowing text */
}

.test-file {
  width: 60%;
  margin: 0px 35px;
}

.scroll-content {
  color: red;
  padding: 5px;
  border-radius: 4px;
}

.card-box {
  background: var(--white-color) 0 0 no-repeat padding-box;
  box-shadow: 0 2px 16px var(--gray-border-shadow);
  border-radius: 5px;
  padding: 20px;
}

.table-light-custom thead {
  background-color: var(--disabled-bg-color);
}

.table-light-custom tbody tr:nth-child(even) {
  background-color: var(--gray-border-shadow);
}

.table-light-custom tbody tr:nth-child(odd) {
  background-color: var(--white-color);
}

.table-light-custom {
  border-collapse: separate;
  /* Use 'separate' to enable border-spacing */
  border-spacing: 0 15px;
  /* 10px margin after each border */
}

.table-light-custom td {
  border: 1px solid var(--table-td-border);
  /* Add border to cells */
  padding: 10px;
  /* Add padding to cells for spacing */
}

.table-light-custom td:not(:first-child) {
  border-left: none !important
    /* Add border to cells */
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
  border-right: none !important
    /* Add border to cells */
}

.table-light-custom thead th,
.table-light-custom tbody tr {
  position: relative;
}

.table-light-custom thead .check-all {
  width: 15px;
  height: 15px;
  background: var(--white-color) 0% 0% no-repeat padding-box;
  border: 1px solid var(--checkbox-border);
  border-radius: 3px;
  position: absolute;
  bottom: 10px;
  left: 10px;
}

.table-light-custom tbody .check-item {
  width: 15px;
  height: 15px;
  background: var(--white-color) 0% 0% no-repeat padding-box;
  border: 1px solid var(--checkbox-border);
  border-radius: 3px;
  position: absolute;
  bottom: 15px;
  left: 10px;
}

.card-box {
  height: calc(100vh - 195px);
  /* overflow-y: scroll; */
}

.table-container .table-row:nth-child(odd) .chip-cell {
  background-color: #F4F4F4 !important;
}

/* Style for chip-cell inside eve rows */
.table-container .table-row:nth-child(even) .chip-cell {
  background-color: #FFFFFF !important;
}

.table-container {
  display: flex;
  flex-direction: column;
  overflow-x: auto;
  width: 100%;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
  align-items: center;
  width: 100%;
}

.table-container .table-row:nth-child(even):not(.table-header) {
  background-color: #f6f6f6;
  /* light gray for even rows */
}

.table-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: #ecf2f9;
}

.table-header {
  padding-right: 16px;
  /* 👈 creates space after the last column */
}

/* Make body scroll vertically only */
/* .tablebody-scroll {
  height: calc(87vh - 265px); 
  overflow-y: auto;
  overflow-x: hidden;
} */
.table-header-cell {
  border-right: 2px solid #DDDDDD;
  padding-inline-start: 8px !important;
  font-weight: 600 !important;
  text-transform: uppercase;
}

.table-header-cell:last-child {
  border-right: none;
  padding-inline-start: 8px !important;
  font-weight: 600 !important;
  text-transform: uppercase;
}

.table-cell{
  flex: 1;
  padding: 4px;
  /* Consistent padding for all cells */
  text-align: left;
  /* Additional styles from your original code */
  font-weight: normal;
  font-size: 12px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.table-header-cell {
  /* This is the key change: use flex: 1 to make all cells share space equally. */
  flex: 1;
  padding: 8px;
  /* Consistent padding for all cells */
  text-align: left;
  /* Additional styles from your original code */
  font-weight: normal;
  font-size: 12px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table-header-cell {
  position: relative;
  user-select: none;
}

.resize-handle {
  position: absolute;
  right: 0;
  /* no negative offset needed now */
  top: 0;
  width: 8px;
  /* bigger = easier to grab */
  height: 100%;
  cursor: col-resize;
  z-index: 20;
}

.resize-handle:hover {
  background: rgba(0, 0, 0, 0.1);
}

.filter-icon {
  margin-left: 6px;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  width: 12px;
  height: 12px;
}

.status-dropdown {
  position: fixed;
  background-color: #fff;
  border: 1px solid #ddd;
  padding: 10px;
  z-index: 1;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.dropdown-item {
  padding: 5px;
  cursor: pointer;
}

.dropdown-item:hover {
  background-color: #f0f0f0;
}
.add-icon-container {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  width: 44px;
  height: 44px;
  box-shadow: 0px 6px 12px 4.5px rgba(0, 0, 0, 0.05);
  border-radius: 6px;
  bottom: 20px;
  right: 16px;
  cursor: pointer;
  z-index: 10;
  background: #FFFFFF;
}
.add-icon {
  width: 30px;
  height: 30px;
}

/* Tooltip styles */
.tooltip-host {
  position: relative;
  display: inline-flex;
}

.tooltip-host::after {
  content: attr(data-tooltip);
  position: absolute;
  bottom: 102%;
  left: 50%;
  transform: translateX(-50%);
  background: #4a4a4a;
  color: #fff;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  z-index: 9999;
}

.tooltip-host:hover::after {
  opacity: 1;
}

.tooltip-host.left-tooltip::after {
  top: 50%;
  bottom: auto;
  left: auto;
  right: calc(100% + 12px);
  transform: translateY(-50%);
}

.tooltip-host.right-tooltip::after {
  top: 56%;
  bottom: auto;
  right: auto;
  left: 75%;
  transform: translateY(-50%);

  height: 21px;
  align-items: center;
  display: flex;
}

.tablebody-scroll{
  height: calc(100vh - 340px);
}
.status-dropdown {
  position: fixed;
  background-color: #fff;
  border: 1px solid #ddd;
  padding: 10px;
  z-index: 1;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  border-radius: 10px;
}

.dropdown-item {
  padding: 5px;
  cursor: pointer;
}

.dropdown-item:hover {
  background-color: #f0f0f0;
}
.tooltip-host:hover{
  background-color: #EFF6FF;
  box-shadow: 0px 0px 12px rgba(0, 102, 255, 0.25);
  transform: scale(1.07);
  cursor: pointer;
  /* border-radius: 50%; */
}
</style>