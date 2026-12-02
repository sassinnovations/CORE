<template>
  <div class="modal fade d-block show modal-process modal-import" @click.self="closeModal">
    <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
      <div class="modal-content border-0 shadow-lg rounded-lg">
        <!-- Header -->
        <div class="modal-header bg-white border-0 pb-0 d-flex justify-content-between">
            <div>
            <h5 class="modal-title text-sm fw-bold">UPLOAD & CONFIGURE</h5>
            <p style="font-size: 12px;">Drop your configuration file here or click to upload and apply settings.</p>
            </div>
            <a type="button" class="btn-close-icon mb-3" @click="closeModal">
              <img src="@/assets/newIcons/close-icon.png" />
            </a>
          </div>
        <!-- Body -->
        <div class="modal-body">
          <!-- Tabs -->
          <div class="tabs">
  <div
    class="tab d-flex align-items-center"
    v-for="(tab, index) in tabs"
    :key="index"
    :class="{ active: currentTab === index }"
    @click="tabClickHandler(index)"
  >
    {{ tab.title }}
  </div>
</div>

          <!-- Tab Content -->
          <div v-if="activeTab === 'mrs'" class="mt-3">
            
            <!-- File Inputs -->
           <div class="custom-upload mb-3">
            <label for="mrsFile" class="upload-label">
              {{ mrsFile ? mrsFile.name : "Select MRS File" }}
            </label>
            <input id="mrsFile" type="file" @change="(e) => handleFileUpload(e, 'mrs')" hidden/>
          </div>

            <div class="row">
              <div class="col-md-6">
                <div class="custom-upload mb-3">
                  <label for="inputFile" class="upload-label">{{ inputFile ? inputFile.name : "Select Input File" }}</label>
                  <input id="inputFile" type="file" @change="(e) => handleFileUpload(e, 'input')" hidden/>
                  <!-- <span>{{ inputFile ? inputFile.name : '' }}</span> -->
                </div>
              </div>
              <div class="col-md-6">
                <div class="custom-upload mb-3">
                  <label for="outputFile" class="upload-label">{{ outputFile ? outputFile.name : "Select Output File" }}</label>
                  <input id="outputFile" type="file" @change="(e) => handleFileUpload(e, 'output')" hidden/>
                  <!-- <span>{{ outputFile ? outputFile.name : '' }}</span> -->
                </div>
              </div>
            </div>
          
          </div>

          <!-- Another Tab Content (you can adjust later) -->
          <div v-if="activeTab === 'sitoDexa'" class="mt-3">
            <!-- File Inputs -->
            <div class="row">
              <div class="col-md-6">
                <div class="custom-upload mb-3">
                  <label for="SIMapFile" class="upload-label">{{ SIMapFile ? SIMapFile.name : "Select SI Map File" }}</label>
                  <input id="SIMapFile" type="file" @change="(e) => handleFileUpload(e, 'SIMapFile')" hidden/>
                  <!-- <span>{{ inputFile ? inputFile.name : '' }}</span> -->
                </div>
              </div>
              <div class="col-md-6">
                <div class="custom-upload mb-3">
                  <label for="printToFile" class="upload-label">{{ printToFile ? printToFile.name : "Select Print To File" }}</label>
                  <input id="printToFile" type="file" @change="(e) => handleFileUpload(e, 'printToFile')" hidden/>
                  <!-- <span>{{ outputFile ? outputFile.name : '' }}</span> -->
                </div>
              </div>
            </div>

            <div class="row">
              <div class="col-md-6">
                <div class="custom-upload mb-3">
                  <label for="SIinput" class="upload-label">{{ SIinputFile ? SIinputFile.name : "Select SI Input File" }}</label>
                  <input id="SIinput" type="file" @change="(e) => handleFileUpload(e, 'SIinput')" hidden/>
                  <!-- <span>{{ inputFile ? inputFile.name : '' }}</span> -->
                </div>
              </div>
              <div class="col-md-6">
                <div class="custom-upload mb-3">
                  <label for="SIoutput" class="upload-label">{{ SIoutputFile ? SIoutputFile.name : "Select SI Output File" }}</label>
                  <input id="SIoutput" type="file" @change="(e) => handleFileUpload(e, 'SIoutput')" hidden/>
                  <!-- <span>{{ outputFile ? outputFile.name : '' }}</span> -->
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="modal-footer justify-content-end gap-2">
          <button type="button" class="btn btn-cancel" @click="closeModal">Cancel</button>
          <button type="button" class="btn btn-upload" @click="submitFile">Upload</button>
        </div>
      </div>
    </div>
  </div>
  <!-- Close modal when clicking on the dark backdrop -->
  <div class="modal-backdrop fade show" @click="closeModal"></div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import {useDynamicMappingStore} from '@/store/dynamicMapping/DynamicMappingStore'
import { toast } from 'vue3-toastify';
const store = useDynamicMappingStore()
 
const isSubmitted = ref(false); 
// const canSubmit = computed(() => mrsFile.value && inputFile.value && outputFile.value);
const mrsFile = ref(null);         
const inputFile = ref(null);       
const outputFile = ref(null);
const isTested = ref(false); 
const SIMapFile = ref(false);
const SIinputFile = ref(false);
const SIoutputFile = ref(false);
const printToFile = ref(false);       
const props = defineProps({
  showUploadMoadal: {
    type: Boolean,
    required: true
  }
})
console.log(props,'pppppppppppp')
const emits = defineEmits(['close'])

const closeModal = ()=>{
    emits('close');
}
// Tab switching
const activeTab = ref('mrs')

// Handle file upload
const handleFileUpload = (event, type) => {
  const uploadedFile = event.target.files[0];
  // Check if a file is selected before proceeding
  if (!uploadedFile) {
      console.warn('No file selected for upload.');
      return;
  }
    // 🧩 Step 1: Disallow filenames with parentheses like "(1)" or "()"
  const baseName = uploadedFile.name.replace(/\.[^/.]+$/, ''); // remove extension
  if (/\(\d*\)/.test(baseName)) { 
    toast.error(
      `File names like '${uploadedFile.name}' aren't allowed. Please rename and upload again.`,
      {
        position: 'top-right',
        autoClose: 2000,
      }
    );
    event.target.value = ''; // Clear the file input
    return;
  }
  // Define allowed file extensions based on the input type
  let allowedExtensions = [];
  if (type === 'mrs') {
      allowedExtensions = ['xlsx'];
  } else if (type === 'input' || type === 'output' || type === 'SIinput' || type === 'SIoutput' || type === 'printToFile') {
      allowedExtensions = ['xlsx', 'csv', 'txt'];
  }else if (type === 'SIMapFile'){
    allowedExtensions = ['mxl']
  }
  // Extract file extension
  const fileExtension = uploadedFile.name.split('.').pop().toLowerCase();
  // Validate file extension after upload
  if (!allowedExtensions.includes(fileExtension)) {
    toast.error(`Invalid file format. Please upload a valid ${allowedExtensions.join(', ')} file.`, {
        position: 'top-right',
        autoClose: 1500,
    });
    // Clear the input field value to prevent binding the invalid file
    event.target.value = ''; 
    return;
  }
  if (type === 'mrs') {
      mrsFile.value = uploadedFile;
  } else if (type === 'input') {
      inputFile.value = uploadedFile;
  } else if (type === 'output') {
      outputFile.value = uploadedFile;
  }else if (type === 'SIMapFile'){
    SIMapFile.value = uploadedFile
  }else if (type === 'printToFile'){
    printToFile.value = uploadedFile
  }else if (type === 'SIinput'){
    SIinputFile.value = uploadedFile
  }else if (type === 'SIoutput'){
    SIoutputFile.value = uploadedFile
  }
  console.log(`${type} file uploaded:`, uploadedFile);
  isTested.value = false; 
  isSubmitted.value = false;  // Reset testing state
  // readFile(uploadedFile); // Read the uploaded file
};
// Submit file and enable table
const submitFile = () => {
  const missing = [
    !mrsFile.value && 'MRS file',
    !inputFile.value && 'input file',
    !outputFile.value && 'output file'
  ].filter(Boolean);
  if (missing.length) {
    isSubmitted.value = false;
    toast.error(`Select the ${missing.join(', ')} before uploading.`, {
      position: 'top-right',
      autoClose: 2000
    });
    return;
  }
  const newItem = {
    mrsFileName: mrsFile.value.name,
    inputFileName: inputFile.value.name,
    outputFileName: outputFile.value.name,
    mrsFile: mrsFile.value,
    inputFile: inputFile.value,
    outputFile: outputFile.value,
    status: 'pending'
  };
  isSubmitted.value = true;
  store.getTokenAndSubmitFiles(newItem);
};
const tabs = ref([
  { title: "MRS File", key: "mrs" },
  { title: "SI to DEXA", key: "sitoDexa" }
]);

const currentTab = ref(0); // default active tab (index 0)


const tabClickHandler = (index) => {
  currentTab.value = index;
  activeTab.value = tabs.value[index].key; // keep old variable in sync
};
</script>

<style>
/* Custom file upload style */
.custom-upload {
  position: relative;
  border-bottom: 1px solid #ddd;
  padding: 8px 0;
  cursor: pointer;
}

.custom-upload span {
  font-size: 0.95rem;
  color: #666;
}

.custom-upload span:not(:empty) {
  color: #333; /* darker when file is selected */
}
.modal-dialog {
  /* width: 65%; */
}
.cancel-btn{
    height: 36px;
    background: var(--white-color) !important;
    /* border: 1px solid #455A64; */
    border: none;
    border-radius: 5px;
    color:#455A64;
    font-size: 12px;
    text-transform: uppercase;
}
.btn-upload,.btn-upload:hover{
    width: 90px; 
    height: 36px;
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #3A506B !important;
    color: #FFFFFF;
}
.tabs {
    display: flex;
    gap: 12px;
    padding: 12px 0px;
    border-bottom: 1px solid #e5e7eb;
    background: #fafafa;
}

.tab {
    padding: 6px 14px;
    border-radius: 16px;
    font-size: 13px;
    cursor: pointer;
    /* background: #f3f4f6; */
    color: #374151;
}

.tab.active {
    background: #e0e7ff;
    background: #F8FCFF;
    font-weight: 600;
    color: #3A506B;
}
.modal-content{
  border-radius: 20px;
}
.custom-upload label{
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: inline-block;
    font-size: 12px;
    width: -webkit-fill-available;
}
</style>
