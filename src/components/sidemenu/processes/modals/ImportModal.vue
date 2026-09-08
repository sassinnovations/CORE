<template>
  <div>
    <!-- Uploading Overlay -->
    <div v-if="isUploading" class="uploading-overlay">
      <div class="uploading-content">
        <div class="uploading-spinner"></div>
        <p class="uploading-text">Uploading...</p>
        <p class="uploading-subtext">Please wait 40 seconds to process the document.</p>
      </div>
    </div>
    <div class="modal fade d-block show modal-process modal-import" :class="{ 'blurred': isUploading }">
      <div class="modal-dialog modal-dialog-centered modal-md">
        <div class="modal-content border-0 shadow-lg rounded-lg">
          <!-- Header -->
          <div class="modal-header bg-white border-0 pb-0 d-flex justify-content-between">
            <h5 class="modal-title text-sm fw-bold">UPLOAD & CONFIGURE</h5>
            <a type="button" class="btn-close-icon" @click="closeModal">
              <img src="@/assets/newIcons/close-icon.png" />
            </a>
          </div>

          <!-- Body -->
            <div class="">
            <p class="heading-subtxt mb-1">Drop your configuration file here or click to upload and apply settings.</p>
            <p class="heading-bdr" ></p>
          </div>
          <!-- <div class="m-0 ms-3 me-3"  v-if="$route.path ===SHOW_DOCUMENTS_PATH">
             <div class="input-container">
                  <input type="text" class="form-control" v-model="submitUserId"  placeholder=" " />
                  <label>User ID</label>
                     {{ console.log(submitUserId,'ssssssssssss') }}
              </div> -->
            <!-- <span v-if="userIdError" class="text-danger">{{ userIdError }}</span> -->
            <!-- </div> -->
          <div v-if="$route.path !==SHOW_DOCUMENTS_PATH" class="modal-body">
            <form class="row g-3 justify-content-center">
              <div class="col-12">
                <!-- Upload Area -->
                <div 
                  class="text-center position-relative upload-dropzone" 
                  :class="{ 'drag-over': isDragOver }"
                  @dragover.prevent="handleDragOver"
                  @dragleave.prevent="handleDragLeave"
                  @drop.prevent="handleDrop"
                  @click="$refs.fileInput.click()"
                >
                  <div class="d-flex flex-column align-items-center">
                    <img
                      src="@/assets/newIcons/upload-icon.png"
                      class="mb-2"
                      width="40"
                    />
                    <p class="mb-1">Drag your files To Start Upload</p>
                    <div class="d-flex align-items-center gap-2">
                      <p class="line"></p>
                    <p class="text-muted small">OR</p>
                    <p class="line"></p>
                    </div>
                    <button type="button" class="btn btn-outline-secondary btn-sm" @click.stop="$refs.fileInput.click()">Browse File
                    </button>
                  </div>

                  <input type="file" ref="fileInput" class="d-none" accept=".json,.xlsx,.xls,.xml" @change="handleFileChange"/>

                  <!-- Show selected file -->
                  <!-- <div v-if="fileName" class="mt-3 small text-primary">
                    Selected: {{ fileName }}
                  </div> -->
                </div>

                <!-- Supported formats -->
              
              </div>

              <!-- Error messages -->
              <p
                v-if="importEmpty || importExist.isSupportFormatError"
                class="text-danger text-center small"
              >
                {{ importExist.isSupportFormatError }}
              </p>

              <div v-if="importExist.isExist">
                <p class="text-danger text-center small">
                  Record already exists in the table.
                </p>
                <div class="position-relative check-overwrite-input">
                  <label class="label-overwrite">Do you want to overwrite</label>
                  <input
                    type="checkbox"
                    v-model="overwrite"
                    class="check-overwrite visually-hidden"
                    id="styled-checkbox"
                  />
                  <label class="styled-checkbox" for="styled-checkbox"></label>
                </div>
              </div>

              <p
                v-if="importExist.fileCheck && !importExist.isSupportFormatError"
                class="text-danger text-center small"
              >
                {{ uploadFileFormatError }}
              </p>
              <p
                v-if="importExist.isPasswordFieldEnable"
                class="text-danger text-center small"
              >
                {{ importExist.isPasswordFieldEnable }}
              </p>
            </form>
          </div>
          
          <div v-else class="modal-body">
            <form class="row g-3 justify-content-center">
              <div class="col-12">
                <!-- Upload Area -->
                <div 
                  class="text-center position-relative upload-dropzone" 
                  :class="{ 'drag-over': isDragOver }"
                  @dragover.prevent="handleDragOver"
                  @dragleave.prevent="handleDragLeave"
                  @drop.prevent="handleDrop"
                  @click="$refs.fileInput.click()"
                >
                  <div class="d-flex flex-column align-items-center">
                    <img
                      src="@/assets/newIcons/upload-icon.png"
                      class="mb-2"
                      width="40"
                    />
                    <p class="mb-1 drag-text">Drag your files To Start Upload</p>
                    <p class="text-muted small">OR</p>
                    <button type="button" class="btn btn-outline-secondary btn-sm" @click.stop="$refs.fileInput.click()">Browse File
                    </button>
                  </div>

                  <input type="file" ref="fileInput" class="d-none" @change="handleFileChange"/>

                  <!-- Show selected file -->
                  <!-- <div v-if="fileName" class="mt-3 small text-primary">
                    Selected: {{ fileName }}
                  </div> -->
                </div>

                <!-- Supported formats -->
              
              </div>

              <!-- Error messages -->
              <p
                v-if="importEmpty || importExist.isSupportFormatError"
                class="text-danger text-center small"
              >
                {{ importExist.isSupportFormatError }}
              </p>

              <div v-if="importExist.isExist">
                <p class="text-danger text-center small">
                  Record already exists in the table.
                </p>
                <div class="position-relative check-overwrite-input">
                  <label class="label-overwrite">Do you want to overwrite</label>
                  <input
                    type="checkbox"
                    v-model="overwrite"
                    class="check-overwrite visually-hidden"
                    id="styled-checkbox"
                  />
                  <label class="styled-checkbox" for="styled-checkbox"></label>
                </div>
              </div>

              <p
                v-if="importExist.fileCheck && !importExist.isSupportFormatError"
                class="text-danger text-center small"
              >
                {{ uploadFileFormatError }}
              </p>
              <p
                v-if="importExist.isPasswordFieldEnable"
                class="text-danger text-center small"
              >
                {{ importExist.isPasswordFieldEnable }}
              </p>
            </form>
          </div>
          <div class="supported-formatstxt" v-if="$route.path !==SHOW_DOCUMENTS_PATH">Supported formats: .json, .xlsx/xls, .xml</div>
          <div class="d-flex justify-content-between documents-info" v-if="file">
              <div class="d-flex align-items-center p-2">
                  <img src="@/assets/newIcons/DocumentIcon.png" width="20" height="20" />
                  <div class="text-muted small">
                    <p class="mb-0 ps-2">{{ file?.name }}</p>
                    <p class="mb-0 ps-2">{{ size }}</p>
                  </div>
              </div>
              <div class="pe-2 d-flex align-items-center" @click="file=null;fileName='No file chosen';size=0;importExist.isSupportFormatError=null;importExist.fileCheck=false;importExist.isExist=false;importExist.isPasswordFieldEnable=null;">
                <img src="@/assets/newIcons/close-icon.png" width="14" height="14" style="cursor:pointer;" />
              </div>

          </div>
          <!-- Footer -->
          <div class="modal-footer border-0 justify-content-end gap-2">
            <!-- <button
              type="button"
              class="btn btn-primary"
              @click="importFile"
              :disabled="
                file == null ||
                importExist.isoverWrite ||
                importExist.fileCheck ||
                isImportBtnActive">Import</button> -->
                 <button v-if="$route.path=== SHOW_DOCUMENTS_PATH" class="btn btn-secondary" @click="submitFile">Submit</button>
            <button type="button" class="btn btn-secondary" v-if="$route.path !== SHOW_DOCUMENTS_PATH"
            @click="importFile" :disabled="file == null || importExist.isoverWrite || importExist.fileCheck || isImportBtnActive">Import</button>
            <button type="button" class="btn btn-cancel" @click="closeModal">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup>
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH, SHOW_DOCUMENTS_PATH,PARTNERS_PATH} from '@/routepaths.js';
import {ref,defineEmits,inject,reactive,watch,computed,onMounted} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import { useUsersStore } from '@/store/users/UsersStore';
import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore';
 import axios from 'axios'
const route = ref(useRoute()) 
const emits = defineEmits(['importData','importedData','close'])
const {importExist,importExistType} = reactive(inject('isImportExist'))
console.log('importExist',importExist)
const file = ref(null)
const importEmpty = ref(false)
const overwrite = ref(importExist.ovrWrite)
const isDragOver = ref(false)

const usersStore = useUsersStore()
// const fileCheckValid = ref(importExist.fileCheck)
const isImportBtnActive = ref(false)
const fileName = ref("No file chosen")
const size = ref(0)
const isUploading = ref(false)
watch(()=>overwrite.value,(newValue,oldValue)=>{
    importExist.isoverWrite = oldValue
    importExist.ovrWrite = newValue
}
)
// onBeforeRouteLeave(() => {
//   if (route.value.path === SHOW_DOCUMENTS_PATH) {
//     const store = useShowDocumentsStore();
//     store.clearFilterRecordNum(); // ✅ only clear on document page
//   }
// });
const orgUserIds = ref([]) 
const submitUserId = ref('')
const selectedFile = ref(null)
const userIdError = ref('')
const router = useRouter()
const baseUrl = 'https://archentsstoragedev.blob.core.windows.net/mirth-input/partner-input/'

// const handleFileUpload = (event) => {
//   selectedFile.value = event.target.files[0]
// }
onMounted(async () => {
  if (route.value.path === SHOW_DOCUMENTS_PATH) {
    await usersStore.loadData()

    const orgId = JSON.parse(localStorage.getItem('user_info') || '{}').organizationId

    // Filter and extract userIds based on orgId
    orgUserIds.value = usersStore.data
      .filter(user => user.organizationId === orgId)
      .map(user => user.userId)
  }
  console.log(orgUserIds.value,'uuuuuuuuuuuuuuuu')
})
watch(submitUserId, (newVal) => {
  // eslint-disable-next-line no-debugger
debugger;
  if (newVal.trim() === '') {
    userIdError.value = ''
  } else if (!orgUserIds.value.includes(newVal)) {
    userIdError.value = 'Please enter a valid user ID/userName'
  } else {
    userIdError.value = ''
  }
})
const uploadFileFormatError = computed(()=>{
    let { path,name } = route.value;
    path == RECEIVE_PROCESS_PATH ? name = 'Please upload the file in Connections format' : ''
    path == SPLIT_PROCESS_PATH ? name = 'Please upload the file in Data Handling format' : ''
    path == SEND_PROCESS_PATH ? name =  'Please upload the file in Endpoints format' : ''
    path == ROUTE_PROCESS_PATH ? name = 'Please upload the file in Transformations format' : ''
    path == PARTNERS_PATH ? name = 'Please upload the file in Trading Partners format' : ''
    return name
   })
// Drag and Drop handlers
const handleDragOver = (event) => {
  event.preventDefault();
  isDragOver.value = true;
};

const handleDragLeave = (event) => {
  event.preventDefault();
  // Only set to false if we're leaving the dropzone itself, not a child element
  if (!event.currentTarget.contains(event.relatedTarget)) {
    isDragOver.value = false;
  }
};

const handleDrop = (event) => {
  event.preventDefault();
  isDragOver.value = false;
  
  const droppedFiles = event.dataTransfer.files;
  if (droppedFiles && droppedFiles.length > 0) {
    const droppedFile = droppedFiles[0];
    
    // Create a synthetic event object similar to file input change event
    const syntheticEvent = {
      target: {
        files: [droppedFile]
      }
    };
    
    handleFileChange(syntheticEvent);
  }
};

const clearPickedFile = () => {
  // eslint-disable-next-line no-debugger
  debugger;
  file.value = null
  selectedFile.value = null
  fileName.value = 'No file chosen' // optional now, purely cosmetic
  size.value = 0
  // importExist.isSupportFormatError = null
  importExist.fileCheck = false
  importExist.isExist = false
  importExist.isPasswordFieldEnable = null
}
const handleFileChange = (event)=>{
  // eslint-disable-next-line no-debugger
  debugger;
  const pickedFile = event.target.files?.[0];
  if (!pickedFile) return;
  // 💡 Only apply the rule on Show Documents route
  if (route.value.path === SHOW_DOCUMENTS_PATH) {
    // remove extension and check if name ends with (1), (2), etc.
    const baseName = pickedFile.name.replace(/\.[^/.]+$/, '');
    if (/\s*\(\d+\)$/.test(baseName)) {
      importExist.isSupportFormatError = " File names like 'name(1).ext' aren't allowed. Please rename and upload again.";
      importExist.fileCheck = true;

      // clear the file instantly
      event.target.value = ''; // reset input element
      file.value = null;
      selectedFile.value = null;
      fileName.value = 'No file chosen';
      size.value = 0;
      clearPickedFile()
      return;
    }
  }
  // ✅ valid file → proceed as normal
  importExist.isSupportFormatError = null;
  importExist.fileCheck = false; 

  file.value = event.target.files?.[0];
   selectedFile.value = file.value;
   fileName.value = file.value ? file.value.name : "No file chosen";
   size.value = file.value ? (file.value.size < 1048576 ? (file.value.size / 1024).toFixed(2) + ' KB' : (file.value.size / 1048576).toFixed(2) + ' MB') : '0 KB';
   importExistType()
}
// const importFile = () => {
//   console.log('📤 Emitting file from modal:', file.value);
//   if (!file.value) {
//     importEmpty.value = true;
//     return;
//   }
//   emits('importData', file.value); // ✅ emit the actual file
// };
const importFile = async () => {
  // eslint-disable-next-line no-debugger
debugger;
  isImportBtnActive.value = true;
  if (file.value) {
    // Step 1: tell parent to parse file
    emits('importData', file.value);

    // Step 2: if you also want to send processed data to parent
    // (only after parent parsing is done, you need to await or handle callback)
    // For now, let's say you just emit raw file too:
    emits('importedData', { data: file.value });
  } else {
    importEmpty.value = true;
  }
  isImportBtnActive.value = false;
};

// const parseFileData = (file)=>{
//       console.log('file',file)
//       return file;
// }
const closeModal = ()=>{
  // Reset all import-related state so old errors don't leak into next open
  importExist.isSupportFormatError = '';
  importExist.fileCheck = false;
  importExist.isExist = false;
  importExist.isPasswordFieldEnable = null;
  importEmpty.value = false;
  file.value = null;
  selectedFile.value = null;
  fileName.value = 'No file chosen';
  size.value = 0;
  emits('close');
}

const submitFile = async () => {
  // eslint-disable-next-line no-debugger
  debugger;
  console.log(submitUserId,'id')
  console.log(selectedFile,'file')
  // if (!submitUserId.value || !selectedFile.value) {
  //   alert('Please enter user ID and select a file.')
  //   return
  // }
  // if (userIdError.value) {
  //   // alert(userIdError.value)
  //   return
  // }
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
      
      // Show uploading state with blur
      isUploading.value = true;
      
      setTimeout(() => {
        showdocstore.loadData();
        isUploading.value = false;
        closeModal();
        router.push(SHOW_DOCUMENTS_PATH);
      }, 40000);
    } else {
      throw new Error('Upload failed with status ' + uploadRes.status)
    }

  } catch (error) {
    console.error('Upload error:', error)
    alert('File upload failed. Please try again.')
  }
}
</script>
<style scoped>
@import "@/assets/styles/global-styles.css";

.modal-dialog{
    max-width: 45%;
    /* width: 60%; */
    height: 90%;
}
.text-danger {
    color: var(--invalid-danger-color) !important;
    font-family: 'Raleway-Medium';
    font-size: 12px !important;
}
.label-overwrite{
    font-family: 'Raleway-Medium';
    font-size: 13px;
    color: var(--gray-bg-secondary)
}
.visually-hidden {
  position: absolute;
  clip: rect(0, 0, 0, 0);
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  border: 0;
}

/* Style for the label */
label.styled-checkbox {
  position: relative;
  padding-left: 30px; /* Adjust the spacing as needed */
  cursor: pointer;
  display: inline-block;
}

/* Style for the checkbox icon */
.visually-hidden + label::before {
  content: '';
  position: absolute;
  top: -12px;
  left: 5px;
  width: 15px;
  height: 15px;
  background-color: var(--white-color);
  border: 1px solid var(--checkbox-border);
  border-radius: 3px;
}

/* Style for the checkbox when checked */
.visually-hidden:checked + label::before {
  background-color: var(--blue-secondary); /* Background color for the checked state */
  border-color: var(--blue-secondary); /* Border color for the checked state */
}

/* Style for the checkbox checkmark when checked */
.visually-hidden:checked + label::after {
  content: '\2713'; /* Unicode character for a checkmark */
  font-family: 'Raleway-Medium';
  font-size: 13px;
  color: var(--white-color); /* Color of the checkmark */
  position: absolute;
  left: 7px;
  top: -13px;
}
.modal-import .modal-body{
    border: 1px dashed #828688;
    /* width: 760px; */
    height: 55%;
    margin: 15px 15px 5px 15px;
    border-radius: 15px;
}

.modal-import .modal-body form img{
    width: 52px;
    height: 52px;
}
.modal-body:hover{
  background: #EDF5FF;
  border: 1px solid #3A506B;
  border-radius: 15px;
}

/* Drag & Drop styles */
.upload-dropzone {
  transition: all 0.3s ease;
  cursor: pointer;
}

.upload-dropzone.drag-over {
  background: #EDF5FF !important;
  border: 2px dashed #3A506B !important;
  border-radius: 15px;
  transform: scale(1.02);
}
/* Style for the actual file input */
.file-input {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
}

/* Style for the custom button */
.custom-button {
    background-color: var(--gray-bg-secondary);
    color: var(--white-color);
    font-family: 'Raleway-Medium';
    font-size: 12px;
    padding: 5px 14px;
    border-radius: 5px;
    cursor: pointer;
    display: inline-block;
}

/* Style for the text showing the selected file name */
.file-name {
    display: block;
    margin-top: 5px; /* Adjust margin as needed */
    font-family: 'Raleway-Medium';
    font-size: 13px; /* Adjust font size as needed */
    color: var(--gray-bg-secondary); /* Adjust color as needed */
}
.btn[disabled]{
  cursor: not-allowed !important;
  pointer-events: all !important;
}
.drag-text{
  color: #3A506B;
}
.line{
  display: inline-block;
  height: 2px;
  width: 80px;
  background: #0000001A;
}
.text-muted{
  color: #828688 !important;
  font-size: 14px !important;
  font-weight: 400;
}
.btn-outline-secondary{
  color: #3A506B;
  border: 1px solid #3A506B;
  font-weight: 500;
  font-size: 15px;
  padding: 6px 20px;
  border-radius: 5px;
  background: #FFFFFF;
}
.btn-outline-secondary:hover{
  background: #FFFFFF;
}
.supported-formatstxt{
  color: #828688;
  font-size: 14px;
  font-weight: 400;
  padding-inline-start: 15px;

}
.documents-info{
  background: #F8F8F8;
  /* height: 40px; */
  border-radius: 8px;
  margin: 10px 15px;
}
.heading-bdr{
  border: 1px solid #E0E0E0;
  width: 100%;
  margin-bottom: 15px;
}
.heading-subtxt{
 color: #828688;
 font-size: 14px;
 font-weight: 400;
 padding-inline: 15px;
}
.input-container {
    position: relative;
    margin-bottom: 20px;
    padding-top: 4px;
    border-bottom: 1px solid #e9ecef;
}
.input-container:focus-within  {
 border-bottom: 1px solid #3A506B !important;
}
.input-container input,
.input-container select {
    width: 100%;
    border: none;
    background: transparent;
    outline: none;
    font-size: 14px;
    padding: 10px 10px 8px 10px;
    box-sizing: border-box;
}

.input-container label {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 14px;
    color: #6b6b6b;
    font-weight: normal;
    background: white;
    padding: 0 6px;
    transition: all .18s ease;
    pointer-events: none;
}

.input-container input:focus+label,
.input-container input:not(:placeholder-shown)+label,
.input-container select:focus+label,
.input-container select:not([value=""])+label {
    top: -8px;
    transform: none;
    font-size: 12px;
    color: #6b6b6b;
}

.input-container input:focus,
.input-container select:focus {
    border-bottom-color: #cfcfcf;
}
.btn-secondary{
  background-color: #3A506B !important;
}

/* Uploading overlay styles */
.uploading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
}

.uploading-content {
  background: #FFFFFF;
  padding: 40px 60px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  text-align: center;
  min-width: 300px;
}

.uploading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3A506B;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.uploading-text {
  font-size: 20px;
  font-weight: 600;
  color: #3A506B;
  margin-bottom: 10px;
  font-family: 'Raleway-Medium', sans-serif;
}

.uploading-subtext {
  font-size: 14px;
  color: #828688;
  margin: 0;
  font-family: 'Raleway-Medium', sans-serif;
}

/* Blur effect for modal when uploading */
.modal-process.blurred {
  filter: blur(3px);
  pointer-events: none;
  user-select: none;
}
</style>