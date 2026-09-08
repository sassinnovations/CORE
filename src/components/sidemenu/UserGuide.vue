<template>
  <div class="viewer-wrapper d-flex mt-2">
    <!-- Sidebar -->
    <div class="sidebar shadow-sm">
      <!-- <h5 class="fw-bold mb-4 text-primary">📘 User Guide</h5> -->
      <!-- <ul class="list-unstyled">
        <li
          v-for="(item, index) in contents"
          :key="index"
          @click="scrollToPage(item.page)"
          :class="['sidebar-item', { active: activePage === item.page }]"
        >
          {{ item.title }}
        </li>
      </ul> -->
      <ul class="list-unstyled">
        <template v-for="(item, index) in contents" :key="index">
          <!-- Add line between segments -->
          <li v-if="index > 0 && item.segment !== contents[index - 1].segment" class="segment-divider"></li>

          <!-- Main item -->
          <li
            @click="scrollToPage(item.page)"
            :class="['sidebar-item', { active: activePage === item.page }]"
          >
            {{ item.title }}
          </li>

          <!-- Sub-items / children -->
          <li
            v-for="(child, cIndex) in item.children || []"
            :key="`child-${cIndex}`"
            class="sidebar-subitem"
            @click="scrollToPage(child.page)"
            :class="{ active: activePage === child.page }"
          >
            {{ child.title }}
          </li>
        </template>
      </ul>

    </div>

    <!-- PDF Viewer -->
    <div class="pdf-container">
      <!-- <div class="pdf-toolbar shadow-sm">
        <div class="toolbar-controls">
          <button class="btn btn-outline-primary btn-sm" @click="scrollToTop">
            ↑ Top
          </button>
        </div>
      </div> -->
      <div class="pdf-loading-overlay" style="position: relative;">
        <div v-if="loading" class="pdf-loading">
          <div class="loader">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
          </div>
        </div>
        <div ref="pdfContainer" @scroll="handleScroll" class="pdf-viewer"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import * as pdfjsLib from "pdfjs-dist"
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.entry"

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

const pdfContainer = ref(null)
const pageRefs = ref([])
const activePage = ref(null)

const contents = ref([
  { title: "User Guide Overview", page: 1, segment: 1 },
  { title: "Introduction", page: 4, segment: 1 },
  { title: "Key Features of DEXA", page: 8, segment: 1 },
  { title: "Role-Based Access", page: 11, segment: 1 },

  { title: "Using the Application", page: 15, segment: 2 },
  {  title: "Dashboard", page: 16, segment: 2 },
  { 
    title: "Partners & Process Hub", page: 18, segment: 2,
    children: [
      { title: "Trading Partners", page: 17 },
      { title: "Connections", page: 22 },
      { title: "Data Handling", page: 27 },
      { title: "Transformations", page: 32 },
      { title: "EndPoints", page: 37 },
    ]
  },

  { title: "Documents", page: 43, segment: 3 },
  { title: "Mappings", page: 48, segment: 3 },
  { title: "Reports", page: 53, segment: 3,
    children: [
      { title: "Transaction Reports", page: 54 },
      { title: "Customer Reports", page: 55 },
    ]
   },
  { title: "Incidents", page: 56, segment: 3 },
  { title: "Users", page: 61, segment: 3 },
  {title: "Settings", page:59, segment: 4},
  {title: "Profile", page:60, segment: 4},
])

const loading = ref('')
onMounted(async () => {
  loading.value = true
  try {
    const url = "/userguide/DexaUserGuide.pdf";
    const pdf = await pdfjsLib.getDocument(url).promise;
    const tempPages = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 0.5 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({ canvasContext: context, viewport }).promise;
      tempPages.push(canvas);
    }

    // now pdfContainer.value is guaranteed to exist
    tempPages.forEach((canvas) => pdfContainer.value.appendChild(canvas))
    pageRefs.value = tempPages;
    activePage.value = 1;
  } catch (err) {
    console.error("Error loading PDF:", err)
  } finally {
    loading.value = false
  }

});



function scrollToPage(pageNum) {
  const target = pageRefs.value[pageNum - 1]
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" })
    activePage.value = pageNum
  }
}

// function scrollToTop() {
//   pdfContainer.value.scrollTo({ top: 0, behavior: "smooth" })
// }

function handleScroll() {
  const scrollPos = pdfContainer.value.scrollTop
  let closestPage = 1
  let closestDist = Infinity

  pageRefs.value.forEach((canvas, index) => {
    const dist = Math.abs(canvas.offsetTop - scrollPos)
    if (dist < closestDist) {
      closestDist = dist
      closestPage = index + 1
    }
  })
  activePage.value = closestPage
}
</script>

<style scoped>
.viewer-wrapper {
height: calc(100vh - 190px);
  background-color: #f9fafb;
  overflow: hidden;
  font-family: "Poppins", sans-serif;
}

/* Sidebar Styling */
.sidebar {
  width: 235px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  padding: 10px;
  overflow-y: auto;
}

.sidebar h5 {
  font-size: 1.1rem;
  color: #007bff;
}

.sidebar-item {
  cursor: pointer;
  padding: 10px 14px;
  border-radius: 8px;
  margin-bottom: 6px;
  font-size: 0.95rem;
  transition: all 0.2s ease-in-out;
  color: #455a64;
  font-weight: 500;
}

.sidebar-item:hover {
  background: #eff6ff;
  color: #455a64;
}

.sidebar-item.active {
  background: #e0f2fe;
  color: #3A506B;
  font-weight: 600;
}

/* PDF Container */
.pdf-container {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: #f8fafc;
  width: calc(100% - 220px);
}

/* Toolbar */
.pdf-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  padding: 10px 20px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.toolbar-title {
  font-weight: 600;
  color: #334155;
}

.btn {
  border-radius: 6px;
  font-size: 0.85rem;
}

/* PDF Viewer */
.pdf-viewer {
  flex-grow: 1;
  overflow-y: auto;
  padding: 15px 20px;
  width: 100%;
}

.pdf-viewer canvas {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  background: #fff;
}
/* Segment Divider */
.segment-divider {
  height: 1px;
  background-color: #cbd5e1; /* light gray line */
  margin: 10px 0;
}

/* Sub-items indentation */
.sidebar-subitem {
  padding: 6px 0px 6px 30px;  /* indent */
  font-size: 0.9rem;
  color: #455a64;
  cursor: pointer;
  border-radius: 6px;
  margin-bottom: 4px;
  margin: 6px 0; 
  transition: all 0.2s ease-in-out;
}

.sidebar-subitem:hover {
  background: #eff6ff;
  color: #455a64;
}

.sidebar-subitem.active {
  background: #e0f2fe;
  color: #3A506B;
  font-weight: 600;
}
.pdf-viewer {
  flex-grow: 1;
  overflow-y: auto;
  padding: 15px 20px;
  display: flex;
  flex-direction: column;
  align-items: center; /* ✅ centers the canvases horizontally */
  background: #f8fafc;
}
.pdf-viewer canvas {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  background: #fff;
  margin: 20px 0; /* ✅ vertical spacing between pages */
}
.pdf-loading {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  font-family: "Poppins", sans-serif;
  color: #334155;
}
.pdf-loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.8); /* semi-transparent overlay */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.loader {
  display: flex;
  gap: 10px; /* space between dots */
}

.loader .dot {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #8ca3b2; /* lighter shade of #3A506B */
  opacity: 0; /* start invisible */
  animation: dotFade 1.2s infinite;
}

.loader .dot:nth-child(1) { animation-delay: 0s; }
.loader .dot:nth-child(2) { animation-delay: 0.2s; }
.loader .dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes dotFade {
  0%, 20%, 100% { opacity: 0; }
  50% { opacity: 1; }
}
</style>
