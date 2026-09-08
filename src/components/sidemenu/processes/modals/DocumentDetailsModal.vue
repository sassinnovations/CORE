<template>
  <div
    class="modal fade modal-doc-details d-flex align-items-center justify-content-center"
    :class="{ 'd-block': showDocumentModal, 'show': showDocumentModal }"  @mousedown.self="closeModal"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
      <div class="modal-content position-relative">
        <!-- Modal Header -->
        <div class="d-flex justify-content-between align-items-center p-2">
          <p class="col-6 mod-title m-0">{{ title }}</p>
          <a type="button" class="btn-close-icon" @click="closeModal">
            <img src="@/assets/newIcons/close-icon.png" />
          </a>
        </div>

        <!-- Tabs -->
        <div class="tabs">
          <div
            class="tab d-flex align-items-center"
            v-for="(tab, index) in tabs"
            :key="index"
            :class="{ active: currentTab === index }"
            @click="tabClickHandler(index)"
          >
          <img v-if="icons[tab.title]" :src="require(`@/assets/newIcons/${icons[tab.title]}`)" :alt="tab.title" style="width: 16px; height: 16px; margin-right: 6px;" />
            {{ tab.title }}
          </div>
        </div>
                          <!-- Transaction -->
        <div class="modal_body" v-if="selectedTab.title === 'Document Details'">
          <div class="section">
            <h3 class="section-title m-0 py-2 px-3">TRANSACTION</h3>
            <div class="grid-2 my-2 mx-3">
              <div class="">
                <span class="label">Message ID:</span>
                <span class="value ms-3">{{ showDocumentDetails.messageId }}</span>
              </div>
              <div class="">
                <span class="label">Type:</span>
                <span class="value">
                <span class="badge">{{ showDocumentDetails.msgType }}</span>

                </span>
              </div>
              <div class="">
                <span class="label">Status:</span>
                <span class="value">
                  <span class="badge" :class="{ 'badge--clickable': isErrorStatus }" @click="isErrorStatus && error()">{{ showDocumentDetails.transStatus }}</span>
                </span>
              </div>
              <div class="">
                <span class="label">Action:</span>
                <span class="value">{{ showDocumentDetails.action }}</span>
              </div>
              <div class="">
                <span class="label">Error:</span><span class="value">
                  <span class="value">
                      <span class="badge">{{ showDocumentDetails.ErrorType }}</span>
                  </span>
                </span>
              </div>
            </div>
          </div>

          <!-- Parties & Identifiers -->
          <div class="section">
            <h3 class="section-title m-0 py-2 px-3">PARTIES & IDENTIFIERS</h3>
            <div class="grid-2 my-2 mx-3">
              <div class=""><span class="label">Sender:</span><span class="value">{{ showDocumentDetails.senderId }}</span></div>
              <div class=""><span class="label">Partner GS:</span><span class="value">{{ showDocumentDetails.partner_GSId }}</span>
              </div>
              <div class=""><span class="label">Receiver:</span><span class="value">{{ showDocumentDetails.receiverId }}</span>
              </div>
              <div class=""><span class="label">Partner ISA:</span><span class="value">{{ showDocumentDetails.partner_ISAID }}</span>
              </div>
              <div class=""><span class="label">Organisation GS:</span><span
                class="value">{{ showDocumentDetails.org_GSID }}</span>
              </div>
              <div class=""><span class="label">Organisation ISA:</span><span
                class="value">{{ showDocumentDetails.org_ISAID }}</span>
              </div>
            </div>
          </div>

          <!-- Reference Numbers -->
          <div class="section">
            <h3 class="section-title m-0 py-2 px-3">REFERENCE NUMBERS</h3>
            <div class="grid-2 my-2 mx-3">
              <div class=""><span class="label">Reference:</span><span class="value">{{ showDocumentDetails.reference }}</span>
              </div>
              <div class=""><span class="label">Control Number ISA:</span><span
                      class="value">{{ showDocumentDetails.isa_CtrlNum }}</span></div>
              <div class=""><span class="label">Alt Reference:</span><span class="value">{{ showDocumentDetails.alternateReference }}</span>
              </div>
              <div class=""><span class="label">Control Number GS:</span><span
                      class="value">{{ showDocumentDetails.gs_CtrlNum }}</span>
              </div>
              <div class=""><span class="label">Original Reference:</span><span
                      class="value">{{ showDocumentDetails.originalReference }}</span></div>
            </div>
          </div>

          <!-- File & Channel -->
          <div class="section">
            <h3 class="section-title m-0 py-2 px-3">FILE & CHANNEL</h3>
            <div class="grid-2 my-2 mx-3">
              <div class=""><span class="label">File Name:</span><span class="value">{{ showDocumentDetails.fileName }}</span></div>
              <div class=""><span class="label">Output File Name:</span><span class="value">{{ showDocumentDetails.OutputFileName }}</span></div>
              <div class=""><span class="label">Channel Name:</span><span class="value">{{ showDocumentDetails.channelName1 }}</span></div>
              <div class=""><span class="label">Connector Type:</span><span class="value">{{ showDocumentDetails.ConnectorType }}</span></div>
            </div>
          </div>
          <div class="section">
            <h3 class="section-title m-0 py-2 px-3">DATA & TIME RANGE</h3>
            <div class="grid-2 my-2 mx-3">
              <div class=""><span class="label">Transaction Start Date & Time::</span><span
                      class="value">{{ showDocumentDetails.transStartDateTime }}</span></div>
              <div class=""><span class="label">Transaction End Date & Time::</span><span
                        class="value">{{ showDocumentDetails.transEndDateTime }}</span></div>
            </div>
          </div>
        </div>
        <!-- Input / Output Tabs -->
        <!-- <div class="modal_body" v-else>
        
          <pre>{{ selectedTab.content }}</pre>
          
        </div> -->
        <div class="modal_body" v-else>
          <!-- VIEW MODE for INPUT: show PDF (or other binary) in iframe, else text in pre -->
          <div v-if="selectedTab.title === 'Input' && !isEditing" class="view-wrapper">
            <iframe
              v-if="inputBlobUrl"
              :src="inputBlobUrl + '#toolbar=0&navpanes=0'"
              class="input-pdf-iframe"
              title="Input file preview"
            />
            <pre v-else>{{ inputData }}</pre>
          </div>
          <!-- VIEW MODE for OUTPUT: show PDF in iframe (same as Input), else text in pre -->
          <div v-if="selectedTab.title === 'Output'" class="view-wrapper">
            <iframe
              v-if="outputBlobUrl"
              :src="outputBlobUrl + '#toolbar=0&navpanes=0'"
              class="output-pdf-iframe"
              title="Output file preview"
            />
            <pre v-else>{{ outputData }}</pre>
          </div>
          <!-- EDIT MODE (only for Input) -->
          <div v-if="isEditing && selectedTab.title === 'Input'">
            <textarea v-model="inputData" class="editor-textarea"></textarea>
            
          <!-- <div class="row align-items-center justify-content-end px-4 py-2">
            <button type="button" class="btn clear-btn clear-btn-w me-2" @click="cancelEdit">Cancel</button>
            <button type="button" class="btn add-btn" @click="saveFile">Save</button>
          </div> -->
        </div>

      </div>
      <!-- <div class="table-wrapper" style="position: absolute;"  @click="download" v-if="!isEditing && hasDownloadAccess&&(selectedTab.title === 'Input' || selectedTab.title === 'Output')">
        <img src="@/assets/newIcons/download.png" alt="Preview" class="preview-img" />
      </div> -->
      <!-- FIXED ICONS (EDIT + DOWNLOAD) -->
      <div class="table-wrapper" v-if="hasDownloadAccess && (selectedTab.title === 'Input' || selectedTab.title === 'Output')">
        <!-- EDIT ICON (only for Input, not editing, and not PDF/binary) -->
        <div v-if="selectedTab.title === 'Input' && !isEditing && !inputIsViewableBinary" class="preview-img" @click="enableEdit">
          <span class="tooltip-host bottom-tooltip" data-tooltip="Edit">
            <img src="@/assets/newIcons/edit-icon.png" class="preview-img" alt="Edit" />
          </span>
        </div>

        <!-- DOWNLOAD ICON -->
        <div v-if="(selectedTab.title === 'Output') || (selectedTab.title === 'Input' && !isEditing)" class="preview-img" @click="download">
          <span class="tooltip-host bottom-tooltip" data-tooltip="Download">
            <img src="@/assets/newIcons/download.png" class="preview-img" alt="Download" />
          </span>
        </div>
      </div>

      <!-- FIXED SAVE / CANCEL BUTTONS -->
      <div class="row align-items-center justify-content-end px-4 py-2 popup-footer" v-if="selectedTab.title === 'Input' && isEditing">
        <button type="button" class="btn clear-btn clear-btn-w me-2" @click="cancelEdit">Cancel</button>
        <button type="button" class="btn add-btn" @click="saveFile">Save</button>
      </div>
    </div>
  </div>
</div>
<!-- Error Report Popup -->
<div v-if="showErrorModal" class="modal fade show d-flex align-items-center justify-content-center error-popup-overlay">
  <div class="modal-dialog modal-dialog-centered modal-md error-popup-dialog">
    <div class="modal-content error-popup-content">
      <!-- Header -->
      <div class="error-popup-header">
        <h5 class="m-0">Error Report</h5>
        <a type="button" class="btn-close-icon" @click="showErrorModal = false">
          <img src="@/assets/newIcons/close-icon.png" />
        </a>
      </div>
      <!-- Scrollable Body -->
      <div class="error-popup-body">
        <pre>{{ errorContent }}</pre>
      </div>
    </div>
  </div>
</div>

</template>

<script setup>
import { defineProps, ref, computed, defineEmits, watch,onMounted } from "vue";
import axios from "axios";
import {useRoute,useRouter} from 'vue-router'
import { useUsersStore } from '@/store/users/UsersStore';

    import { SHOW_DOCUMENTS_PATH } from '@/routepaths.js';
     const route = ref(useRoute()) ;
     const usersStore = useUsersStore()
    //  const orgUserIds = ref([]) 
const submitUserId = ref('')
// const selectedFile = showDocumentDetails
const router = useRouter()
const baseUrl = 'https://archentsstoragedev.blob.core.windows.net/mirth-input/partner-input/'
onMounted(async () => {
    await usersStore.loadData()

    submitUserId.value = JSON.parse(sessionStorage.getItem('user_info') || '{}').username

    // Filter and extract userIds based on orgId
  //   orgUserIds.value = usersStore.data
  //     .filter(user => user.organizationId === orgId)
  //     .map(user => user.userId)
  // console.log(orgUserIds.value,'uuuuuuuuuuuuuuuu')
})
const props = defineProps({
  showDocumentModal: { type: Boolean, required: true },
  selectedItem: { type: Object, default: null },
});

const icons = {
  "Document Details": "document_detail.png",
  "Input": "document_input.png",
  "Output": "document_output.png"
}

const emit = defineEmits(["close"]);

const currentTab = ref(0);
const inputData = ref("");
const outputData = ref("");
const inputBlobUrl = ref("");
const inputBlob = ref(null);
const outputBlobUrl = ref("");
const outputBlob = ref(null);
const showDocumentDetails = ref(props.selectedItem ? { ...props.selectedItem } : {});

// Viewable binary extensions (show in iframe instead of text)
const VIEWABLE_BINARY_EXT = [".pdf"];
const getFileExtension = (fileName) => {
  if (!fileName) return "";
  const lastDot = fileName.lastIndexOf(".");
  return lastDot > 0 && lastDot < fileName.length - 1 ? fileName.slice(lastDot).toLowerCase() : "";
};
const inputIsViewableBinary = computed(() =>
  VIEWABLE_BINARY_EXT.includes(getFileExtension(showDocumentDetails.value?.fileName || ""))
);

// Backend returns binary (raw bytes) – detect PDF by magic "%PDF-" in first 50 bytes
function isPdfBytes(buffer) {
  if (!buffer || buffer.byteLength < 5) return false;
  const bytes = new Uint8Array(buffer);
  const end = Math.min(bytes.length - 5, 50);
  for (let i = 0; i <= end; i++) {
    if (bytes[i] === 0x25 && bytes[i + 1] === 0x50 && bytes[i + 2] === 0x44 && bytes[i + 3] === 0x46 && bytes[i + 4] === 0x2d) return true;
  }
  return false;
}

// If backend returns base64 PDF string instead of binary
function tryBase64PdfToBlob(text) {
  if (!text || typeof text !== "string") return null;
  const idx = text.indexOf("JVBER");
  if (idx === -1) return null;
  const cleaned = text.slice(idx).replace(/[^A-Za-z0-9+/=]/g, "");
  if (!cleaned || !/^JVBER/i.test(cleaned)) return null;
  try {
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: "application/pdf" });
  } catch (e) {
    return null;
  }
}

// Watch for prop changes so modal always syncs with selected item
watch(
  () => props.selectedItem,
  (newVal) => {
    showDocumentDetails.value = newVal ? { ...newVal } : {};
    revokeInputBlobUrl();
    revokeOutputBlobUrl();
  },
  { immediate: true }
);

function revokeInputBlobUrl() {
  if (inputBlobUrl.value) {
    URL.revokeObjectURL(inputBlobUrl.value);
    inputBlobUrl.value = "";
  }
  inputBlob.value = null;
}
function revokeOutputBlobUrl() {
  if (outputBlobUrl.value) {
    URL.revokeObjectURL(outputBlobUrl.value);
    outputBlobUrl.value = "";
  }
  outputBlob.value = null;
}

const title = computed(() =>
  showDocumentDetails.value?.messageId
    ? `MSG: ${showDocumentDetails.value.messageId}`
    : "Message Details"
);

// ✅ FIXED: use computed tabs, so they always stay in sync
const tabs = computed(() => [
  { title: "Document Details" },
  { title: "Input", content: inputData.value },
  { title: "Output", content: outputData.value },
]);

const selectedTab = computed(() => tabs.value[currentTab.value]);

const closeModal = () => {
  revokeInputBlobUrl();
  revokeOutputBlobUrl();
  emit("close");
};
const originalInput = ref("");

const tabClickHandler = async (tabIndex) => {
  currentTab.value = tabIndex;
  const headers = { "Content-Type": "text/plain" };

  if (tabs.value[tabIndex].title === "Input") {
    const reqObj = {
      DocumentVisibility: {
        fileName: showDocumentDetails.value.fileName,
        requestType: "input",
      },
    };
    try {
      revokeInputBlobUrl();
      inputData.value = "Loading....";
      // Always request as binary so backend's raw PDF bytes are not mangled
      const response = await axios.post(
        process.env.VUE_APP_INPUT_OUTPUT_URI,
        JSON.stringify(reqObj),
        { headers, responseType: "arraybuffer" }
      );
      const buffer = response.data;
      if (!buffer || buffer.byteLength === 0) {
        inputData.value = "File Content not available";
        return;
      }
      if (isPdfBytes(buffer)) {
        // Binary is raw PDF – show in PDF viewer
        inputData.value = "";
        const blob = new Blob([buffer], { type: "application/pdf" });
        inputBlob.value = blob;
        inputBlobUrl.value = URL.createObjectURL(blob);
      } else {
        const text = new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(buffer));
        const pdfBlob = tryBase64PdfToBlob(text);
        if (pdfBlob) {
          inputData.value = "";
          inputBlob.value = pdfBlob;
          inputBlobUrl.value = URL.createObjectURL(pdfBlob);
          originalInput.value = text;
        } else {
          inputData.value = text || "File Content not available";
          originalInput.value = inputData.value;
        }
      }
    } catch (error) {
      console.error("Error fetching input content:", error);
      inputData.value = "File Content not available";
      revokeInputBlobUrl();
    }
  } else if (tabs.value[tabIndex].title === "Output") {
    const reqObj = {
      DocumentVisibility: {
        fileName: showDocumentDetails.value.OutputFileName,
        requestType: "output",
      },
    };
    try {
      revokeOutputBlobUrl();
      outputData.value = "Loading....";
      const response = await axios.post(
        process.env.VUE_APP_INPUT_OUTPUT_URI,
        JSON.stringify(reqObj),
        { headers, responseType: "arraybuffer" }
      );
      const buffer = response.data;
      if (!buffer || buffer.byteLength === 0) {
        outputData.value = "File Content not available";
        return;
      }
      if (isPdfBytes(buffer)) {
        outputData.value = "";
        const blob = new Blob([buffer], { type: "application/pdf" });
        outputBlob.value = blob;
        outputBlobUrl.value = URL.createObjectURL(blob);
      } else {
        const text = new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(buffer));
        const pdfBlob = tryBase64PdfToBlob(text);
        if (pdfBlob) {
          outputData.value = "";
          outputBlob.value = pdfBlob;
          outputBlobUrl.value = URL.createObjectURL(pdfBlob);
        } else {
          outputData.value = text || "File Content not available";
        }
      }
    } catch (error) {
      console.error("Error fetching output content:", error);
      outputData.value = "File Content not available";
      revokeOutputBlobUrl();
    }
  }
};
const showErrorModal = ref(false);
const errorContent = ref("");
const isErrorStatus = computed(() =>
  String(showDocumentDetails.value?.transStatus || '') === 'Error'
);

const error = async () => {
  if (!isErrorStatus.value) return; // no popup if not an error
  const headers = { "Content-Type": "text/plain" };
  const reqObj = {
    DocumentVisibility: {
      fileName: showDocumentDetails.value.messageId + "_error_report.txt",
      requestType: "output",
    },
  };

  try {
    errorContent.value = "Loading...";
    showErrorModal.value = true; // ✅ This opens the popup

    const response = await axios.post(
      process.env.VUE_APP_INPUT_OUTPUT_URI,
      JSON.stringify(reqObj),
      { headers }
    );

    errorContent.value = response.data || "Error report not available.";
  } catch (err) {
    console.error("Error fetching error report:", err);
    errorContent.value = "Error report not available.";
  }
};
// Get download filename preserving the original file extension (e.g. .pdf, .xml) instead of always .txt
const getDownloadFileName = (sourceFileName, messageId) => {
  if (!sourceFileName) return `download_${messageId}.txt`;
  const lastDot = sourceFileName.lastIndexOf('.');
  const hasExtension = lastDot > 0 && lastDot < sourceFileName.length - 1;
  const baseName = hasExtension ? sourceFileName.slice(0, lastDot) : sourceFileName;
  const ext = hasExtension ? sourceFileName.slice(lastDot) : '.txt';
  return `${baseName}_${messageId}${ext}`;
};

const download = () => {
  if (selectedTab.value.title === 'Input') {
    const downloadName = getDownloadFileName(showDocumentDetails.value.fileName, showDocumentDetails.value.messageId);
    if (inputBlob.value) {
      const url = URL.createObjectURL(inputBlob.value);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      const encodedUri = 'data:text/xml;charset=utf-8,' + encodeURIComponent(inputData.value);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', downloadName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } else if (selectedTab.value.title === 'Output') {
    const downloadName = getDownloadFileName(showDocumentDetails.value.OutputFileName, showDocumentDetails.value.messageId);
    if (outputBlob.value) {
      const url = URL.createObjectURL(outputBlob.value);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      const encodedUri = 'data:text/xml;charset=utf-8,' + encodeURIComponent(outputData.value);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', downloadName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
};
const screensAccess = ref(JSON.parse(localStorage.getItem('user_info')));
const currentScreen = computed(() => {
  const path = route.value.path;
  if(path=== SHOW_DOCUMENTS_PATH ) return 'showDocuments';
  return null;
});
const hasDownloadAccess = computed(() => {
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
const isEditing = ref(false);

const enableEdit = () => {
  isEditing.value = true;
};
const saveFile = async () => {
  isEditing.value = false;
  try {
    // 1. Get SAS token from backend
    const res = await axios.get(process.env.VUE_APP_RETRIEVE_MICROSOFT_BLOB_TOKEN);
    const token = res.data.token;

    // 2. Determine edited content
    let updatedContent = "";

    if (selectedTab.value.title === "Input") {
      updatedContent = inputData.value;
    } else if (selectedTab.value.title === "Output") {
      updatedContent = outputData.value;
    } else {
      alert("Nothing to save.");
      return;
    }
    console.log(updatedContent,'edited content')
    // 3. Convert edited content to Blob
    const editedFileBlob = new Blob([updatedContent], { type: "text/plain" });
     const originalName = `${showDocumentDetails.value.fileName}`;
    const fileName = originalName.replace(/(\.[^/.]+)$/, "_edited$1");
    const uploadUrl = `${baseUrl}${fileName}`;
    const uploadRes = await axios.put(uploadUrl, editedFileBlob, {
      headers: {
        Authorization: `${token}`,
        "x-ms-version": "2023-01-03",
        "x-ms-blob-type": "BlockBlob"
      }
    });

    // 7. Success handling
    if (uploadRes.status === 201) {
      alert("File uploaded successfully.");
      closeModal();
      router.push(SHOW_DOCUMENTS_PATH);
    } else {
      throw new Error("Upload failed with status " + uploadRes.status);
    }

  } catch (error) {
    console.error("Upload error:", error);
    alert("File upload failed. Please try again.");
  }
};

const cancelEdit = () => {
  inputData.value = originalInput.value;
  isEditing.value = false;
};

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
  height: 80%;
}

.modal_body {
  height: 100%;
  overflow-y: auto;
}

/* Header */
.mod-title {
  margin-top: 5px;
  margin-left: 10px;
  font-size: 13px;
  font-weight: 500;
}

.btn-close-icon {
  cursor: pointer;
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
  background: #dfefff ;
  color: #3A506B;
  font-weight: 600;
}

/* Section */
.section {
  /* padding: 18px 20px; */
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
.badge{
    display: inline-block;
    padding: 8px 16px;
    border-radius: 20px;
    background-color: #F4F4F4F4;
    color: #3A506B;
    cursor: pointer;
    font-size: 14px;
    /* border: 1px solid #ccc; */
    user-select: none;
    transition: background-color 0.3s;
}
.table-wrapper{
  position: absolute;
  bottom: 25px;
  right: 10px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 10px; 
  white-space: nowrap;
}

.preview-img{
  height: 30px;
  width: 30px;
  cursor: pointer;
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

.tooltip-host.bottom-tooltip::after {
  top: calc(100% - 59px);
  bottom: auto;
  left: -5px;
  transform: translateX(-50%);
}

/* Dark background overlay */
.error-popup-overlay {
  background-color: rgba(55, 71, 79, 0.3);
  z-index: 2000;
}

/* Centered dialog box */
.error-popup-dialog {
  width: 90%;
  max-width: 700px; /* Limits size on large screens */
}

/* Modal content box */
.error-popup-content {
  display: flex;
  flex-direction: column;
  height: 60vh; /* Responsive vertical size */
  border-radius: 10px;
  overflow: hidden; /* Keeps scrollbars inside edges */
}

/* Header styling */
.error-popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f5f5;
  padding: 10px 16px;
  border-bottom: 1px solid #ddd;
}

/* Scrollable content area */
.error-popup-body {
  flex: 1;
  overflow: auto; /* Enables scroll */
  background: #fff;
  padding: 16px;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.4;
}
.view-wrapper {
  position: relative;
  padding: 10px 20px;
}

.input-pdf-iframe,
.output-pdf-iframe {
  width: 100%;
  height: 70vh;
  min-height: 400px;
  border: none;
  border-radius: 6px;
  background: #fff;
  overflow: hidden;
}

.edit-icon {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 18px;
  color: #333;
  cursor: pointer;
}
.editor-textarea {
  width: 100%;
  height: 70vh;        /* Adjust height as needed */
  padding: 14px;
  font-family: "Fira Code", "Consolas", monospace;
  font-size: 14px;
  line-height: 1.5;
  color: #2d2d2d;
  /* background-color: #f7f7f7; */
  border: none;
  /* border-radius: 8px; */
  resize: vertical;    /* Allow vertical resizing only */
  outline: none;
  white-space: pre;    /* Keep formatting */
  overflow-y: auto;
  box-sizing: border-box;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.editor-textarea:focus {
  border-color: #dcdcdc;      /* Blue border on focus */
  background-color: #ffffff;
}
.add-btn,.add-btn:hover{
  width: 90px; 
  height: 36px;
  border-radius: 7px;
  font-size: 12px !important;
  text-transform: uppercase;
  background-color: #3A506B !important;
  color: #FFFFFF;
}
.clear-btn,.clear-btn:hover{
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
.popup-footer{
  border-top: 1px solid #cbd5e1;
  margin-left: 1px;
}
</style>
