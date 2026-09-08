<template>
<div>
<!-- Show status only when user used "select all" -->
  <div v-if="selectAllPage || allItemsSelected" class="selection-status px-3 py-2 bg-light mb-2 text-center"  :class="{ 'overlay': showAddOptions }">
    <div v-if="!allItemsSelected" style="color: #475569; font-size: 13px;">
      All {{ paginatedItems.length }} {{ tabTitle }} on this page are selected.
      <a href="#" @click.stop.prevent="selectAllRecords" style="color: #163255;font-size: 14px;font-weight: 600;margin-left: 5px;">
        Select all {{ filteredItems.length }} {{ tabTitle }}
      </a>
    </div>

    <div v-else style="color: #475569; font-size: 13px;">
      All {{ filteredItems.length }} {{ tabTitle }} are selected.
      <!-- ✅ Added Clear Selection link -->
    <a href="#" @click.stop.prevent="deselectAll" style="color: #163255; font-size: 14px; font-weight: 600; margin-left: 5px;">
      Clear selection
    </a>
    </div>
  </div>

    
  <div class="card">
    <div class="d-flex justify-content-between align-items-center py-2 px-2 border-bottom">

      <!-- Left side -->
      <div class="d-flex align-items-center gap-3">
        <!-- Select all checkbox -->
        <!-- Toggle Select All with Image -->
        <span v-if="showDropdown && $route.path !== INCIDENTS_PATH" class="tooltip-host selectBtn" data-tooltip="Select">
          <img 
            :src="selectAllIcon"
            class="select-all-img"
            style="width: 18px; height: 18px; cursor: pointer;"
            @click.stop="toggleSelectAllPage"/>
        </span>
        <span class="tooltip-host refreshBtn" data-tooltip="Refresh">
        <!-- Refresh button -->
        <img @click="refreshData" src="@/assets/newIcons/refresh.png" style="width: 30px; height: 30px;"/>
        <!-- <img @click="openModalAdd" src="@/assets/newIcons/plus.png"/> -->
        </span>
      </div>

      <!-- Pagination Display - Hide when in Board view for Incidents -->
      <div class="d-flex align-items-center gap-3" ref="arrows">
        <template v-if="!($route.path === INCIDENTS_PATH && currentViewMode === 'board')">
          <small>
            <!-- Start Index -->
            <span
              contenteditable="true"
              @keydown="validateNumberInput($event)"
              @keydown.enter.prevent="onStartIndexInput"
              @blur="onStartIndexInput"
              style="display: inline-block; outline: none; text-align: right;"
            >
              {{ editableStartIndex }}
            </span>
            –
            <!-- End Index -->
            <span
              contenteditable="true"
              @keydown="restrictEndIndexInput"
              @keydown.enter.prevent="onEndIndexInput"
              @blur="onEndIndexInput"
              style="display: inline-block; outline: none; text-align: right;"
            >
              {{ editableEndIndex }}
            </span>
            of {{ filteredItems.length }}
          </small>

   
    
          <!-- Navigation Images -->
          <div class="d-flex align-items-center">
            <!-- Left Arrow -->
            <span class=" tooltip-host prevBtn" data-tooltip="Prev">
      <img
        src="@/assets/newIcons/left.png"
        alt="Previous"
        width="20"
        height="20"
        @click="editableStartIndex > 1 && goToPreviousPage()"
        :style="{ opacity: editableStartIndex <= 1 ? 0.4 : 1, cursor: editableStartIndex <= 1 ? 'not-allowed' : 'pointer' }"
      />
      </span>

      <!-- Right Arrow -->
      <span class=" tooltip-host nextBtn" data-tooltip="Next">
      <img
        src="@/assets/newIcons/right.png"
        alt="Next"
        width="20"
        height="20"
        @click="editableEndIndex < filteredItems.length && goToNextPage()"
        :style="{ opacity: editableEndIndex >= filteredItems.length ? 0.4 : 1, cursor: editableEndIndex >= filteredItems.length ? 'not-allowed' : 'pointer' }"
      />
      </span>
          </div>
        </template>

        <!-- Board/List View Toggle - Only for Incidents -->
        <div v-if="$route.path === INCIDENTS_PATH" class="view-toggle-container" style="margin-left: 12px;">
          <button 
            class="view-toggle-btn" 
            :class="{ active: currentViewMode === 'board' }"
            @click="setViewMode('board')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
            Board
          </button>
          <button 
            class="view-toggle-btn" 
            :class="{ active: currentViewMode === 'list' }"
            @click="setViewMode('list')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
            List
          </button>
        </div>
      </div>
    </div>

    <!-- Board View for Incidents -->
    <div v-if="$route.path === INCIDENTS_PATH && currentViewMode === 'board'" class="board-view-wrapper">
      <IncidentsBoard />
    </div>
    
  <div v-else class="table-wrapper" style="position: relative;" >
    <!-- Floating + Icon -->
    <!-- PLUS ICON (normal state) -->
    <!-- PLUS ICON (normal state) -->
    <div class="add-icon-container"
      v-if="!isAnyModalOpen && !hideAddIcon && $route.path !== SHOW_DOCUMENTS_PATH && $route.path!==INCIDENTS_PATH && hasCreateNewAccess"
      @click="$route.path === REGISTER_USER_PATH ? toggleAddProcess() : openAddOptions()">
      <span class="tooltip-host left-tooltip" data-tooltip="Add New">
        <img src="@/assets/newIcons/plus.png" alt="Add" class="add-icon" />
      </span>
    </div>

    <!-- EXPANDED TWO ICONS -->
    <div class="expanded-icons-container" v-if="showAddOptions && !hideAddIcon && $route.path !== REGISTER_USER_PATH">

      <!-- Import -->
      <div class="expanded-row" @click="openImport">
        <span class="expanded-label">Import</span>
        <img src="@/assets/newIcons/import.png" class="expanded-icon-img" />
      </div>

      <!-- Add -->
      <div class="expanded-row" @click="openAddProcessFromMenu">
        <span class="expanded-label">Add</span>
        <img src="@/assets/newIcons/addNew.png" class="expanded-icon-img" />
      </div>

      <!-- Close -->
      <div class="closed" @click="closeIcons">
        <span class="tooltip-host left-tooltip cancel-hover" data-tooltip="Cancel">
          <img src="@/assets/newIcons/close-icon.png" class="expanded-icon-img" />
        </span>
      </div>

    </div>

    <div class="add-icon-container" v-if="$route.path === SHOW_DOCUMENTS_PATH && !hideAddIcon" :class="{ 'add-icon-transparent': showDocumentModal,'no-click': showDocumentModal }">
      <span class="tooltip-host left-tooltip" data-tooltip="Upload">
        <img v-if="$route.path === SHOW_DOCUMENTS_PATH" src="@/assets/newIcons/upload.png"
          alt="Upload" class="add-icon" @click="openImport"/>
      </span>
    </div>
  
    <div class="table-container" ref="tableContainer" :style="{ minHeight: dataLoading ? '100px' : '' }">
      <!-- Table Header -->
      <div class="table-row table-header px-2">
        <div class="table-cell" v-if="$route.path !== INCIDENTS_PATH"
            style="flex: 0 0 30px; width:30px; min-width:30px;">
        </div>
        <div class="table-cell table-header-cell" v-for="(column,colIndex) in tableColumns" :key="column.value" @click="sortByColumn(column.value)"
          @contextmenu.prevent="handleHeaderRightClick($event)" :data-col-index="colIndex" 
          :style="{ flex: '0 0 ' + (column.width || 200) + 'px', width: (column.width || 200) + 'px', minWidth: '150px', position: 'relative'}">
          <span class="header-title" >{{ column.title }}</span>
            <img v-if="sortColumn === column.value" :src="sortOrder === 'asc' ? require('@/assets/newIcons/top-arrow.png') : require('@/assets/newIcons/down-arrow.png')"
              alt="sort" style="width: 12px; height: 12px;"/>
              <!-- 👇 Resize handle -->
            <!-- Resize handle (stop propagation so parent clicks don't fire) -->
          <span class="resize-handle" @mousedown.prevent.stop="startResize($event, column, colIndex)"
            @touchstart.prevent.stop="startResize($event, column, colIndex)"></span>
        </div>
        
      </div>
      <span v-if="dataLoading" class="text-dark d-flex  gap-1 justify-content-center align-items-center  start-50 my-2">Loading
        <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
      </span>
      <span v-if="filteredItems.length === 0 && !dataLoading && $route.path !== SHOW_DOCUMENTS_PATH"
        class="text-dark d-flex fw-bold text-nowrap segoeui-semibold justify-content-center pt-5">No items found.
      </span>
      <span v-if="filteredItems.length === 0 && $route.path === SHOW_DOCUMENTS_PATH  && !dataLoading"
        class="text-dark d-flex fw-bold pt-5 text-nowrap segoeui-semibold justify-content-center">No items found.
      </span>
      <!-- Table Body -->
    <div class="tablebody-scroll pb-1" v-if="!dataLoading" :class="{ 'with-message': (selectAllPage || allItemsSelected) }">
      <div class="table-row px-2" v-for="(item,index) in paginatedItems" :key="item.id"
        :class="{'table-active': rightClickedRow === item.id ||  isSelected(item) || (allItemsSelected || selectedItems.includes(item) && showDropdown)}"
        @mousedown.stop="startDrag(index, $event)"
        @mouseenter="dragOver(index)"
        @mouseup.stop="endDrag(index)"
        @click="onRowClick(item, index, $event)"
        @dblclick="onRowDblClick(item, $event)"
        @contextmenu.prevent="openContextMenu($event, item)">
        <!-- <div class="table-cell" v-if="$route.path === SHOW_DOCUMENTS_PATH">
        <span class="ms-4" @click="openDocumentModal(item,$event)">
              <font-awesome-icon icon="fa-regular fa-eye" :data-log="`Viewed record with Message ID: ${item.messageId}`" />
            </span>
        </div> -->
        <div class="checkbox-cell tooltip-host checkboxBtn" data-tooltip="Select" style="flex: 0 0 30px; width:30px; min-width:30px;" v-if="$route.path !== INCIDENTS_PATH">
          <img :src="isSelected(item) ? checkedIcon : uncheckedIcon" class="select-all-img"
            style="width: 18px; height: 18px; cursor: pointer;"
            @click.stop="toggleRowSelection(item)"/>

        </div>
        <div class="table-cell" v-for="column in tableColumns" :key="column.value"
          @click="column.value === 'messageId' && showDropdown ? openDocumentModal(item, $event) : ($route.path === INCIDENTS_PATH 
          && column.value === 'content' 
          && item.content
          ? downloadAttachment(item)
          : ($route.path === INCIDENTS_PATH && column.value === 'incidentNumber'
          ? openIncidentDetailsModal(item)
          : null)
          )"
          :class="[{ 'clickable-cell': column.value === 'messageId'}, { 'file-name-cell': column.title === 'File Name' },
            { 'clickable-cell': column.value === 'content'}, 
            { 'clickable-cell': $route.path === INCIDENTS_PATH && column.value === 'incidentNumber' },
            { 'assignee-cell': $route.path === INCIDENTS_PATH && column.value === 'assignee' }
          ]" 
          :style="{ flex: '0 0 ' + (column.width || 200) + 'px', minWidth: '150px', width: (column.width || 200) + 'px', position: 'relative' }">
          <!-- Special rendering for assignee column in incidents -->
          <div v-if="$route.path === INCIDENTS_PATH && column.value === 'assignee'" class="assignee-icon-wrapper" @click.stop="openAssigneeDropdown(item, $event)">
            <div class="assignee-avatar" :class="{ 'has-assignee': item.assignee }">
              <img v-if="item.assignee && item.assigneeAvatar && !failedAvatars[item.assigneeAvatar]" 
                   :src="item.assigneeAvatar" 
                   alt="Assignee" 
                   class="assignee-img"
                   @error="handleAvatarError(item.assigneeAvatar)" />
              <span v-else-if="item.assignee" class="assignee-initials">{{ getAssigneeInitials(item.assignee) }}</span>
              <img v-else src="@/assets/integration-img-icons/profile.png" alt="Unassigned" class="assignee-default-icon" />
            </div>
            <!-- Assignee Dropdown -->
            <div v-if="assigneeDropdown.open && assigneeDropdown.rowId === item.id" 
                 class="assignee-dropdown" 
                 :style="{ top: '240px', position: 'fixed', 'z-index': '9999', left: '1195px'}"
                 @click.stop>
              <div class="assignee-dropdown-item" 
                   :class="{ 'selected': !item.assignee }"
                   @click="selectAssignee(item, null)">
                <img src="@/assets/integration-img-icons/profile.png" alt="Unassigned" class="assignee-option-icon" />
                <span>Unassigned</span>
              </div>
              <!-- <div class="assignee-dropdown-item" 
                   :class="{ 'selected': item.assignee === 'Automatic' }"
                   @click="selectAssignee(item, 'Automatic')">
                <img src="@/assets/integration-img-icons/profile.png" alt="Automatic" class="assignee-option-icon" />
                <span>Automatic</span>
              </div> -->
              <div v-for="assignee in assigneesList" :key="assignee.accountId || assignee.id || assignee.emailAddress" 
                   class="assignee-dropdown-item"
                   :class="{ 'selected': item.assignee === assignee.displayName || item.assignee === assignee.emailAddress }"
                   @click="selectAssignee(item, assignee)">
                <div class="assignee-option-avatar" :style="{ backgroundColor: getAssigneeColor(assignee.displayName || assignee.emailAddress) }">
                  <img v-if="assignee.avatarUrls && assignee.avatarUrls['48x48'] && !failedAvatars[assignee.avatarUrls['48x48']]" 
                       :src="assignee.avatarUrls['48x48']" 
                       alt="Avatar" 
                       class="assignee-option-avatar-img"
                       @error="handleAvatarError(assignee.avatarUrls['48x48'])" />
                  <span v-else class="assignee-option-initials">{{ getAssigneeInitials(assignee.displayName || assignee.emailAddress) }}</span>
                </div>
                <div class="assignee-option-details">
                  <div class="assignee-option-name">{{ assignee.displayName || assignee.emailAddress || 'Unknown' }}</div>
                  <div v-if="assignee.emailAddress && assignee.emailAddress !== assignee.displayName" class="assignee-option-email">{{ assignee.emailAddress }}</div>
                </div>
              </div>
              <div v-if="assigneesLoading" class="assignee-dropdown-loading">Loading assignees...</div>
            </div>
          </div>
          <div class="" v-else-if="column.title !== 'Protocol Type' && column.title !== 'Protocol Status' && column.title !== 'Encryption Alg'">
            {{
              column.value === 'encryptionAlgorithm'
                ? encryptionBackendToLabel[item[column.value]] ?? item[column.value]
                : column.value === 'sign_Algorithm'
                ? signBackendToLabel[item[column.value]] ?? item[column.value]
                : column.value === 'url' && item.protocolType === 'AS2'
                ? item.as2Url ?? ''
                : item[column.value] === undefined || item[column.value] === 'undefined' || item[column.value] === null
                ? ''
                  : column.value === 'messageId'
                ? `MSG-${item[column.value]}` 
                : column.value === 'password'
                ? '*'.repeat((item[column.value] || '').length)
                : column.value === 'address' && typeof item[column.value] === 'object'
                ? formatAddress(item[column.value])
                : column.value === 'roleType'
                ? formatRoleType(item[column.value])
                : item[column.value]
            }}
          </div>
          <div  v-if="(column.title === 'Protocol Type' || column.title === 'Protocol Status' || column.title === 'Encryption Alg') && item[column.value] !== undefined && item[column.value] !== null && item[column.value] !== 'undefined' &&
            item[column.value] !== ''">
            {{
            column.value === 'encryptionAlgorithm'
              ? encryptionBackendToLabel[item[column.value]] ?? item[column.value]
              : column.value === 'sign_Algorithm'
              ? signBackendToLabel[item[column.value]] ?? item[column.value]
              : column.value === 'url' && item.protocolType === 'AS2'
              ? item.as2Url ?? ''
              : column.value === 'messageId'
              ? `MSG-${item[column.value]}`
              : column.value === 'password'
              ? '*'.repeat((item[column.value] || '').length)
              : column.value === 'address' && typeof item[column.value] === 'object'
              ? formatAddress(item[column.value])
              : column.value === 'roleType'
              ? formatRoleType(item[column.value])
              : item[column.value]
            }}
          </div>

        </div>
      </div>
    </div>
  </div>
    
  </div>
  <!-- Column Selector Popup (only for ShowDocumentsPath) -->
  <div v-if="showColumnPopup && $route.path === SHOW_DOCUMENTS_PATH || showColumnPopup && $route.path === INCIDENTS_PATH" class="dropdown-menu show custom-column-popup"
    :style="{ top: popupY + 'px', left: popupX + 'px', position: 'fixed', zIndex: 9999, overflowY:'auto' }">
    <div v-for="(cols, category) in groupedColumns" :key="category" class="mb-2">
      <div class="dropdown-header">{{ category }}</div>
      <div v-for="col in cols" :key="col.value" 
        class="dropdown-item customColumnDropdownItems d-flex align-items-center justify-content-between" @click="toggleColumn(col.value)" >
        <label class="mb-0">{{ col.title }}</label>
        <img :src="selectedColumnValues.includes(col.value) 
          ? require('@/assets/newIcons/checkedcolumn-img.png') 
          : require('@/assets/newIcons/uncheckedcolumn-img.png')" width="18" height="18"
        />
      </div>
    </div>

  </div>

    <!-- Context Menu -->
    <ul v-if="contextMenu.visible && showDropdown && !isAnyModalOpen" class="dropdown-menu show" :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px',position: 'fixed', zIndex: 9999 }">
      <!-- <li v-if="$route.path!==SHOW_DOCUMENTS_PATH && $route.path !== REGISTER_USER_PATH && hasImportAccess"> <a class="dropdown-item" @click="openImport(contextMenu.row)"  >Import</a></li> -->
      <li v-if="$route.path===SHOW_DOCUMENTS_PATH && hasReprocessAccess"><a class="dropdown-item"  @click="actionProcess('Re Process', data, selectedItems)">Re Process</a></li>
      <li v-if=" $route.path !== REGISTER_USER_PATH && hasExportAccess" class="dropdown-submenu" @click="toggleSubmenu(true)">
        <a class="dropdown-item dropdown-toggle" href="#"  @click.prevent.stop="submenuOpen = !submenuOpen">Export To</a>
        <ul class="dropdown-menu submenu" :class="{ show: submenuOpen }" :style="{ top: submenuTop + 'px', left: submenuLeft + 'px' }" @click.stop>
          <li><a class="dropdown-item" @click="closeContextMenu(); console.log('doctype:', tabTitle);exportData('xml', selectedItems, route, tabTitle)">XML</a></li>
          <li><a class="dropdown-item" @click="closeContextMenu(); exportData('excel', selectedItems, route, tabTitle)">Excel</a></li>
          <li><a class="dropdown-item" @click="closeContextMenu(); exportData('json', selectedItems, route, tabTitle)">JSON</a></li>

        </ul>
      </li>
      <li v-if="$route.path!==SHOW_DOCUMENTS_PATH && hasDeleteAccess"><a class="dropdown-item text-danger" @click="deleteSelected(contextMenu.row)">Delete</a></li>
    </ul>
  </div>
</div>
<div class="overlay"   v-if="showAddOptions" @click="closeAddOptions"></div>
    <div class="overlay" v-if="showAddProcess"  @click="toggleAddProcess"></div>
    <div v-if="showEditModal" class="overlay" @click="toggleFilter"></div>
    <div class="overlay" v-if="showDocumentModal" @click="openDocumentModal"></div>
   <AddNewProcess v-if="showAddProcess" :showAddProcess="showAddProcess" :fieldErrors="fieldErrors" :isSaving="isSaving" @save="saveNewData" @close="closeModalAdd" @clearFieldError="(field) => fieldErrors[field] = ''" />
  <EditProcess v-if="showEditModal" :selectedItem="selectedRow" @update="updateData" :fieldErrors="fieldErrors" :isSaving="isSaving" @close="closeModal" :showEditModal="showEditModal" @clearFieldError="(field) => fieldErrors[field] = ''" />
  <DocumentDetailsModal v-if="showDocumentModal" :selectedItem="selectedRow"
    :showDocumentModal="showDocumentModal"  @close="closeModal"/>
  <IncidentDetailsModal 
    v-if="showIncidentDetailsModal" 
    :showModal="showIncidentDetailsModal"
    :incidentData="selectedIncident"
    @close="closeIncidentDetailsModal"
    @update="handleIncidentUpdate"
  />
  <ToastAsyncComp v-if="toastOpen" :isToastOpen="toastOpen" :toastTitle="toastTitle" :toastSubTitle="toastSubTitle" :confirmMode="confirmMode" @closeToast="toastOpen = false" @confirmYes="handleConfirmYes"/>
  <ImportModal v-if="isImportModalOpen" @importData="handleImport" @close="closeImportModal"/>

</template>
<script setup>
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { xml2js } from 'xml-js';
import { storeToRefs } from "pinia";

import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faEye } from '@fortawesome/free-regular-svg-icons'
import { faCircleNotch } from '@fortawesome/free-solid-svg-icons'
import { ref, computed, watch, watchEffect, onMounted, onBeforeUnmount, defineProps,defineEmits } from 'vue';
import { provide } from 'vue';
import ImportModal from './modals/ImportModal.vue'
import { actionProcess } from '@/utils/actionUtils.js'; // Import utility functions for exporting
// import AddNewProcessLatest from './modals/AddNewProcessLatest.vue';
// import AddNewProcess from './modals/AddNewProcess.vue';
import DocumentDetailsModal from './modals/DocumentDetailsModal.vue';
import IncidentDetailsModal from './modals/IncidentDetailsModal.vue';
import IncidentsBoard from './IncidentsBoard.vue';
// import ActionsProcess from './actions/ActionsProcess.vue';
import { useReceiveProcessStore } from '@/store/processes/ReceiveProcessStore';
import { useSplitProcessStore } from '@/store/processes/SplitProcessStore';
import { useRouteProcessStore } from '@/store/processes/RouteProcessStore';
import { useSendProcessStore } from '@/store/processes/SendProcessStore';
import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore';
import { usePartnersStore } from '@/store/partners/PartnersStore';
import { useUsersStore } from '@/store/users/UsersStore';
import { useIncidentsStore } from '@/store/incidents/IncidentsStore'
import {
  RECEIVE_PROCESS_PATH, SPLIT_PROCESS_PATH, ROUTE_PROCESS_PATH, SEND_PROCESS_PATH,
  SHOW_DOCUMENTS_PATH, PARTNERS_PATH, REGISTER_USER_PATH, INCIDENTS_PATH
} from '@/routepaths.js';
import { useRoute } from 'vue-router'
import { toast } from 'vue3-toastify';
import axios from 'axios';
import { defineAsyncComponent } from 'vue'
import 'vue3-toastify/dist/index.css';
import { exportData } from '@/utils/exportUtils.js';
import AddNewProcess from './modals/AddNewProcess.vue';
import EditProcess from './modals/EditProcess.vue';
// import checkedIcon from '@/assets/newIcons/selected-checkbox.png'
import checkedIcon from '@/assets/newIcons/checkboxNew.png'
import uncheckedIcon from '@/assets/newIcons/checkbox.png'
library.add(faEye,faCircleNotch)
const route = useRoute()
const store = ref();
// const { searchActive} = inject('searchTermDropdown')
const selectedItems = ref([]);
const currentPage = ref(1);

// Load itemsPerPage from localStorage
const loadItemsPerPage = () => {
    const saved = localStorage.getItem('displaySettings');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            return parsed.itemsPerPage ? Number(parsed.itemsPerPage) : 10;
        } catch (e) {
            console.error('Error loading itemsPerPage:', e);
            return 10;
        }
    }
    return 10;
};

// Load default sorting from localStorage
const loadDefaultSorting = () => {
  // eslint-disable-next-line no-debugger
debugger;
    const saved = localStorage.getItem('displaySettings');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            return parsed.defaultSorting || 'name-asc';
        } catch (e) {
            console.error('Error loading default sorting:', e);
            return 'name-asc';
        }
    }
    return 'name-asc';
};

// Map sorting option to column key and sort order
const getSortingConfig = (sortingOption, availableColumns) => {
    if (!availableColumns || availableColumns.length === 0) {
        return { column: null, order: 'asc' };
    }
    
    const columnValues = availableColumns.map(col => col.value);
    
    switch (sortingOption) {
        case 'latest-update': {
            // Look for date/time columns (desc order - newest first)
            const dateColumns = ['transStartDateTime', 'updatedAt', 'createdAt', 'lastUpdated', 'updateDate'];
            const dateCol = dateColumns.find(col => columnValues.includes(col));
            if (dateCol) {
                return { column: dateCol, order: 'desc' };
            }
            // Fallback to first column descending
            return { column: columnValues[0], order: 'desc' };
        }
            
        case 'oldest-first': {
            // Look for date/time columns (asc order - oldest first)
            const dateColumns = ['transStartDateTime', 'updatedAt', 'createdAt', 'lastUpdated', 'updateDate'];
            const dateColAsc = dateColumns.find(col => columnValues.includes(col));
            if (dateColAsc) {
                return { column: dateColAsc, order: 'asc' };
            }
            // Fallback to first column ascending
            return { column: columnValues[0], order: 'asc' };
        }
            
        case 'name-asc': {
            // Look for name columns (asc order)
            const nameColumns = ['PartnerName', 'mrsFileName', 'name', 'fileName', 'messageId'];
            const nameColAsc = nameColumns.find(col => columnValues.includes(col));
            if (nameColAsc) {
                return { column: nameColAsc, order: 'asc' };
            }
            // Fallback to first column ascending
            return { column: columnValues[0], order: 'asc' };
        }
            
        case 'name-desc': {
            // Look for name columns (desc order)
            const nameColumns = ['PartnerName', 'mrsFileName', 'name', 'fileName', 'messageId'];
            const nameColDesc = nameColumns.find(col => columnValues.includes(col));
            if (nameColDesc) {
                return { column: nameColDesc, order: 'desc' };
            }
            // Fallback to first column descending
            return { column: columnValues[0], order: 'desc' };
        }
            
        default:
            return { column: columnValues[0], order: 'desc' };
    }
};

// Apply default sorting
const applyDefaultSorting = (force = false, sortingOption = null) => {
    // eslint-disable-next-line no-debugger
    debugger;
    console.log('=== applyDefaultSorting called ===');
    console.log('force:', force, 'sortingOption:', sortingOption);
    
    if (!columns.value || columns.value.length === 0 || !data.value || data.value.length === 0) {
        console.log('No columns or data, returning');
        return;
    }
    
    // Only apply if not already applied (unless forced)
    if (!force && defaultSortingApplied.value) {
        console.log('Already applied, returning');
        return;
    }
    
    // Use provided sorting option or load from localStorage
    const defaultSorting = sortingOption || loadDefaultSorting();
    console.log('defaultSorting:', defaultSorting);
    
    // Update current sorting type
    currentSortingType.value = defaultSorting;
    
    // For latest-update: API returns data with latest first (due to .reverse() in store)
    if (defaultSorting === 'latest-update') {
        console.log('Using API order for latest-update');
        // Data is already in latest-first order from API
        sortColumn.value = null;
        sortOrder.value = 'desc';
        // Keep data as-is (latest first)
        allItems.value = [...data.value];
        defaultSortingApplied.value = true;
        console.log('Latest-update applied, first item:', data.value[0]);
        return;
    }
    
    // For oldest-first: Reverse the API data (which comes latest first)
    if (defaultSorting === 'oldest-first') {
        console.log('Reversing data for oldest-first');
        // Reverse to get oldest first
        const reversedData = [...data.value].reverse();
        data.value = reversedData;
        allItems.value = [...reversedData];
        sortColumn.value = null;
        sortOrder.value = 'asc';
        defaultSortingApplied.value = true;
        console.log('Oldest-first applied, first item:', data.value[0]);
        return;
    }
    
    // For name-based sorting (name-asc, name-desc), sort locally
    const sortConfig = getSortingConfig(defaultSorting, columns.value);
    console.log('sortConfig:', sortConfig);
    
    if (sortConfig.column) {
        sortColumn.value = sortConfig.column;
        sortOrder.value = sortConfig.order;
        
        // Apply sorting to data
        const sortedData = [...data.value].sort((a, b) => {
            const valA = normalizeValue(a[sortConfig.column]);
            const valB = normalizeValue(b[sortConfig.column]);
            
            if (valA < valB) return sortConfig.order === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.order === 'asc' ? 1 : -1;
            return 0;
        });
        
        data.value = sortedData;
        allItems.value = [...sortedData];
        defaultSortingApplied.value = true;
        console.log('Local sorting applied for:', defaultSorting, 'first item:', data.value[0]);
    }
};

const itemsPerPage = ref(loadItemsPerPage());
// const searchTerm = ref('');
const selectAll = ref(false)
// const selectAllPage = ref(false)
const showEditModal = ref(false);
const selectedRow = ref(null);
const showIncidentDetailsModal = ref(false);
const selectedIncident = ref({});
// const isModalOpen = ref(false);
const showDocumentModal = ref(false);
const columns = ref([])
const data = ref([])
const dataLoading = ref('');
const showAddProcess = ref(false);
const showAddOptions = ref(false);
const isSaving = ref(false);

// View mode for Incidents (board/list toggle)
const currentViewMode = ref('list');
const setViewMode = (mode) => {
  currentViewMode.value = mode;
};

const counter = ref(''); // Initial counter value for add new data
const emit = defineEmits(['resetSearchFilters']);  //this if for reverting the searchtext from searchform when loaddata fun hits.

defineProps({
  tabTitle: {
    type: String,
    required: true
  },
   hideAddIcon: {
    type: Boolean,
    default: false
  }
})
const importExist = ref({
  isExist: false,
  item: '',
  isoverWrite: false,
  ovrWrite: false,
  fileCheck: false,
  isSupportFormatError: '',
  isPasswordFieldEnable: ''
})
const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  row: null
});

// Assignee dropdown state
const assigneeDropdown = ref({
  open: false,
  rowId: null,
  x: 0,
  y: 0
});
const assigneesList = ref([]);
const assigneesLoading = ref(false);
const failedAvatars = ref({}); // Track which avatar URLs have failed to load (object for better Vue reactivity)

// Handle avatar image load errors
const handleAvatarError = (avatarUrl) => {
  if (avatarUrl) {
    failedAvatars.value[avatarUrl] = true;
  }
};
let resizingColumn = null;
let startX = 0;
let startWidth = 0;

const startResize = (e, column) => {
  resizingColumn = column;
  startX = e.pageX;
  startWidth = column.width || e.target.parentElement.offsetWidth;

  document.addEventListener("mousemove", handleResize);
  document.addEventListener("mouseup", stopResize);
};

const handleResize = (e) => {
  if (!resizingColumn) return;
  const diffX = e.pageX - startX;
  resizingColumn.width = Math.max(50, startWidth + diffX); // min width 50px
};

const stopResize = () => {
  document.removeEventListener("mousemove", handleResize);
  document.removeEventListener("mouseup", stopResize);
  resizingColumn = null;
};
const rightClickedRow = ref(null);

const openContextMenu = (event, row) => {
    rightClickedRow.value = row.id;
     if (!isSelected(row)) {
    selectedItems.value = [row];   // Select only this row
  }
    submenuOpen.value = false;  
  contextMenu.value = {
    visible: true,
    x: event.pageX,
    y: event.pageY,
    row
  };
};
onMounted(() => {
  if (route.path === SHOW_DOCUMENTS_PATH ) {
    showDocsStore.resetToDefault(); 
  }
   if (route.path === INCIDENTS_PATH ) {
    incidentStore.resetToDefault();
    document.addEventListener('click', handleAssigneeClickOutside);
  }
});
// const lastSelectedIndex = ref(null);
const isDragging = ref(false);
const dragStartIndex = ref(null); // track if mouse entered other rows
let clickTimer = null;

const onRowClick = (item, index, event) => {
  if (isDragging.value) return; // ignore clicks while dragging

  // clear existing click timer
  if (clickTimer) clearTimeout(clickTimer);

  // delay single-click to see if it's a double-click
  clickTimer = setTimeout(() => {
    toggleSelect(item, index, event);
    clickTimer = null;
  }, 250); // short delay to differentiate dblclick
};

const onRowDblClick = (item, event) => {
  if (clickTimer) {
    clearTimeout(clickTimer); // cancel single-click action
    clickTimer = null;
  }

  event.stopPropagation();

  if (route.path !== SHOW_DOCUMENTS_PATH && route.path !== INCIDENTS_PATH) {
    editPopup(item);
  }
};

const toggleSelect = (item, index, event) => {
  if (isDragging.value) return; // Ignore click during drag

  if (event.shiftKey && lastSelectedIndex.value !== null) {
    // Shift + click range select
    const [start, end] = [lastSelectedIndex.value, index].sort((a, b) => a - b);
    for (let i = start; i <= end; i++) {
      if (!selectedItems.value.includes(paginatedItems.value[i])) {
        selectedItems.value.push(paginatedItems.value[i]);
      }
    }
  } else {
    // Toggle single selection
    const idx = selectedItems.value.indexOf(item);
    if (idx > -1) selectedItems.value.splice(idx, 1);
    else selectedItems.value.push(item);
    lastSelectedIndex.value = index;
  }
};

// Drag select
const startDrag = (index) => {
  isDragging.value = true;
  dragStartIndex.value = index;
};

const dragOver = (index) => {
  if (!isDragging.value) return;
  const [start, end] = [dragStartIndex.value, index].sort((a, b) => a - b);
  selectedItems.value = [];
  for (let i = start; i <= end; i++) {
    selectedItems.value.push(paginatedItems.value[i]);
  }
};

const endDrag = () => {
  isDragging.value = false;
};



const tableColumns = computed(() => {
  if (route.path === SHOW_DOCUMENTS_PATH) {
    return visibleColumnsDocs.value
  }

  if (route.path === INCIDENTS_PATH) {
    return visibleColumnsIncidents.value
  }

  // ✅ Make a copy, never mutate the original
  let cols = [...columns.value]

  // ✅ If route is Registered User and not SuperAdmin → filter column
  if (route.path === REGISTER_USER_PATH && screensAccess.value.roleType !== 'SuperAdmin') {
    cols = cols.filter(col => col.title !== 'Organization Name')
  }

  // ✅ Return final list
  return cols
})


const showColumnPopup = ref(false);
const popupX = ref(0);
const popupY = ref(0);

const showDocsStore = useShowDocumentsStore();
const incidentStore = useIncidentsStore();
const { visibleColumns: visibleColumnsDocs } = storeToRefs(showDocsStore);
const { visibleColumns: visibleColumnsIncidents } = storeToRefs(incidentStore);

const handleClickOutside = (event) => {
  const popup = document.querySelector('.custom-column-popup');
  if (popup && !popup.contains(event.target)) {
    showColumnPopup.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
});
const selectedColumnValues = ref([]);
const tableContainer = ref(null);
const arrows = ref(null);
const handleHeaderRightClick = (event) => {
  if (route.path === SHOW_DOCUMENTS_PATH || INCIDENTS_PATH) {
    openColumnPopup(event);
  }
};
// opens custom columns popup
const openColumnPopup = (event) => {
  popupX.value = event.clientX
  popupY.value = event.clientY
  showColumnPopup.value = true

  // Pick the right store based on route
  let visibleColumns
  if (route.path === SHOW_DOCUMENTS_PATH) {
    visibleColumns = visibleColumnsDocs.value
  } else if (route.path === INCIDENTS_PATH) {
    visibleColumns = visibleColumnsIncidents.value
  } else {
    return
  }

  // Preselect only currently visible columns
  selectedColumnValues.value = visibleColumns.map(col => col.value)
}

// Add selected columns to table
const toggleColumn = (colValue) => {
  const index = selectedColumnValues.value.indexOf(colValue);
  if (index === -1) {
    selectedColumnValues.value.push(colValue);
  } else {
    selectedColumnValues.value.splice(index, 1);
  }

  // Apply immediately when user toggles (prevents applying during open sync)
  if(route.path === SHOW_DOCUMENTS_PATH){
showDocsStore.setVisibleColumns(selectedColumnValues.value);
  }
    if(route.path === INCIDENTS_PATH){
incidentStore.setVisibleColumns(selectedColumnValues.value);
  }
};

// Auto-apply whenever selectedColumnValues changes
watch(selectedColumnValues, (newVal) => {
    if(route.path === SHOW_DOCUMENTS_PATH){
showDocsStore.setVisibleColumns(newVal);
  }
      if(route.path === INCIDENTS_PATH){
incidentStore.setVisibleColumns(newVal);
  }
}, { deep: true });
const groupedColumns = computed(() => {
  const groups = {};
  if(route.path === SHOW_DOCUMENTS_PATH){
 showDocsStore.allColumns.forEach(col => {
    if (!groups[col.category]) groups[col.category] = [];
    groups[col.category].push(col);
  });
  
  }
    if(route.path === INCIDENTS_PATH){
 incidentStore.allColumns.forEach(col => {
    if (!groups[col.category]) groups[col.category] = [];
    groups[col.category].push(col);
  });
}
  return groups;
});




const toggleFilter = () => {
  showEditModal.value = !showEditModal.value;
};
const closeContextMenu = () => {
  contextMenu.value.visible = false;
  submenuOpen.value = false; 
   rightClickedRow.value = null;   // remove highlight

  // document.removeEventListener("click", closeContextMenu);
};
const openAddOptions = () => {
  showAddOptions.value = true;
};
const closeIcons = () => {
  showAddOptions.value = false;
};
const closeAddOptions = () => {
  showAddOptions.value = false;
};
const openAddProcessFromMenu = () => {
  closeAddOptions();
  toggleAddProcess();  // opens the AddNewProcess modal
};

const toggleAddProcess = () => {
  showAddProcess.value = !showAddProcess.value;
  fieldErrors.value = {};
};

// Open Edit modal
const editPopup = (item) => {
  if (!hasWriteAccess.value) {
    return;
  }

  // For Partners screen, preserve original identifiers so store can
  // send them as `email` / `partner_GSId` and the edited ones as
  // `newEmail` / `new_partner_GSId`
  if (route.path === PARTNERS_PATH) {
    selectedRow.value = {
      ...item,
      originalEmail: item.email,
      originalPartnerGSId: item.partner_GSId,
    };
  } else {
    selectedRow.value = { ...item };
  }

  // Clear fieldErrors when opening edit modal
  fieldErrors.value = {};
  showEditModal.value = true;
  showAddProcess.value = false;
  // showEditUserModal.value = !showEditUserModal.value;
  // const user_roleType = ref(JSON.parse(sessionStorage.getItem('user_info')))
  // console.log(user_roleType.value.roleType,'role')
  // user_roleType.value.roleType !== 'admin' ? showEditModal.value = false : showEditModal.value = true;
  // route.path === PARTNERS_PATH  ? showEditModal.value = true : showEditModal.value = false;
  // route.path === RECEIVE_PROCESS_PATH  ? showEditModal.value = true : showEditModal.value = false;
};
const allItems = ref([]);
const sortColumn = ref(null);
const sortOrder = ref('asc');
const allItemsSelected = ref(false);
const defaultSortingApplied = ref(false); // Track if default sorting has been applied
const settingsSortingInProgress = ref(false); // Track if sorting is triggered from settings
const sortByColumn = (column) => {
   // eslint-disable-next-line no-debugger
debugger;
  console.log('---sortByColumn called---');
  console.log('Before sorting: sortColumn:', sortColumn.value, 'sortOrder:', sortOrder.value);
  console.log('data before sort:', JSON.parse(JSON.stringify(data.value)));
  console.log('allItems before sort:', JSON.parse(JSON.stringify(allItems.value)));
  
  // Mark that user has manually sorted (override default sorting)
  defaultSortingApplied.value = true;
  
  if (sortColumn.value === column) {
    // Toggle sort order
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    // Set new column
    sortColumn.value = column;

    // Detect if already sorted ascending
    const isAscending = data.value.every((item, i, arr) => {
      if (i === 0) return true;
      const a = normalizeValue(arr[i - 1][column]);
      const b = normalizeValue(arr[i][column]);
      return a <= b;
    });

    sortOrder.value = isAscending ? 'desc' : 'asc';
  }

  // ✅ Sort correctly based on normalized numeric or string values
  data.value.sort((a, b) => {
    const valA = normalizeValue(a[column]);
    const valB = normalizeValue(b[column]);

    if (valA < valB) return sortOrder.value === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder.value === 'asc' ? 1 : -1;
    return 0;
  });
  console.log('data after sort:', JSON.parse(JSON.stringify(data.value)));
  console.log('allItems after sort:', JSON.parse(JSON.stringify(allItems.value)));
};

// ✅ Utility: convert stringified numbers to real numbers for comparison
const normalizeValue = (value) => {
  if (value == null) return ''; // handle null/undefined
  const num = Number(value);
  return isNaN(num) ? String(value).toLowerCase() : num;
};

// Current sorting type from settings
const currentSortingType = ref(loadDefaultSorting());

// Filtered and sorted items
const filteredItems = computed(() => {
  const items = [...allItems.value];

  // If sorting by column header (sortColumn is set), sort by that column
  if (sortColumn.value && sortColumn.value !== 'ruleId') {
    items.sort((a, b) => {
      const valA = normalizeValue(a[sortColumn.value]);
      const valB = normalizeValue(b[sortColumn.value]);
      
      if (valA < valB) return sortOrder.value === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder.value === 'asc' ? 1 : -1;
      return 0;
    });
  }

  return items;
});

onMounted(() => {
  window.addEventListener("click", closeContextMenu);
});
onBeforeUnmount(() => {
  window.removeEventListener("click", closeContextMenu);
});
const isSelected = (item) => {
  // If all items are selected, return true for all items
  if (allItemsSelected.value) {
    return true
  }
  return selectedItems.value.some(i => i.id === item.id)
}

// Helper function to check if all filtered items are selected
const checkIfAllItemsSelected = () => {
  if (filteredItems.value.length === 0) {
    return false
  }
  if (selectedItems.value.length !== filteredItems.value.length) {
    return false
  }
  // Check if every filtered item is in selectedItems
  return filteredItems.value.every(fItem => 
    selectedItems.value.some(sItem => sItem.id === fItem.id)
  )
}

const toggleRowSelection = (item) => {
  // If all items are selected, first clear the allItemsSelected flag
  // and populate selectedItems with all filtered items
  if (allItemsSelected.value) {
    allItemsSelected.value = false
    selectedItems.value = [...filteredItems.value]
  }
  
  const exists = selectedItems.value.some(i => i.id === item.id)

  if (exists) {
    selectedItems.value = selectedItems.value.filter(i => i.id !== item.id)
  } else {
    selectedItems.value = [...selectedItems.value, item]
  }
  
  // After toggling, check if all filtered items are now selected
  // If yes, set allItemsSelected to true to show "All X tabTitle are selected" message
  allItemsSelected.value = checkIfAllItemsSelected()
}

const selectAllPage = computed(() =>
  paginatedItems.value.length > 0 &&
  paginatedItems.value.every(i => selectedItems.value.includes(i))
)
const selectAllIcon = computed(() =>
  selectAllPage.value || allItemsSelected.value ? checkedIcon : uncheckedIcon
)
// toggle select all (page)
const toggleSelectAllPage = () => {
  if (allItemsSelected.value) {
    // 🔹 If all records were selected earlier, deselect everything
    selectedItems.value = []
    allItemsSelected.value = false
    selectAllPage.value = false
  } else if (selectAllPage.value) {
    // 🔹 If only current page was selected, deselect page items
    selectedItems.value = selectedItems.value.filter(
      i => !paginatedItems.value.includes(i)
    )
    allItemsSelected.value = false
  } else {
    // 🔹 Otherwise, select all items on current page
    const newSet = new Set([...selectedItems.value, ...paginatedItems.value])
    selectedItems.value = [...newSet]
    selectAllPage.value = true
    
    // Check if all filtered items are now selected
    allItemsSelected.value = checkIfAllItemsSelected()
  }
}

const lastSelectedIndex = ref(null);

// select all records (filtered list)
const selectAllRecords = () => {
  selectedItems.value = [...filteredItems.value]
  allItemsSelected.value = true
  selectAllPage.value = false
}



// const toggleRowSelection = (item, event, index) => {
//   if (event.shiftKey && lastSelectedIndex.value !== null) {
//     // SHIFT selection range
//     const start = Math.min(lastSelectedIndex.value, index);
//     const end = Math.max(lastSelectedIndex.value, index);
//     selectedItems.value = [];
//     for (let i = start; i <= end; i++) {
//       selectedItems.value.push(paginatedItems.value[i]);
//     }
//   } else if (event.ctrlKey || event.metaKey) {
//     // Ctrl/Cmd multi-select
//     if (selectedItems.value.includes(item)) {
//       selectedItems.value = selectedItems.value.filter(i => i !== item);
//     } else {
//       selectedItems.value.push(item);
//     }
//     lastSelectedIndex.value = index;
//   } else {
//     // Single click selection
//     selectedItems.value = [item];
//     lastSelectedIndex.value = index;
//   }
// };
const deselectAll = (e) => {
  if (tableContainer.value?.contains(e.target) || arrows.value?.contains(e.target)) return;
  selectedItems.value = [];
  allItemsSelected.value = false;
};




onMounted(() => {
  document.addEventListener("click", deselectAll);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", deselectAll);
});

// Navigate to next page based on editable indexes
const goToNextPage = () => {
  if (editableEndIndex.value >= filteredItems.value.length) return;
  
  const newStart = editableEndIndex.value + 1;
  const newEnd = Math.min(editableEndIndex.value + itemsPerPage.value, filteredItems.value.length);
  
  editableStartIndex.value = newStart;
  editableEndIndex.value = newEnd;
};

// Navigate to previous page based on editable indexes
const goToPreviousPage = () => {
  if (editableStartIndex.value <= 1) return;
  
  const newEnd = editableStartIndex.value - 1;
  const newStart = Math.max(newEnd - itemsPerPage.value + 1, 1);
  
  editableStartIndex.value = newStart;
  editableEndIndex.value = newEnd;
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
const isImportModalOpen = ref(false)
const openImport = () => {
  isImportModalOpen.value = true;
  showAddOptions.value = false;
}
const closeImportModal = () => {
  isImportModalOpen.value = false;
}

// Normalize imported row keys (especially from Excel where headers may be "Sender", "MessageType", etc.)
const normalizeImportedData = (rows) => {
  if (!Array.isArray(rows)) return [];

  return rows.map((item) => {
    if (!item || typeof item !== 'object') return item;

    // Build a lower‑cased key map for case-insensitive matching
    const lower = {};
    Object.keys(item).forEach((key) => {
      if (!key) return;
      lower[key.toLowerCase()] = item[key];
    });

    const normalized = { ...item };

    switch (route.path) {
      case RECEIVE_PROCESS_PATH:
        normalized.url = normalized.url ?? lower['url'];
        normalized.userName = normalized.userName ?? lower['username'];
        normalized.port = normalized.port ?? lower['port'];
        normalized.protocolType = normalized.protocolType ?? lower['protocoltype'];
        normalized.password = normalized.password ?? lower['password'];
        break;

      case SPLIT_PROCESS_PATH:
      case ROUTE_PROCESS_PATH:
      case SEND_PROCESS_PATH:
        normalized.sender = normalized.sender ?? lower['sender'];
        normalized.receiver = normalized.receiver ?? lower['receiver'];
        normalized.messageType = normalized.messageType ?? lower['messagetype'];
        normalized.transactionType = normalized.transactionType ?? lower['transactiontype'];

        // Route / Send only fields
        normalized.mapName = normalized.mapName ?? lower['mapname'];
        normalized.protocolChannel = normalized.protocolChannel ?? lower['protocolchannel'];
        normalized.EightyBitRequired = normalized.EightyBitRequired ?? lower['eightybitrequired'];
        normalized.batchOutputFlag = normalized.batchOutputFlag ?? lower['batchoutputflag'];
        break;

      case PARTNERS_PATH:
        normalized.PartnerName = normalized.PartnerName ?? lower['partnername'];
        normalized.partner_GSId = normalized.partner_GSId ?? lower['partner_gsid'] ?? lower['partnergsid'];
        // Address may come as a single "address" column or split into multiple columns
        if (!normalized.address) {
          const street = lower['address_street'] || lower['street'] || '';
          const state = lower['address_state'] || lower['state'] || '';
          const country = lower['address_country'] || lower['country'] || '';
          const city = lower['address_city'] || lower['city'] || '';
          const landmark = lower['address_landmark'] || lower['landmark'] || '';
          const postal = lower['address_postal'] || lower['postal'] || lower['pincode'] || '';

          const addressObj = {
            Street: street,
            Landmark: landmark,
            Country: country,
            State: state,
            City: city,
            Postal: postal
          };

          // If at least one piece exists, store as object (used later by formatAddress)
          if (Object.values(addressObj).some(Boolean)) {
            normalized.address = addressObj;
          } else {
            normalized.address = lower['address'];
          }
        }
        normalized.phoneNumber = normalized.phoneNumber ?? lower['phonenumber'];
        normalized.email = normalized.email ?? lower['email'];
        break;

      default:
        break;
    }

    return normalized;
  });
};

// Email validation function
const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  // Email pattern: at least 2 characters before @, valid domain
  const emailPattern = /^[a-zA-Z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,}$/;
  return emailPattern.test(email.trim());
};

// Phone number validation function
const validatePhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return false;
  // Convert to string if it's a number
  const phoneStr = String(phoneNumber).trim();
  if (phoneStr === '') return false;
  // Phone pattern: allows optional +, then 10-15 digits (with optional spaces, dashes, or parentheses)
  // Minimum 10 digits, maximum 15 digits
  const digitsOnly = phoneStr.replace(/[\s\-()+ ]/g, '');
  if (!/^\d+$/.test(digitsOnly)) return false; // Must contain only digits after removing allowed characters
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

// Validate phone numbers in imported data for partners path
const validateImportedPhoneNumbers = (data) => {
  if (route.path !== PARTNERS_PATH) return { isValid: true };
  
  if (!Array.isArray(data) || data.length === 0) return { isValid: true };
  
  // Check each row for phone number field
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (!row || typeof row !== 'object') continue;
    
    // Check for phone number in various possible field names (case-insensitive)
    let phoneValue = null;
    const phoneKey = Object.keys(row).find(key => 
      key.toLowerCase() === 'phonenumber' || 
      key.toLowerCase() === 'phone' || 
      key.toLowerCase() === 'mobile' ||
      key.toLowerCase() === 'mobilenumber'
    );
    
    if (phoneKey) {
      phoneValue = row[phoneKey];
    } else if (row.phoneNumber !== undefined) {
      phoneValue = row.phoneNumber;
    } else if (row.PhoneNumber !== undefined) {
      phoneValue = row.PhoneNumber;
    } else if (row.phone !== undefined) {
      phoneValue = row.phone;
    }
    
    // If phone field exists and has a value, validate it
    if (phoneValue !== undefined && phoneValue !== null && String(phoneValue).trim() !== '') {
      if (!validatePhoneNumber(phoneValue)) {
        return { 
          isValid: false, 
          message: 'The file contains invalid phone number (must be 10-15 digits)',
          rowIndex: i + 1 
        };
      }
    }
  }
  
  return { isValid: true };
};

// Validate emails in imported data for partners path
const validateImportedEmails = (data) => {
  if (route.path !== PARTNERS_PATH) return { isValid: true };
  
  if (!Array.isArray(data) || data.length === 0) return { isValid: true };
  
  // Check each row for email field
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (!row || typeof row !== 'object') continue;
    
    // Check for email in various possible field names (case-insensitive)
    let emailValue = null;
    const emailKey = Object.keys(row).find(key => key.toLowerCase() === 'email');
    
    if (emailKey) {
      emailValue = row[emailKey];
    } else if (row.email !== undefined) {
      emailValue = row.email;
    } else if (row.Email !== undefined) {
      emailValue = row.Email;
    } else if (row.EMAIL !== undefined) {
      emailValue = row.EMAIL;
    }
    
    // If email field exists and has a value, validate it
    if (emailValue && typeof emailValue === 'string' && emailValue.trim() !== '') {
      if (!validateEmail(emailValue)) {
        return { 
          isValid: false, 
          message: 'The file contains invalid email',
          rowIndex: i + 1 
        };
      }
    }
  }
  
  return { isValid: true };
};

const handleImport = (file) => {
  // eslint-disable-next-line no-debugger
  debugger;
  const fileExtension = file.name.split('.').pop().toLowerCase();
  if (fileExtension === 'xlsx' || fileExtension === 'xls') {
    parseExcelFile(file)
      .then((data) => {
        console.log('Excel imported data (raw):', data);
        // Validate emails for partners path
        const emailValidation = validateImportedEmails(data);
        if (!emailValidation.isValid) {
          importExist.value.isSupportFormatError = emailValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        // Validate phone numbers for partners path
        const phoneValidation = validateImportedPhoneNumbers(data);
        if (!phoneValidation.isValid) {
          importExist.value.isSupportFormatError = phoneValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        const normalizedData = normalizeImportedData(data);
        console.log('Excel imported data (normalized):', normalizedData);
        // Validate emails again after normalization
        const normalizedEmailValidation = validateImportedEmails(normalizedData);
        if (!normalizedEmailValidation.isValid) {
          importExist.value.isSupportFormatError = normalizedEmailValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        // Validate phone numbers again after normalization
        const normalizedPhoneValidation = validateImportedPhoneNumbers(normalizedData);
        if (!normalizedPhoneValidation.isValid) {
          importExist.value.isSupportFormatError = normalizedPhoneValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        saveUpdatedImportedData(normalizedData);   // ✅ call here
        updateTableWithData(normalizedData);
      })
      .catch((error) => {
            console.error('Error parsing Excel file:', error);
            showImportError('Error parsing the Excel file. Please try again.');
          });
  } else if (fileExtension === 'json') {
    parseJsonFile(file)
      .then((data) => {
        // Validate emails for partners path
        const emailValidation = validateImportedEmails(data);
        if (!emailValidation.isValid) {
          importExist.value.isSupportFormatError = emailValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        // Validate phone numbers for partners path
        const phoneValidation = validateImportedPhoneNumbers(data);
        if (!phoneValidation.isValid) {
          importExist.value.isSupportFormatError = phoneValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        const normalizedData = normalizeImportedData(data);
        // Validate emails again after normalization
        const normalizedEmailValidation = validateImportedEmails(normalizedData);
        if (!normalizedEmailValidation.isValid) {
          importExist.value.isSupportFormatError = normalizedEmailValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        // Validate phone numbers again after normalization
        const normalizedPhoneValidation = validateImportedPhoneNumbers(normalizedData);
        if (!normalizedPhoneValidation.isValid) {
          importExist.value.isSupportFormatError = normalizedPhoneValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        saveUpdatedImportedData(normalizedData);
        updateTableWithData(normalizedData);
      })
      .catch((error) => {
        console.error('Error parsing JSON file:', error);
        showImportError('Error parsing the JSON file. Please try again.');
      });
  } else if (fileExtension === 'csv') {
    parseCsvFile(file)
      .then((data) => {
        // Validate emails for partners path
        const emailValidation = validateImportedEmails(data);
        if (!emailValidation.isValid) {
          importExist.value.isSupportFormatError = emailValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        // Validate phone numbers for partners path
        const phoneValidation = validateImportedPhoneNumbers(data);
        if (!phoneValidation.isValid) {
          importExist.value.isSupportFormatError = phoneValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        const normalizedData = normalizeImportedData(data);
        // Validate emails again after normalization
        const normalizedEmailValidation = validateImportedEmails(normalizedData);
        if (!normalizedEmailValidation.isValid) {
          importExist.value.isSupportFormatError = normalizedEmailValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        // Validate phone numbers again after normalization
        const normalizedPhoneValidation = validateImportedPhoneNumbers(normalizedData);
        if (!normalizedPhoneValidation.isValid) {
          importExist.value.isSupportFormatError = normalizedPhoneValidation.message;
          importExist.value.fileCheck = true;
          return;
        }
        saveUpdatedImportedData(normalizedData);
        updateTableWithData(normalizedData);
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
           const extractTextValues = (obj) => {
              if (obj === null || obj === undefined) return null;
              if (obj._text !== undefined) return obj._text;
              if (typeof obj === 'object') {
                const result = {};
                for (const key in obj) {
                  const value = extractTextValues(obj[key]);
                  if (value !== null) {
                    result[key] = value;
                  }
                }
                return Object.keys(result).length > 0 ? result : null;
              }
              return null;
            };

            const rowDataArray = items.map((item) => {
              const rowData = {};
              for (const prop in item) {
                if (item[prop] && typeof item[prop] === 'object') {
                  if (item[prop]._text !== undefined) {
                    rowData[prop] = item[prop]._text; // Extract direct '_text' property
                  } else {
                    // Handle nested objects like 'address'
                    const nestedData = extractTextValues(item[prop]);
                    if (nestedData !== null) {
                      rowData[prop] = nestedData;
                    }
                  }
                }
              }
              return rowData;
            });


            console.log('rowDataArray:', rowDataArray);
            // Validate emails for partners path
            const emailValidation = validateImportedEmails(rowDataArray);
            if (!emailValidation.isValid) {
              importExist.value.isSupportFormatError = emailValidation.message;
              importExist.value.fileCheck = true;
              return;
            }
            // Validate phone numbers for partners path
            const phoneValidation = validateImportedPhoneNumbers(rowDataArray);
            if (!phoneValidation.isValid) {
              importExist.value.isSupportFormatError = phoneValidation.message;
              importExist.value.fileCheck = true;
              return;
            }
            // Pass the normalized array to saveUpdatedImportedData 👇
            saveUpdatedImportedData(rowDataArray);
            updateTableWithData(rowDataArray);
          })
          .catch((error) => {
            console.error('Error parsing XML file:', error);
            showImportError('Error parsing the XML file. Please try again.');
          });
  } else {
        showImportError('Unsupported file format. Please upload an Excel, JSON, CSV, or XML file.');
        // alert('Unsupported file format. Please upload an Excel, JSON or XML file.')
        importExist.value.isSupportFormatError = 'Unsupported file format. Please upload an Excel, JSON, CSV, or XML file.'
  }
}

const updateTableWithData = (data) => {
  console.log('Imported data:',data)
};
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
// const closeImportModal = () => {
//   isImportModalOpen.value = false;
// };
watchEffect(() => {
  route.path === RECEIVE_PROCESS_PATH ? store.value = useReceiveProcessStore() : null;
  route.path === SPLIT_PROCESS_PATH ? store.value = useSplitProcessStore() : null;
  route.path === ROUTE_PROCESS_PATH ? store.value = useRouteProcessStore() : null;
  route.path === SEND_PROCESS_PATH ? store.value = useSendProcessStore() : null;
  route.path === SHOW_DOCUMENTS_PATH ? store.value = useShowDocumentsStore() : null;
  route.path === PARTNERS_PATH ? store.value = usePartnersStore() : null;
  route.path === REGISTER_USER_PATH ? store.value = useUsersStore() : null;
  route.path === INCIDENTS_PATH ? store.value = useIncidentsStore() : null;
  columns.value = store.value.getColumns
  dataLoading.value = store.value.getDataLoad
  
  // Skip data update if settings-based sorting is in progress
  if (!settingsSortingInProgress.value) {
    data.value = store.value.getData;
    allItems.value = [...data.value];
    counter.value = data.value.length;
    selectedItems.value = [];
    allItemsSelected.value = false;
    
    // Apply default sorting when data is loaded
    if (data.value && data.value.length > 0 && columns.value && columns.value.length > 0) {
      // Use nextTick to ensure data is fully loaded
      setTimeout(() => {
        applyDefaultSorting();
      }, 100);
    }
  }
});
onMounted(() => {
  route.path === RECEIVE_PROCESS_PATH ? store.value.loadData() : null
  route.path === SEND_PROCESS_PATH ? store.value.loadData() : null
  route.path === SPLIT_PROCESS_PATH ? store.value.loadData() : null
  route.path === ROUTE_PROCESS_PATH ? store.value.loadData() : null
  route.path === REGISTER_USER_PATH ? store.value.loadData() : null
  route.path === PARTNERS_PATH ? store.value.loadData() : null
  route.path === INCIDENTS_PATH ? store.value.loadData() : null
  route.path === SHOW_DOCUMENTS_PATH ? store.value.loadData() : null
  
  // Load itemsPerPage from localStorage
  itemsPerPage.value = loadItemsPerPage();
  
  // Listen for display settings changes
  window.addEventListener('displaySettingsChanged', handleDisplaySettingsChange);
})

onBeforeUnmount(() => {
  // Clean up event listener
  window.removeEventListener('displaySettingsChanged', handleDisplaySettingsChange);
})

// Handle display settings change event
const handleDisplaySettingsChange = async (event) => {
  // eslint-disable-next-line no-debugger
  debugger;
  console.log('=== handleDisplaySettingsChange called ===');
  console.log('event.detail:', event.detail);
  
  if (event.detail) {
    if (event.detail.itemsPerPage) {
      itemsPerPage.value = Number(event.detail.itemsPerPage);
      // Reset to first page when items per page changes
      currentPage.value = 1;
    }
    
    if (event.detail.defaultSorting) {
      const sortingOption = event.detail.defaultSorting;
      console.log('sortingOption:', sortingOption);
      
      // Update current sorting type
      currentSortingType.value = sortingOption;
      
      // Set flag to prevent watchEffect from overriding our sorting
      settingsSortingInProgress.value = true;
      
      // For date-based sorting (latest-update, oldest-first), reload data from API
      if (sortingOption === 'latest-update' || sortingOption === 'oldest-first') {
        console.log('Calling API for:', sortingOption);
        // Call API to reload data - API returns data sorted by latest/oldest
        if (store.value && store.value.loadData) {
          await store.value.loadData();
          console.log('API call completed');
          // After API call, update local data from store
          data.value = store.value.getData;
          console.log('Data after API:', data.value.length, 'records');
          
          // For oldest-first, reverse the data (API returns latest first by default)
          if (sortingOption === 'oldest-first') {
            const reversedData = [...data.value].reverse();
            data.value = reversedData;
            allItems.value = [...reversedData];
            console.log('Data reversed for oldest-first');
          } else {
            // latest-update: use data as-is
            allItems.value = [...data.value];
          }
          
          counter.value = data.value.length;
          
          // Clear sort indicators since we're using API order
          sortColumn.value = null;
          sortOrder.value = sortingOption === 'oldest-first' ? 'asc' : 'desc';
          defaultSortingApplied.value = true;
          console.log('Sorting completed for:', sortingOption, 'first item:', data.value[0]);
        }
        
      } else {
        console.log('Local sorting for:', sortingOption);
        // For name-based sorting (name-asc, name-desc), just sort locally
        defaultSortingApplied.value = false;
        applyDefaultSorting(true, sortingOption);
      }
      
      // Reset to first page when sorting changes
      currentPage.value = 1;
      
      // Clear the flag after sorting is complete
      setTimeout(() => {
        settingsSortingInProgress.value = false;
      }, 200);
    }
  }
}

// Watch for route changes and reload settings
watch(() => route.path, () => {
  itemsPerPage.value = loadItemsPerPage();
  currentPage.value = 1; // Reset to first page on route change
  // Reset default sorting flag so it can be reapplied for new route
  defaultSortingApplied.value = false;
  
  // Apply default sorting when route changes (after data loads)
  setTimeout(() => {
    if (data.value && data.value.length > 0 && columns.value && columns.value.length > 0) {
      applyDefaultSorting();
    }
  }, 200);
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



// Computed start/end indexes
const startIndex = computed(() => {
  if (!filteredItems.value.length || currentPage.value < 1) return 0;
  return (currentPage.value - 1) * itemsPerPage.value + 1;
});

const endIndex = computed(() => {
  if (!filteredItems.value.length || currentPage.value < 1) return 0;
  return Math.min(currentPage.value * itemsPerPage.value, filteredItems.value.length);
});

// Editable indexes
const editableStartIndex = ref(1);
const editableEndIndex = ref(Math.min(itemsPerPage.value, filteredItems.value.length));

// Keep editable indexes in sync immediately
watch([startIndex, endIndex], ([newStart, newEnd]) => {
  editableStartIndex.value = newStart;
  editableEndIndex.value = newEnd;
}, { immediate: true });

// Watch for data changes and apply default sorting
watch(() => data.value, (newData) => {
  if (newData && newData.length > 0 && columns.value && columns.value.length > 0) {
    // Only apply default sorting if it hasn't been applied yet
    if (!defaultSortingApplied.value) {
      setTimeout(() => {
        applyDefaultSorting();
      }, 100);
    }
  }
}, { deep: true });

// Reset page if filtered items change
watch(filteredItems, (items) => {
  if (items.length > 0 && currentPage.value < 1) currentPage.value = 1;

  // Recalculate editable indexes after data changes
  editableStartIndex.value = startIndex.value || 1;
  editableEndIndex.value = endIndex.value || Math.min(itemsPerPage.value, items.length);
}, { immediate: true });

// Handle manual start index input
function onStartIndexInput(event) {
  const newValue = parseInt(event.target.innerText, 10);

  if (
    isNaN(newValue) ||
    newValue < 1 ||
    newValue > editableEndIndex.value // cannot go beyond current end
  ) {
    event.target.innerText = editableStartIndex.value;
    return;
  }

  // Update start index only
  editableStartIndex.value = newValue;

  // Keep end index unchanged, but make sure it's not beyond total items
  if (editableEndIndex.value > filteredItems.value.length) {
    editableEndIndex.value = filteredItems.value.length;
  }
}


// Handle manual end index input
function onEndIndexInput(event) {
  const newValue = parseInt(event.target.innerText, 10);

  if (
    isNaN(newValue) ||
    newValue < editableStartIndex.value ||
    newValue > filteredItems.value.length
  ) {
    event.target.innerText = editableEndIndex.value;
    return;
  }

  editableEndIndex.value = newValue;
}

// Paginated items based on editable indexes
const paginatedItems = computed(() => {
  const start = editableStartIndex.value - 1;
  const end = editableEndIndex.value;
  return filteredItems.value.slice(start, end);
});


const validateNumberInput = (event) => {
  const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];

  // Allow navigation and editing keys
  if (allowedKeys.includes(event.key)) return;

  // Allow only numbers
  if (!/[0-9]/.test(event.key)) {
    event.preventDefault();
    return;
  }

  // Predict what the new value will be after keypress
  const currentValue = event.target.innerText.trim();
  const proposedValue = parseInt(currentValue + event.key);

  // Prevent if StartIndex > EndIndex
  if (proposedValue > editableEndIndex.value) {
    event.preventDefault();
  }
};

const restrictEndIndexInput = (event) => {
  const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];

  // Allow navigation keys
  if (allowedKeys.includes(event.key)) return;

  // Allow only digits
  if (!/[0-9]/.test(event.key)) {
    event.preventDefault();
    return;
  }

  // Check if the new value would exceed filteredItems.length
  const currentValue = event.target.innerText;
  const proposedValue = currentValue + event.key; // what it will become
  if (parseInt(proposedValue) > filteredItems.value.length) {
    event.preventDefault();
  }
};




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

watch([startIndex, endIndex], () => {
  console.log(paginatedItems.value, '2');
  if (paginatedItems.value.length === 0 && currentPage.value !== 0 && filteredItems.value.length !== 0) {
    return currentPage.value--
  } else {
    return 0
  }
})
watch(filteredItems, () => {
  if (paginatedItems.value.length === 0 && currentPage.value !== 0 && filteredItems.value.length !== 0) {
    return currentPage.value = 1
  } else {
    return 0
  }
})
// const changeItemsPerPage = (updatedItemsPerPage) => {
//   currentPage.value = 1;
//   itemsPerPage.value = updatedItemsPerPage
// };

// Toast Modal
const ToastAsyncComp = defineAsyncComponent(() =>
  import('@/components/sidemenu/processes/modals/ToastModal.vue')
)
const fieldErrors = ref({}); // reactive object to hold field-level errors

const saveUpdatedImportedData = async (importedData) => {
   // eslint-disable-next-line no-debugger
debugger;
  const existingItems = [];
  const newItems = [];
  const propertyName = "password";

  for (const item of importedData) {
    let existingItem = false;
    let fileCheck = false;

    switch (route.path) {
      case RECEIVE_PROCESS_PATH:
        if (item.url && item.userName && item.port) {
          if (item.password === '' || item.password === undefined || !(propertyName in item)) {
            importExist.value.isPasswordFieldEnable = 'Please add "password" field in the file';
            continue; // skip this record only
          }
        }
        existingItem = data.value.some(existing =>
          existing.url === item.url &&
          existing.port === item.port &&
          existing.userName === item.userName &&
          existing.protocolType === item.protocolType
        );
        fileCheck = !!(item.url && item.userName && item.port && item.protocolType && item.password);
        break;

      case SPLIT_PROCESS_PATH:
        existingItem = data.value.some(existing =>
          existing.sender === item.sender &&
          existing.receiver === item.receiver &&
          existing.messageType === item.messageType &&
          existing.transactionType === item.transactionType &&
          existing.splitRequired === item.splitRequired
        );
        fileCheck = !!(item.splitRequired && item.sender && item.receiver && item.messageType && item.transactionType);
        break;

      case ROUTE_PROCESS_PATH:
        existingItem = data.value.some(existing =>
          existing.sender === item.sender &&
          existing.receiver === item.receiver &&
          existing.messageType === item.messageType &&
          existing.transactionType === item.transactionType.toString() &&
          existing.mapName === item.mapName
        );
        fileCheck = !!(item.mapName && item.sender && item.receiver && item.messageType && item.transactionType);
        break;

      case SEND_PROCESS_PATH:
        existingItem = data.value.some(existing =>
          existing.sender === item.sender &&
          existing.receiver === item.receiver &&
          existing.messageType === item.messageType &&
          existing.transactionType === item.transactionType.toString() &&
          existing.protocolChannel === item.protocolChannel &&
          existing.EightyBitRequired === item.EightyBitRequired &&
          existing.batchOutputFlag === item.batchOutputFlag
        );
        fileCheck = !!(
          item.sender &&
          item.receiver &&
          item.messageType &&
          item.transactionType &&
          item.protocolChannel &&
          item.EightyBitRequired &&
          item.batchOutputFlag
        );
        break;

      case PARTNERS_PATH:
        existingItem = data.value.find(existing =>
          existing.partner_GSId === item.partner_GSId
        );
        fileCheck = !!(
          item.PartnerName &&
          item.partner_GSId &&
          item.address &&
          item.phoneNumber &&
          item.email
        );
        break;
    }

    if (!fileCheck) {
      importExist.value.fileCheck = true;
      continue;
    }

    if (existingItem){ 
      item.originalEmail = existingItem.email;
      item.originalPartnerGSId = existingItem.partner_GSId;
      existingItems.push(item);
    }

    else newItems.push(item);
  }

  // ✅ Step 2: Ask before overwriting existing records
  let overwriteConfirmed = true;
  if (existingItems.length > 0) {
    overwriteConfirmed = confirm(
      `There are ${existingItems.length} existing records. Do you want to overwrite them?`
    );
  }

  // ✅ Step 3: Process data based on user choice
  const updateSuccessMessages = [];
  const updateErrorMessages = [];
  
  if (overwriteConfirmed) {
    for (const item of existingItems) {
      const result = await store.value.updatedData(item);
      if (result && result.success) {
        updateSuccessMessages.push(result.message || 'Updated successfully');
      } else if (result && !result.success) {
        // Remove "False:" prefix if present
        let errorMessage = result.message || 'Error updating item!';
        if (errorMessage.toLowerCase().startsWith('false:')) {
          errorMessage = errorMessage.replace(/^false:\s*/i, '').trim();
        }
        updateErrorMessages.push(errorMessage);
      } else {
        updateErrorMessages.push('Error updating item!');
      }
    }
  } else {
    console.log('Skipped overwriting existing records');
  }
  
  // Helper to group identical error messages and count occurrences
  const groupErrorMessages = (messages) => {
    const map = new Map();
    messages.forEach((msg) => {
      const key = msg || 'Unknown error';
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries()).map(([message, count]) => ({
      message,
      count,
    }));
  };
  
  // Display all update success messages
  if (updateSuccessMessages.length > 0) {
    const successText = updateSuccessMessages.length === 1 
      ? updateSuccessMessages[0] 
      : `${updateSuccessMessages.length} items updated successfully`;
    toast.success(successText, { autoClose: 3000 });
  }
  
  // Display grouped update error messages sequentially
  if (updateErrorMessages.length > 0) {
    const groupedUpdateErrors = groupErrorMessages(updateErrorMessages);
    groupedUpdateErrors.forEach(({ message, count }, index) => {
      const text =
        count === 1
          ? message
          : `${count} records failed: ${message}`;
      setTimeout(() => {
        toast.error(text, { autoClose: 3000 });
      }, index * 600); // 600ms delay between each toast group
    });
  }

  // ✅ Always add new records
  const successMessages = [];
  const errorMessages = [];
  
  for (const item of newItems) {
    const result = await store.value.importaddNewData(item);
    if (result && result.success) {
      successMessages.push(result.message || 'Imported successfully');
    } else if (result && !result.success) {
      errorMessages.push(result.message || 'Error importing item!');
    } else {
      errorMessages.push('Failed to import item');
    }
  }
  
  // Display all success messages
  if (successMessages.length > 0) {
    const successText = successMessages.length === 1 
      ? successMessages[0] 
      : `${successMessages.length} items imported successfully`;
    toast.success(successText, { autoClose: 3000 });
  }
  
  // Display grouped error messages sequentially with delay so each group is visible
  if (errorMessages.length > 0) {
    const groupedImportErrors = groupErrorMessages(errorMessages);
    groupedImportErrors.forEach(({ message, count }, index) => {
      const text =
        count === 1
          ? message
          : `${count} records failed: ${message}`;
      setTimeout(() => {
        toast.error(text, { 
          autoClose: 5000,
          position: 'top-right'
        });
      }, index * 600); // 600ms delay between each toast group to ensure all are visible
    });
  }
  // Only close modal if there are no file format errors and we have items to process
  // If all items failed fileCheck, keep modal open to show error message
  const hasProcessedItems = existingItems.length > 0 || newItems.length > 0;
  
  if (importExist.value.fileCheck && !hasProcessedItems) {
    // All items failed fileCheck - set error message based on route path and keep modal open
    let errorMessage = '';
    if (route.path === RECEIVE_PROCESS_PATH) {
      errorMessage = 'Please upload the file in Connections format';
    } else if (route.path === SPLIT_PROCESS_PATH) {
      errorMessage = 'Please upload the file in Data Handling format';
    } else if (route.path === SEND_PROCESS_PATH) {
      errorMessage = 'Please upload the file in EndPoints format';
    } else if (route.path === ROUTE_PROCESS_PATH) {
      errorMessage = 'Please upload the file in Transformations format';
    } else if (route.path === PARTNERS_PATH) {
      errorMessage = 'Please upload the file in Trading Partners format';
    }
    importExist.value.isSupportFormatError = errorMessage;
    return; // Don't close modal, keep it open to show error
  }
  
  // If we have processed items and no errors, close modal
  if (hasProcessedItems && !importExist.value.fileCheck && !importExist.value.isSupportFormatError) {
    store.value.loadData();
    closeImportModal();
  }
};
const saveNewData = async (newData) => {
  // Prevent multiple clicks
  if (isSaving.value) return;
  
  isSaving.value = true;
  const newItem = { id: generateUniqueId(), ...newData };
  fieldErrors.value = {};

  try {
    // Define duplicate check properties per route
    const duplicateCheckProps =
      route.path === RECEIVE_PROCESS_PATH
        ? ['url', 'port', 'userName', 'protocolType', 'organizationId']
        : route.path === SEND_PROCESS_PATH
        ? ['sender', 'receiver', 'messageType', 'transactionType', 'organizationId']
        : route.path === SPLIT_PROCESS_PATH
        ? ['sender', 'receiver', 'messageType', 'transactionType', 'organizationId']
        : route.path === ROUTE_PROCESS_PATH
        ? ['sender', 'receiver', 'messageType', 'transactionType', 'mapName', 'organizationId']
        : route.path === REGISTER_USER_PATH
        ? ['email']
        : [];

    // Check for duplicates (only for routes with duplicateCheckProps)
    let isDuplicate = false;
    if (duplicateCheckProps.length > 0) {
      isDuplicate = data.value.some((existing) => {
        const matches = duplicateCheckProps.every((prop) => {
          const existingVal = existing[prop];
          const newVal = newItem[prop];
          if (existingVal == null || newVal == null) return false;
          return String(existingVal).toLowerCase() === String(newVal).toLowerCase();
        });
        return matches && existing.id !== newItem.id;
      });
    }

    if (isDuplicate) {
      if (route.path === SEND_PROCESS_PATH || route.path === SPLIT_PROCESS_PATH || route.path === ROUTE_PROCESS_PATH) {
        toast.error("The data entered in the fields of Sender, Receiver, Message Type, and Transaction Type already exists in our records", {
          position: 'top-right',
          autoClose: 1500,
        });
      } else {
        duplicateCheckProps.forEach((prop) => {
          const match = data.value.find(
            (existing) =>
              String(existing[prop]).toLowerCase() === String(newItem[prop]).toLowerCase() &&
              existing.id !== newItem.id
          );
          if (match) {
            fieldErrors.value[prop] = `Duplicate ${prop} found`;
          }
        });
      }
      return;
    }

    // Add new data
    if (route.path === SEND_PROCESS_PATH || route.path === SPLIT_PROCESS_PATH || route.path === ROUTE_PROCESS_PATH) {
      store.value.addNewData(newItem).then((res) => {
        if (res.name !== "AxiosError") {
          toast.success("Added successfully", { position: 'top-right', autoClose: 1500 });
        }
        closeModalAdd();
      });
    } else {
      const res = await store.value.addNewData(newItem);

      if (res.success) {
        toast.success(res.message, { position: 'top-right', autoClose: 1500 });
        store.value.loadData();
        closeModalAdd();
      } else {
        const cleanMsg = res?.message || 'Something went wrong.';

        // Handle Partners error messages
        if (route.path === PARTNERS_PATH) {
          const errorLines = cleanMsg.split('\n').filter(line => line.trim());
          for (const line of errorLines) {
            const trimmedLine = line.replace(/^False:\s*/i, '').trim();
            if (trimmedLine.toLowerCase().includes('email')) {
              fieldErrors.value.email = trimmedLine;
            }
            if (trimmedLine.toLowerCase().includes('gs id') || trimmedLine.toLowerCase().includes('partner gs')) {
              fieldErrors.value.partner_GSId = trimmedLine;
            }
          }
          if (!fieldErrors.value.email && !fieldErrors.value.partner_GSId) {
            toast.error(cleanMsg, { position: 'top-right', autoClose: 3000 });
          }
        } else if (route.path === REGISTER_USER_PATH && cleanMsg.includes('Email')) {
          fieldErrors.value.email = cleanMsg;
        } else {
          toast.error(cleanMsg, { position: 'top-right', autoClose: 3000 });
        }
      }
    }
  } catch (error) {
    console.error('Error adding new item:', error);
    toast.error('Error adding new item!', { position: 'top-right', autoClose: 1500 });
  } finally {
    isSaving.value = false;
  }
};
const importExistType = ()=>{
  importExist.value.isExist = false
  importExist.value.isoverWrite = false
  importExist.value.ovrWrite = false
  importExist.value.fileCheck = false
  importExist.value.isSupportFormatError = ''
  importExist.value.isPasswordFieldEnable = ''
}
provide('isImportExist', { importExist, importExistType })

const updateData = async (updatedItem) => {
  // Prevent multiple clicks
  if (isSaving.value) return;
  
  isSaving.value = true;
  // eslint-disable-next-line no-debugger
debugger;
  fieldErrors.value = {};

  const newItem = { ...updatedItem }; // keep same id during update

  const duplicateCheckProps =
    route.path === RECEIVE_PROCESS_PATH
      ? ['url', 'port', 'userName', 'protocolType', 'organizationId']
      : route.path === SEND_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'protocolChannel', 'EightyBitRequired', 'batchOutputFlag', 'organizationId']
      : route.path === SPLIT_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'splitRequired', 'organizationId']
      : route.path === ROUTE_PROCESS_PATH
      ? ['sender', 'receiver', 'messageType', 'transactionType', 'mapName', 'organizationId']
      // : route.path === PARTNERS_PATH
      // ? ['partner_GSId', 'email']
      : route.path === REGISTER_USER_PATH
      ? ['email']
      // : route.path === INCIDENTS_PATH
      // ? ['subject']
      : [];

  let isDuplicate = false;

  if (duplicateCheckProps.length > 0) {
    isDuplicate = data.value.some((existing) => {
      const matches =
        route.path === PARTNERS_PATH
          ? // 👇 for partners, duplicate if *any* field matches
            duplicateCheckProps.some((prop) => {
              const existingVal = existing[prop];
              const newVal = newItem[prop];
              if (existingVal == null || newVal == null) return false;
              return String(existingVal).toLowerCase() === String(newVal).toLowerCase();
            })
          : // 👇 for others, duplicate if *all* fields match
            duplicateCheckProps.every((prop) => {
              const existingVal = existing[prop];
              const newVal = newItem[prop];
              if (existingVal == null || newVal == null) return false;
              return String(existingVal).toLowerCase() === String(newVal).toLowerCase();
            });

      return matches && existing.id !== newItem.id;
    });

    console.log('isDuplicate', isDuplicate);
  }
    if (isDuplicate) {
        if(route.path === SEND_PROCESS_PATH || route.path === SPLIT_PROCESS_PATH || route.path === ROUTE_PROCESS_PATH){
            toast.error("The data entered in the fields of Sender, Receiver, Message Type, and Transaction Type already exists in our records", {
      position: 'top-right',
      autoClose: 1500,
    });
         }
         else{
 duplicateCheckProps.forEach((prop) => {
        const match = data.value.find(
          (existing) =>
            String(existing[prop]).toLowerCase() === String(newItem[prop]).toLowerCase() &&
            existing.id !== newItem.id
        );
        if (match) {
          // Specific error messages for Partners
          if (route.path === PARTNERS_PATH) {
            if (prop === 'email') {
              fieldErrors.value[prop] = 'Partner Email already exists in our records. Please use different email.';
            } else if (prop === 'partner_GSId') {
              fieldErrors.value[prop] = 'Partner GS Id already exists in our Records. Please use different Partner GS Id.';
            }
          } else {
            fieldErrors.value[prop] = `Duplicate ${prop} already exists`;
          }
        }
      });
      isSaving.value = false;
      return;
         }
    }
  
else{
  // Handle Partners path with proper response handling
  if (route.path === PARTNERS_PATH) {
    const res = await store.value.updatedData(updatedItem);
    
    if (res.success) {
      toast.success(res.message || "Updated successfully", {
        position: 'top-right',
        autoClose: 1500,
      });
      store.value.loadData();
      closeModal();
      emit('resetSearchFilters');
    } else {
      const cleanMsg = res?.message || 'Something went wrong.';
      
      // Handle Partners error messages - set field errors
      const errorLines = cleanMsg.split('\n').filter(line => line.trim());
      for (const line of errorLines) {
        const trimmedLine = line.replace(/^False:\s*/i, '').trim();
        if (trimmedLine.toLowerCase().includes('email')) {
          fieldErrors.value.email = trimmedLine;
        }
        if (trimmedLine.toLowerCase().includes('gs id') || trimmedLine.toLowerCase().includes('partner gs')) {
          fieldErrors.value.partner_GSId = trimmedLine;
        }
      }
      // If no specific field errors found, show general toast error
      if (!fieldErrors.value.email && !fieldErrors.value.partner_GSId) {
        toast.error(cleanMsg, { position: 'top-right', autoClose: 3000 });
      }
    }
  } else {
    // For other routes, use the existing logic
    store.value
      .updatedData(updatedItem)
      .then(() => {
        toast.success("Updated successfully", {
          position: 'top-right',
          autoClose: 1500,
        });
        closeModal();
        emit('resetSearchFilters'); //this if for reverting the searchtext from searchform when loaddata fun hits.
      })
      .catch((error) => {
        console.error('Error Updating item:', error);
        toast.warning("Error Updating item!", {
          autoClose: 1500,
        });
      });
  }
}
  // ✅ Proceed if no duplicates
  isSaving.value = false;
};



// delete data
const confirmMode = ref(false);
let itemsToDelete = ref([]);

const deleteSelected = async () => {
  itemsToDelete.value = [...selectedItems.value];
  if (selectedItems.value.length === 0) {
    toastTitle.value = "No Records Selected";
    toastSubTitle.value = "Please Select atleast one record.";
    confirmMode.value = false; // just info
    toastOpen.value = true;
  } else {
    // Check if this is a receive process (connections) - need to check for linked endpoints
    if (route.path === RECEIVE_PROCESS_PATH) {
      try {
        // Call the endpoints API to check for linked connections
        const headers = { 'Content-Type': 'text/plain' };
        const userInfo = JSON.parse(localStorage.getItem('user_info'));
        const reqObj = {
          Sender: "",
          Receiver: "",
          MessageType: "",
          TransactionType: "",
          SendChannelName: "",
          "80BitRequired": "",
          BatchOutputFilesRequired: "",
          "preSend process": "",
          "postSend process": "",
          "outputFileNamePattern": "",
          connection_Name: "",
          organizationId: "",
          organizationName: "",
        };
        if (userInfo.roleType !== "SuperAdmin") {
          reqObj.organizationId = userInfo.organizationId;
          reqObj.organizationName = userInfo.organizationName;
        }

        const res = await axios.post(`${process.env.VUE_APP_SEND_RULE_SEARCH_URL}`, JSON.stringify(reqObj), { headers });
        const endpointData = Array.isArray(res.data) ? res.data : [];
        
        // Get connection names from items to delete
        const connectionNamesToDelete = itemsToDelete.value
          .map(item => item.connection_Name)
          .filter(name => name && name.trim() !== '');
        
        // Check if any connection name matches any endpoint's connection_Name
        const linkedConnections = [];
        connectionNamesToDelete.forEach(connName => {
          const isLinked = endpointData.some(endpoint => 
            endpoint.connection_Name && endpoint.connection_Name.trim() === connName.trim()
          );
          if (isLinked) {
            linkedConnections.push(connName);
          }
        });
        
        // If linked connections found, show special popup
        if (linkedConnections.length > 0) {
          const connectionList = linkedConnections.join(', ');
          toastTitle.value = "Connection Linked to Endpoints";
          toastSubTitle.value = `This connection (${connectionList}) is linked with endpoints module. Do you want to delete?`;
          confirmMode.value = true; // show Yes/No
          toastOpen.value = true;
          return;
        }
      } catch (error) {
        console.error('Error checking linked endpoints:', error);
        // If error occurs, fall through to show regular confirmation
      }
    }
    
    // Default delete confirmation (no linked endpoints or not receive process)
    toastTitle.value = "Confirm Delete";
    toastSubTitle.value = "Are you sure you want to delete these files? This action cannot be undone.";
    confirmMode.value = true; // show Yes/No
    toastOpen.value = true;
  }
};

const handleConfirmYes = () => {
  // 1. Close confirmation popup
  toastOpen.value = false;

  // Capture how many items we are deleting
  const deleteCount = Array.isArray(itemsToDelete.value)
    ? itemsToDelete.value.length
    : 1;

  // 2. Call delete API
  store.value.deleteData(itemsToDelete.value)
    .then(() => {
      selectedItems.value = [];
      store.value.loadData();

      // 3. Show success toaster with count
      const message =
        deleteCount === 1
          ? "1 record deleted successfully"
          : `${deleteCount} records deleted successfully`;

      toast.error(message, {
        position: "top-right",
        autoClose: 1500
      });
    })
    .catch((error) => {
      console.error("Error deleting item:", error);
      toast.error("Error deleting item!", { autoClose: 1500 });
    });
};


const generateUniqueId = () => {
  counter.value++; // Increment the counter
  return `${counter.value}`; // Return the generated ID
};

// open modal - Edit Modal

// open document modal
const openDocumentModal = (item,event) => {
   event.stopPropagation()  
  if (hasWriteAccess.value) {
    selectedRow.value = { ...item };
    showDocumentModal.value = true;
    // const user_roleType = ref(JSON.parse(sessionStorage.getItem('user_info')))
    // user_roleType.value.roleType !== 'supportRole' ? showDocumentModal.value = true : showDocumentModal.value = false;
  }
  else {
    return
  }
};

const openIncidentDetailsModal = (item) => {
  selectedIncident.value = { ...item };
  showIncidentDetailsModal.value = true;
};

const closeIncidentDetailsModal = () => {
  showIncidentDetailsModal.value = false;
  selectedIncident.value = {};
};

const handleIncidentUpdate = (updatedData) => {
  // Update the item in the data array
  const index = data.value.findIndex(item => item.id === updatedData.id);
  if (index !== -1) {
    data.value[index] = { ...data.value[index], ...updatedData };
  }
  // Also update selectedIncident if modal is still open
  if (showIncidentDetailsModal.value) {
    selectedIncident.value = { ...selectedIncident.value, ...updatedData };
  }
};

const closeModal = () => {
  selectedRow.value = null;
  // Clear fieldErrors when closing edit modal to prevent errors from persisting
  if (route.path !== SHOW_DOCUMENTS_PATH) {
    fieldErrors.value = {};
  }
  route.path === SHOW_DOCUMENTS_PATH ? showDocumentModal.value = false : showEditModal.value = false
};

const closeModalAdd = () => {

  showAddProcess.value = false;
   fieldErrors.value = {};  
  store.value.loadData();
  emit('resetSearchFilters');   // 👈 clear filters after add
};
const refreshData = () => {
  store.value.loadData();
  // emit('resetSearchFilters');   // 👈 tell parent to clear AdvancedSearch
};
const screensAccess = ref(JSON.parse(localStorage.getItem('user_info')));

const currentScreen = computed(() => {
  if (route.path === PARTNERS_PATH) return 'partners';
  if (route.path === INCIDENTS_PATH) return 'incidents';
  if (route.path === RECEIVE_PROCESS_PATH) return 'source';
  if (route.path === ROUTE_PROCESS_PATH) return 'translate';
  if (route.path === SPLIT_PROCESS_PATH) return 'manipulate';
  if (route.path === SEND_PROCESS_PATH) return 'destination';
  if (route.path === SHOW_DOCUMENTS_PATH) return 'showDocuments';
  // if(path=== TRANSACTION_REPORT_PATH ) return 'transactionReport';
  // if(path=== CUSTOMER_REPORT_PATH ) return 'customerReport';
  if (route.path === REGISTER_USER_PATH) return 'users';
  // if(path=== ROLES_PATH ) return 'roles';
  if (route.path === INCIDENTS_PATH) return 'incidents';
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
    return Object.values(access).includes('ReProcess');
  } else {
    return access.includes('ReProcess');
  }
});
const showDropdown = computed(() =>
  hasImportAccess.value || hasExportAccess.value || hasDeleteAccess.value || hasReprocessAccess.value
);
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
// const exportDocTitle = computed(() => {
//   const path = route?.path;
//   console.log("route.path:", path, "route.name:", route?.name); // 👈 debug log

//   let title = route?.name || '';

//   if (path === '/partnerProcessHub/connections') title = 'Receive Rule';
//   if (path === '/partnerProcessHub/dataHandling')   title = 'Split Rule';
//   if (path === '/partnerProcessHub/endpoints')    title = 'Send Rule';
//   if (path === '/partnerProcessHub/transformations')   title = 'Route Rule';
//   if (path === '/partnerProcessHub/documents')  title = 'Document Search';
//   if (path === '/partnerProcessHub/tradingPartners')  title = 'Partners';

//   console.log("exportDocTitle computed ->", title); // 👈 debug log
//   return title || 'ExportedData';  // fallback
// });
const formatAddress = (addressObj) => {
  const { Street, Landmark, Country, State, City, Postal } = addressObj || {};
  return [Street, Landmark, Country, State, City, Postal]
    .filter(Boolean)
    .join(', ');
};

// Format role type with spaces between words (e.g., "SuperAdmin" -> "Super Admin")
const formatRoleType = (roleType) => {
  if (!roleType) return '';
  return roleType.replace(/([a-z])([A-Z])/g, '$1 $2');
};
const isAnyModalOpen = computed(() =>
  showAddProcess.value || showEditModal.value || showAddOptions.value || showDocumentModal.value || isImportModalOpen.value
);
const downloadAttachment = (item) => {
  if (!item.content) return;
  window.open(item.content, '_self');
};

// Assignee dropdown methods
const openAssigneeDropdown = async (item, event) => {
  // Close if clicking the same row
  if (assigneeDropdown.value.open && assigneeDropdown.value.rowId === item.id) {
    assigneeDropdown.value.open = false;
    return;
  }

  // Calculate dropdown position relative to viewport
  const cellElement = event.target.closest('.table-cell');
  const rect = cellElement.getBoundingClientRect();
  assigneeDropdown.value = {
    open: true,
    rowId: item.id,
    x: rect.left, // Absolute position from left of viewport
    y: rect.bottom + 5 // Below the cell
  };

  // Fetch assignees if not already loaded
  if (assigneesList.value.length === 0) {
    await fetchAssignees();
  }
};

const fetchAssignees = async () => {
  assigneesLoading.value = true;
  try {
    const headers = { 'Content-Type': 'text/plain' };
    const res = await axios.post(
      `${process.env.VUE_APP_UPDATE_INCIDENTS}`,
      JSON.stringify({}),
      { headers }
    );
    console.log('fetch assignees res', res);
    
    // Handle different response formats
    if (res.data && Array.isArray(res.data)) {
      assigneesList.value = res.data;
    } else if (res.data && res.data.users && Array.isArray(res.data.users)) {
      assigneesList.value = res.data.users;
    } else if (res.data && res.data.assignees && Array.isArray(res.data.assignees)) {
      assigneesList.value = res.data.assignees;
    } else {
      assigneesList.value = [];
    }
  } catch (error) {
    console.log('fetch assignees error', error);
    assigneesList.value = [];
    toast.error('Failed to load assignees', { autoClose: 3000 });
  } finally {
    assigneesLoading.value = false;
  }
};

const selectAssignee = async (item, assignee) => {
  // Close dropdown
  assigneeDropdown.value.open = false;
  
  // Update via API using store method
  if (route.path === INCIDENTS_PATH && incidentStore) {
    try {
      const updateItem = {
        ...item,
        incidentNumber: item.incidentNumber,
        // For assignee update, pass the accountId and displayName
        assigneeAccountId: assignee === null ? '' : (assignee.accountId || ''),
        assignee: assignee === null ? null : (assignee.displayName || assignee.emailAddress || assignee)
      };
      
      await incidentStore.updatedData(updateItem);
      toast.success('Assignee updated successfully', { autoClose: 3000 });
    } catch (error) {
      console.log('update assignee error', error);
      toast.error('Failed to update assignee', { autoClose: 3000 });
    }
  }
};

const getAssigneeInitials = (name) => {
  if (!name || typeof name !== 'string') return '';
  
  // Remove extra spaces and split
  const parts = name.trim().split(/\s+/).filter(part => part.length > 0);
  
  if (parts.length === 0) return '';
  
  if (parts.length >= 2) {
    // Get first letter of first name and first letter of last name
    const firstInitial = parts[0].charAt(0).toUpperCase();
    const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
    return firstInitial + lastInitial;
  }
  
  // Single name - use first two characters if available, otherwise just first
  if (name.length >= 2) {
    return name.substring(0, 2).toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

const getAssigneeColor = (name) => {
  if (!name) return '#f0f0f0';
  const hash = name.split('').reduce((hash, char) => hash + char.charCodeAt(0), 0);
  const hue = hash % 360;
  const saturation = 60;
  const lightness = 85;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

// Close assignee dropdown when clicking outside
const handleAssigneeClickOutside = (event) => {
  if (assigneeDropdown.value.open && 
      !event.target.closest('.assignee-icon-wrapper') && 
      !event.target.closest('.assignee-dropdown')) {
    assigneeDropdown.value.open = false;
  }
};

// Remove click outside handler on unmount
onBeforeUnmount(() => {
  document.removeEventListener('click', handleAssigneeClickOutside);
});
</script>
<style scoped>
@import "@/assets/styles/variables.css";
.clickable-cell {
  cursor: pointer;
  color: #1d4ed8; /* blue text to indicate it's clickable */
  text-decoration: underline;
}

/* Assignee column styles */
.assignee-cell {
  position: relative;
}

.assignee-icon-wrapper {
  display: flex;
  align-items: center;
  /* justify-content: center; */
  cursor: pointer;
  width: 100%;
  height: 100%;
}

.assignee-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f0f0;
  border: 1px solid #e0e0e0;
  overflow: hidden;
}

/* .assignee-avatar.has-assignee {
  border: 2px solid #3b82f6;
} */

.assignee-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assignee-default-icon {
  width: 20px;
  height: 20px;
  opacity: 0.6;
}

.assignee-initials {
  font-size: 12px;
  font-weight: 600;
  color: #3C678C;
}

/* Assignee dropdown styles */
.assignee-dropdown {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  min-width: 250px;
  max-width: 300px;
  max-height: 315px;
  overflow-y: auto;
  margin-top: 4px;
}

.assignee-dropdown-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
  transition: background-color 0.2s;
  gap: 10px;
}

.assignee-dropdown-item:last-child {
  border-bottom: none;
}

.assignee-dropdown-item:hover {
  background-color: #f9fafb;
}

.assignee-dropdown-item.selected {
  background-color: #eff6ff;
  border-left: 3px solid #3b82f6;
}

.assignee-option-icon {
  width: 20px;
  height: 20px;
  opacity: 0.6;
}

.assignee-option-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: white;
  font-weight: 600;
  font-size: 12px;
  overflow: hidden;
}

.assignee-option-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assignee-option-initials {
  color: #3C678C;
  font-weight: 600;
}

.assignee-option-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.assignee-option-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.assignee-option-email {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.assignee-dropdown-loading {
  padding: 12px;
  text-align: center;
  color: #6b7280;
  font-size: 14px;
}
/* Style for chip-cell inside odd rows */
.table-container .table-row:nth-child(odd) .chip-cell {
  background-color: #F4F4F4 !important;
}

/* Style for chip-cell inside eve rows */
.table-container .table-row:nth-child(even) .chip-cell {
  background-color: #FFFFFF !important;
}
.table-row {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}
.table-container,
.table-container * {
  user-select: none; /* standard */
  -webkit-user-select: none; /* Safari/Chrome */
  -moz-user-select: none; /* Firefox */
  -ms-user-select: none; /* IE/Edge */
}

/* General style for chip-cell */
.chip-cell {
  text-align: center !important;
  border-radius: 50px !important;
  width: max-content;
  padding: 2px 10px;
  font-weight: 500;
   color: #3A506B !important;
}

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
.disabled>.page-link {
  color: var(--disabled-color)
}

.page-link {
  color: var(--dark-color);
  font-family: 'SegoeUI-Regular';
  border: none !important;
}

.page-link:focus {
  background-color: none;
  box-shadow: none;
}

.active>.page-link {
  background-color: transparent;
  /* border: 1px solid var(--dark-color); */
  color: var(--dark-color);
  font-family: "SegoeUI-Bold";
  font-size: 14px;
}

.page-item.disabled {
  cursor: not-allowed;
}

.page-item.posi-relative {
  position: relative;
  left: 8px;
  top: -1px;
}

/* .over-content{
  width:100px;
  height:40px;
  display: inline-block;
} */
/* Card Container */
.card-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Individual Card */
.card {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
}

/* Active Card */

.table-container {
  display: flex;
  flex-direction: column;
  overflow-x: auto;
  max-width: 100%;
  min-height: 125px;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
  align-items: center;
}

.table-header {
  background-color: #ECF2F9 !important;
  color: #263238;
  font-weight: 500;
  font-size: 14px;
}

.table-cell {
  padding: 3px;
  font-size: 12px;
  flex: 1;
  /* Equal width columns */
  text-align: left;
  min-width: 100px;
  /* optional for responsiveness */
}

.table-active {
  background-color: #dfefff !important;
}

.table-container .table-row:nth-child(even):not(.table-header) {
  background-color: #f6f6f6;
  /* light gray for even rows */
}

.dropdown-item {
  padding: 6px 16px;
  font-size: 14px;
  color: #3A506B;
  cursor: pointer;
}

.dropdown-item:hover {
  background-color: #dfefff ;
}

.dropdown-item.text-danger {
  color: #dc3545;
}
.dropdown-item.text-danger:hover {
  background-color: #FFE8E8;
}


.dropdown-submenu {
  position: relative;
}

.dropdown-submenu>.dropdown-menu {
  top: 0;
  left: 100%;
  margin-left: 0.1rem;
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
  z-index: 1030 !important;
  background: #FFFFFF;
}

.add-icon {
  width: 30px;
  height: 30px;
}

/* Make the entire table area scroll horizontally */
.table-container {
  overflow-x: auto;
  width: 100%;
}
.table-container-notcheck {
  height: calc(100vh - 308px);
  overflow-x: auto;
  width: 100%;
}
.table-container-check{
   height: calc(100vh - 353px) !important;
}
/* Scroll container that wraps header and body together */
.table-container>.tablebody-scroll,
.table-container>.table-header {
  min-width: max-content;
  /* Important: forces horizontal scroll */
}

/* Make header stick to top (optional) */
.table-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: #f0f0f0;
}
/* .table-header,
.tablebody-scroll {
  padding-right: 16px;
} */
/* Make body scroll vertically only */
.tablebody-scroll {
  /* height: auto; */
   min-height: 50px;
  max-height: calc(87vh - 265px);
  overflow-y: auto;
  overflow-x: hidden;
  /* Prevent horizontal scroll here */
}
.tablebody-scroll.with-message {
 height: calc(87vh - 312px);  /* reduce height when message is visible */
}
/* Rows and columns */
.table-row {
  display: flex;
  width: 100%;
}
.table-header-cell{
  border-right: 2px solid #DDDDDD;
  padding: 8px 3px 8px 9px !important;
  /* padding-inline-start: 8px !important; */
  font-weight: 600 !important;
  text-transform: uppercase;
  /* padding: 15px 3px 15px 9px !important; */
}
.table-header-cell:last-child {
  border-right: none;
  padding-inline-start: 8px !important;
  font-weight: 600 !important;
  text-transform: uppercase;
}
.table-cell {
  font-weight: normal;
  padding: 3px 3px 3px 8px;
  font-size: 12px;
  text-align: left;
  min-width: 130px;
  flex: 0 0 212px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table-row:nth-child(odd):not(.table-header) {
  background-color: #FFFFFF;
}
.offcanvas.show {
  transform: translateX(0);
}
.offcanvas {
  width: 400px; /* adjust width of popup */
  background: #fff;
  position: fixed;
  top: 50px;
  right: 0;
  /* height: 85%; */
  height: calc(100vh - 89px) !important;
  z-index: 1050;
  transition: transform 0.3s ease-in-out;
  /* box-shadow: -2px 0 8px rgba(0,0,0,0.15); */
}
.overlay {
  position: fixed;
  top: 50px;
  left: 0;
  width: 100%;
  /* height: 85%; */
  height: calc(100vh - 89px);
  background: rgba(55, 71, 79, 0.3); /* transparent white overlay */
  backdrop-filter: blur(1px); 
  z-index: 1050;
}
    .offcanvas-body{
      margin: 0px 0px 0px 15px;
      border-left: 1px solid #CBD5E1;
    }
    .offcanvas-header{
      border-bottom: 1px solid #CBD5E1;
    }
.card-height{
      height: calc(100vh - 262px);
}
.card-height-check{
      height: calc(100vh - 305px);
}
/* Base style — leave native checkbox default */
.styled-checkbox:checked {
  appearance: none;
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border: 2px solid #445b7c;
  border-radius: 4px;
  position: relative;
  background-color: #fff;
  cursor: pointer;
  box-sizing: border-box;
}

/* Inner box (to create double border effect) */
.styled-checkbox:checked::before {
  content: "";
  position: absolute;
  top: 3px;
  left: 2px;
  width: 16px;
  height: 16px;
  border: 2px solid #445b7c;
  border-radius: 2px;
  background-color: #fff;
  box-sizing: border-box;
}

/* Checkmark inside inner box */
.styled-checkbox:checked::after {
  content: "";
  position: absolute;
  top: 5px;
  left: 8px;
  width: 5px;
  height: 10px;
  border: solid #445b7c;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.custom-column-popup{
  top: 262px;
  overflow-y: auto;
  height: calc(100vh - 320px);
}
.customColumnDropdownItems{
  display: flex;
  justify-content: space-between;
}
.selected-row {
  background-color: #F4F4F4;
  border-radius: 4px; /* optional for smoother look */
}
.dropdown-header{
  font-weight: 600;
  font-size: 16px;
  color: #3A506B;
  background-color: #FBFBFB;
  padding: 5px 16px;
}

small:focus-within {
  border-bottom: 2px solid black;
  color: black;
  padding-bottom: 2px;
  font-weight: 600;
}
.table-header-cell {
  position: relative;
  user-select: none;
}

.resize-handle {
  position: absolute;
  right: 0;        /* no negative offset needed now */
  top: 0;
  width: 8px;      /* bigger = easier to grab */
  height: 100%;
  cursor: col-resize;
  z-index: 20;
}

.resize-handle:hover {
  background: rgba(0, 0, 0, 0.1);
}
.offcanvas-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1050;
  width: 100vw;
  height: 100vh;
  background-color: #000;
  opacity: 0.5;
  transition: opacity 0.15s linear;
}

.offcanvas-backdrop.fade.show {
  opacity: 0.5;
}
.tooltip-host:active::after {
  opacity: 0 !important;
  transition: none !important;
}
/* Arrow button base (around the img) */
/* Arrow & icon button base (around the img) */
.prevBtn,
.nextBtn {
    display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 25px;         /* circle size */
  height: 25px;
  border-radius: 50%;
  transition: background-color 0.15s ease,
              box-shadow 0.15s ease,
              transform 0.15s ease;
}
.selectBtn,
.refreshBtn,.AddBtn, .importBtn, .CloseBtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;         /* circle size */
  height: 32px;
  border-radius: 50%;
  transition: background-color 0.15s ease,
              box-shadow 0.15s ease,
              transform 0.15s ease;
}

/* Icon size */
.prevBtn img,
.nextBtn img,
.selectBtn img,
.refreshBtn img, .CloseBtn img  {
  width: 20px;
  height: 20px;
}

/* ✅ Hover effect on the wrapper spans */
.prevBtn:hover,
.nextBtn:hover,
.selectBtn:hover,
.refreshBtn:hover,.AddBtn:hover, .importBtn:hover, .CloseBtn:hover  {
  background-color: #EFF6FF;
  box-shadow: 0 0 0 1px #EFF6FF;
  transform: scale(1.07);
  cursor: pointer;
}

/* Tooltip (keep whatever you already have) */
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
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  z-index: 9999;
}

.tooltip-host:hover::after {
  opacity: 1;
}

/* 👇 Add this override */
.tooltip-host.left-tooltip::after {
  top: 50%;
  bottom: auto;
  left: auto;
  right: calc(100% + 12px);
  transform: translateY(-50%);
}
.tablebody-scroll .table-row:first-child .tooltip-host::after {
  top: 90%;          /* show BELOW for the first row only */
  bottom: auto;
  transform: translateX(-50%);
  margin-top: 3px;   
}

/* ============================= */
/* Floating + → Expanded Actions */
/* ============================= */

/* Blur the entire table-wrapper when menu is open */
.table-wrapper.blur-active {
  filter: blur(3px);
  pointer-events: none;
}

/* Container for the expanded two icons */
.expanded-menu {
  position: absolute;
  bottom: 20px;
  right: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
/* Container for all expanded icons */
.expanded-icons-container {
  position: absolute;
  bottom: 20px;
  right: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px; /* spacing between buttons */
  z-index: 999999;
}

/* Shared box style for each button */
.expanded-row{
  display: flex;
  align-items: center;
  justify-content: space-between; /* Label left, icon right */
  width: 90px; /* adjust width as needed */
  height: 30px;
  padding: 0 7px;
  background: #ffffff;
  border-radius: 6px;
  box-shadow: 0px 6px 12px 4.5px rgba(0, 0, 0, 0.05);
  cursor: pointer;
}
.closed{
    display: flex;
  align-items: center;
  justify-content: space-between; /* Label left, icon right */
  width: 30px; /* adjust width as needed */
  height: 30px;
  margin-left: 60px;
  padding: 0 4px;
  background: #ffffff;
  border-radius: 50%;
  box-shadow: 0px 6px 12px 4.5px rgba(0, 0, 0, 0.05);
  cursor: pointer;
}

/* Label style — plain text, no box */
.expanded-label {
  font-size: 12px;
  font-weight: 600;
  color: #163255;
}

/* Icon inside the box */
.expanded-icon-img {
  width: 22px;
  height: 22px;
}
.add-icon-transparent {
  background: transparent !important;
  box-shadow: none !important;
}
.no-click {
  pointer-events: none !important;
}
/* .expanded-icon :hover{
  width: 50px;
  height: 50px;
  background: #EFF6FF;
  border-radius: 22px;
} */
/* Close icon at bottom */
/* .close-expanded {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0px 4px 10px #00000015;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}
.table-blurred {
  position: relative;
  filter: blur(1px);
  pointer-events: none;
}

.table-blurred::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(55, 71, 79, 0.3); 
  pointer-events: none;
} */

.checkboxBtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 25px;         
  height: 25px;
  border-radius: 50%;
  transition: background-color 0.15s ease,
              box-shadow 0.15s ease,
              transform 0.15s ease;
}

/* ✅ Hover effect on the wrapper spans */
.checkboxBtn:hover  {
  background-color: #EFF6FF;
  box-shadow: 0 0 0 1px #EFF6FF;
  transform: scale(1.07);
  cursor: pointer;
}
/* Gmail-style row hover */
.table-row {
  position: relative;
  transition: 
    background-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.15s ease;
  /* border-radius: 6px; */
}

/* Hover effect: float above, slight shadow */
.tablebody-scroll .table-row:hover:not(.table-active) {
  /* background-color: #f8fbff !important;      */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); /* Gmail-style soft shadow */
  /* transform: translateY(-2px);               */
  z-index: 1;                               /* ensures it appears above neighbors */
  cursor: pointer;
}

/* Board/List View Toggle Styles */
.view-toggle-container {
  display: flex;
  gap: 8px;
  margin-right: 16px;
}

.view-toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  background: #fff;
  color: #6B7280;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-toggle-btn:hover,.view-toggle-btn.active:hover {
  background-color: #EFF6FF;
  box-shadow: 0px 0px 12px rgba(0, 102, 255, 0.25);
  transform: scale(1.07);
  cursor: pointer;
  /* border-radius: 50%; */
}

.view-toggle-btn.active {
  background: #F3F4F6;
  border-color: #3A506B;
  color: #3A506B;
}

.view-toggle-btn svg {
  width: 14px;
  height: 14px;
}

/* Board view wrapper */
.board-view-wrapper {
  height: calc(100vh - 280px);
  overflow: hidden;
}
.expanded-row:hover{
  background-color: #EFF6FF;
  box-shadow: 0px 0px 12px rgba(0, 102, 255, 0.25);
  transform: scale(1.07);
  cursor: pointer;
}
.tooltip-host:hover{
  background-color: #EFF6FF;
  box-shadow: 0px 0px 12px rgba(0, 102, 255, 0.25);
  transform: scale(1.07);
  cursor: pointer;
  /* border-radius: 50%; */
}
.cancel-hover:hover{
  border-radius: 50%;
}
</style>