<template>
  <div class="data-grid">
    <!-- Selection Status Bar -->
    <div 
      v-if="showSelectionStatus && selectedItems.length > 0" 
      class="selection-status"
    >
      <div v-if="!allItemsSelected" class="selection-info">
        All {{ selectedItems.length }} {{ itemLabel }}{{ selectedItems.length > 1 ? 's' : '' }} on this page selected.
        <a href="#" @click.prevent="selectAllRecords" class="select-all-link">
          Select all {{ filteredItems.length }} {{ itemLabel }}s
        </a>
      </div>
      <div v-else class="selection-info">
        All {{ filteredItems.length }} {{ itemLabel }}s are selected.
      </div>
    </div>

    <!-- Grid Container -->
    <div class="grid-container">
      <!-- Header Controls -->
      <div class="grid-header">
        <div class="header-left">
          <!-- Select All Checkbox -->
          <input 
            v-if="showSelectAll"
            type="checkbox" 
            class="select-all-checkbox"
            v-model="selectAll" 
            @change="toggleSelectAll" 
          />
          
          <!-- Refresh Button -->
          <button 
            v-if="showRefresh"
            @click="refreshData" 
            class="refresh-btn"
            :title="refreshTooltip"
          >
            <img src="@/assets/newIcons/refresh.png" alt="Refresh" />
          </button>
        </div>

        <!-- Pagination Controls -->
        <div class="header-right">
          <div class="pagination-info">
            <span
              contenteditable="true"
              @keydown.enter.prevent="onStartIndexInput"
              @blur="onStartIndexInput"
              class="editable-index"
            >
              {{ startIndex }}
            </span>
            –
            <span
              contenteditable="true"
              @keydown.enter.prevent="onEndIndexInput"
              @blur="onEndIndexInput"
              class="editable-index"
            >
              {{ endIndex }}
            </span>
            of {{ filteredItems.length }}
          </div>

          <div class="pagination-controls">
            <button
              @click="prevPage"
              :disabled="startIndex === 1"
              class="nav-btn"
              :class="{ disabled: startIndex === 1 }"
            >
              <img src="@/assets/newIcons/left.png" alt="Previous" />
            </button>
            <button
              @click="nextPage"
              :disabled="endIndex >= filteredItems.length"
              class="nav-btn"
              :class="{ disabled: endIndex >= filteredItems.length }"
            >
              <img src="@/assets/newIcons/right.png" alt="Next" />
            </button>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="table-container">
        <!-- Table Header -->
        <div class="table-header">
          <div 
            v-for="column in columnsWithDynamicWidth" 
            :key="column.key"
            class="table-cell header-cell"
            :class="{ sortable: column.sortable !== false }"
            :style="{ width: column.width }"
            @click="column.sortable !== false && sortByColumn(column.key)"
          >
            <span class="column-title">{{ column.title }}</span>
            <img
              v-if="sortColumn === column.key"
              :src="sortOrder === 'asc' ? require('@/assets/newIcons/top-arrow.png') : require('@/assets/newIcons/down-arrow.png')"
              alt="sort"
              class="sort-icon"
            />
          </div>
          
          <!-- Action Column -->
          <div v-if="showActionColumn" class="table-cell header-cell action-column">
            Action
          </div>
        </div>

        <!-- Table Body -->
        <div 
          v-for="item in paginatedItems" 
          :key="getItemKey(item)"
          class="table-row"
          :class="{ 
            'row-selected': selectedItems.includes(item),
            'row-clickable': rowClickable
          }"
          @click="handleRowClick(item, $event)"
          @dblclick="handleRowDoubleClick(item, $event)"
          @contextmenu.prevent="handleContextMenu($event, item)"
        >
          <div 
            v-for="column in columnsWithDynamicWidth" 
            :key="column.key"
            class="table-cell"
            :style="{ width: column.width }"
          >
            <slot 
              :name="`cell-${column.key}`" 
              :item="item" 
              :value="getCellValue(item, column)"
              :column="column"
            >
              <span 
                :title="formatCellValue(item, column)"
                class="cell-content"
              >
                {{ formatCellValue(item, column) }}
              </span>
            </slot>
          </div>

          <!-- Action Column -->
          <div v-if="showActionColumn" class="table-cell action-column">
            <slot name="actions" :item="item">
              <button 
                v-if="defaultAction"
                @click.stop="handleDefaultAction(item)"
                class="action-btn"
                :title="defaultAction.tooltip"
              >
                <font-awesome-icon :icon="defaultAction.icon" />
              </button>
            </slot>
          </div>
        </div>
      </div>

      <!-- Context Menu -->
      <ul
        v-if="contextMenu.visible"
        class="dropdown-menu show"
        :style="{
          top: contextMenu.y + 'px',
          left: contextMenu.x + 'px',
          position: 'fixed',
          zIndex: 9999,
        }"
      >
        <slot name="context-menu" :item="contextMenu.item" :close="closeContextMenu">
          <!-- Default empty state - parent should provide context menu items -->
        </slot>
      </ul>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
      <span>Loading...</span>
    </div>

    <!-- Empty State -->
    <div v-if="!loading && filteredItems.length === 0" class="empty-state">
      <span>{{ emptyMessage }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick, defineProps, defineEmits } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faEye } from '@fortawesome/free-regular-svg-icons'
import { faCircleNotch } from '@fortawesome/free-solid-svg-icons'

// Add icons to library
library.add(faEye, faCircleNotch)

// Props
const props = defineProps({
  // Data
  data: {
    type: Array,
    default: () => []
  },
  columns: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  
  // Selection
  showSelectAll: {
    type: Boolean,
    default: true
  },
  showSelectionStatus: {
    type: Boolean,
    default: true
  },
  itemLabel: {
    type: String,
    default: 'item'
  },
  
  // Actions
  showRefresh: {
    type: Boolean,
    default: true
  },
  refreshTooltip: {
    type: String,
    default: 'Refresh data'
  },
  showActionColumn: {
    type: Boolean,
    default: false
  },
  defaultAction: {
    type: Object,
    default: null
  },
  
  // Interaction
  rowClickable: {
    type: Boolean,
    default: true
  },
  selectable: {
    type: Boolean,
    default: true
  },
  
  // Pagination
  itemsPerPage: {
    type: Number,
    default: 10
  },
  
  // Messages
  emptyMessage: {
    type: String,
    default: 'No items found.'
  },
  
  // Key function
  getItemKey: {
    type: Function,
    default: (item) => item.id || item
  }
})

// Emits
const emit = defineEmits([
  'row-click',
  'row-double-click',
  'row-select',
  'sort',
  'refresh',
  'action',
  'context-action',
  'context-menu-close',
  'export',
  'page-change'
])

// Reactive state
const selectedItems = ref([])
const selectAll = ref(false)
const currentPage = ref(1)
const sortColumn = ref(null)
const sortOrder = ref('asc')
const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  item: null
})

// Computed properties
const filteredItems = computed(() => {
  let items = [...props.data]
  
  if (sortColumn.value) {
    items.sort((a, b) => {
      const valA = getCellValue(a, { key: sortColumn.value }) ?? ''
      const valB = getCellValue(b, { key: sortColumn.value }) ?? ''
      return sortOrder.value === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA))
    })
  }
  
  return items
})

const paginatedItems = computed(() => {
  const start = startIndex.value - 1
  const end = start + props.itemsPerPage
  return filteredItems.value.slice(start, end)
})

const startIndex = computed(() => {
  if (!filteredItems.value.length) return 0
  return (currentPage.value - 1) * props.itemsPerPage + 1
})

const endIndex = computed(() => {
  if (!filteredItems.value.length) return 0
  const lastIndex = currentPage.value * props.itemsPerPage
  return Math.min(lastIndex, filteredItems.value.length)
})

const allItemsSelected = computed(() => {
  return selectedItems.value.length === filteredItems.value.length && filteredItems.value.length > 0
})

// Dynamic column widths based on header names only
const columnsWithDynamicWidth = computed(() => {
  return props.columns.map(column => {
    // Only consider the column title for width calculation
    const title = column.title || column.key
    const titleLength = title.length
    
    // Calculate width based on header name length
    // Base width: 8px per character + padding + some buffer
    const charWidth = 8 // Approximate character width in pixels
    const padding = 24 // 12px padding on each side
    const buffer = 20 // Extra buffer for better appearance
    const calculatedWidth = Math.max(titleLength * charWidth + padding + buffer, 120) // Minimum 120px
    
    // Cap maximum width to prevent extremely wide columns
    const maxWidth = 300
    const finalWidth = Math.min(calculatedWidth, maxWidth)
    
    return {
      ...column,
      width: `${finalWidth}px`
    }
  })
})

// Methods
const getCellValue = (item, column) => {
  if (typeof column.key === 'function') {
    return column.key(item)
  }
  return item[column.key]
}

const formatCellValue = (item, column) => {
  const value = getCellValue(item, column)
  
  if (column.formatter && typeof column.formatter === 'function') {
    return column.formatter(value, item)
  }
  
  if (value === undefined || value === null || value === 'undefined') {
    return ''
  }
  
  return value
}

const toggleSelectAll = () => {
  if (selectAll.value) {
    selectedItems.value = [...paginatedItems.value]
  } else {
    selectedItems.value = []
  }
  emit('row-select', selectedItems.value)
}

const selectAllRecords = () => {
  selectedItems.value = [...filteredItems.value]
  selectAll.value = true
  emit('row-select', selectedItems.value)
}

const handleRowClick = (item, event) => {
  if (props.selectable) {
    if (event.ctrlKey || event.metaKey) {
      // Multi-select toggle
      if (selectedItems.value.includes(item)) {
        selectedItems.value = selectedItems.value.filter(i => i !== item)
      } else {
        selectedItems.value.push(item)
      }
    } else {
      // Single select
      if (selectedItems.value.length === 1 && selectedItems.value[0] === item) {
        selectedItems.value = []
      } else {
        selectedItems.value = [item]
      }
    }
    emit('row-select', selectedItems.value)
  }
  
  emit('row-click', item, event)
}

const handleRowDoubleClick = (item, event) => {
  emit('row-double-click', item, event)
}

const handleContextMenu = (event, item) => {
  // Only show context menu if the row is selected
  if (!selectedItems.value.includes(item)) {
    return;
  }
  
  console.log("handleContextMenu")
  contextMenu.value = {
    visible: true,
    x: event.clientX,
    y: event.clientY,
    item
  }
}

const sortByColumn = (column) => {
  if (sortColumn.value === column) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = column
    sortOrder.value = 'asc'
  }
  emit('sort', { column, order: sortOrder.value })
}

const refreshData = () => {
  emit('refresh')
}

const handleDefaultAction = (item) => {
  emit('action', { type: props.defaultAction.type, item })
}

// const handleContextAction = (action, item) => {
//   emit('context-action', { action, item })
//   closeContextMenu()
// }

const closeContextMenu = () => {
  contextMenu.value.visible = false
  emit('context-menu-close')
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    emit('page-change', currentPage.value)
  }
}

const nextPage = () => {
  if (endIndex.value < filteredItems.value.length) {
    currentPage.value++
    emit('page-change', currentPage.value)
  }
}

const onStartIndexInput = () => {
  // Implementation for editable start index
}

const onEndIndexInput = (event) => {
  const newValue = parseInt(event.target.innerText.trim())
  
  if (!isNaN(newValue) && newValue >= startIndex.value && newValue <= filteredItems.value.length) {
    // Update items per page based on the new end index
    // const calculatedItemsPerPage = newValue - startIndex.value + 1
    
    nextTick(() => {
      event.target.innerText = endIndex.value
    })
  } else {
    nextTick(() => {
      event.target.innerText = endIndex.value
    })
  }
}

// Watchers
watch(selectedItems, (newValue) => {
  if (newValue.length === filteredItems.value.length && filteredItems.value.length > 0) {
    selectAll.value = true
  } else {
    selectAll.value = false
  }
})

watch(filteredItems, () => {
  if (paginatedItems.value.length === 0 && currentPage.value > 1 && filteredItems.value.length > 0) {
    currentPage.value = 1
  }
})

// Lifecycle
onMounted(() => {
  window.addEventListener('click', closeContextMenu)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', closeContextMenu)
})
</script>

<style scoped>
@import "@/assets/styles/variables.css";
@import "@/assets/styles/font-style.css";

.data-grid {
  sbackground: var(--white-color);
  border-radius: 5px;
  box-shadow: 0px 2px 16px var(--gray-border-shadow);
  overflow: hidden;
}

.selection-status {
  padding: 12px 16px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
  text-align: center;
}

.selection-info {
  color: var(--gray-primary);
  font-family: 'SegoeUI-Regular';
  font-size: 13px;
}

.select-all-link {
  color: var(--blue-secondary);
  font-family: 'Raleway-Bold';
  font-size: 14px;
  text-decoration: none;
  margin-left: 8px;
  text-transform: uppercase;
}

.select-all-link:hover {
  text-decoration: underline;
}

.grid-container {
  display: flex;
  flex-direction: column;
}

.grid-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  border-bottom: 1px solid #e0e0e0;
  /* background-color: #fafafa; */
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.select-all-checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.refresh-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.refresh-btn:hover {
  background-color: var(--gray-border-shadow);
}

.refresh-btn img {
  width: 30px;
  height: 30px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-info {
  font-family: 'SegoeUI-Regular';
  font-size: 12px;
  color: var(--gray-primary);
}

.editable-index {
  display: inline-block;
  outline: none;
  text-align: right;
  min-width: 20px;
  padding: 2px 4px;
  border-radius: 2px;
}

.editable-index:hover {
  background-color: var(--gray-border-shadow);
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: opacity 0.2s;
}

.nav-btn:hover:not(.disabled) {
  background-color: var(--gray-border-shadow);
}

.nav-btn.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.nav-btn img {
  width: 16px;
  height: 16px;
}

.table-container {
  overflow-x: auto;
  max-width: 100%;
}

.table-header {
  display: flex;
  background-color: #f6fafc;
  font-weight: 500;
  font-size: 14px;
  position: sticky;
  top: 0;
  z-index: 1;
  /* min-height: 36px; */
  align-items: stretch;
}

.table-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f0f0f0;
  z-index: -1;
}

.table-row {
  display: flex;
  border-bottom: 1px solid var(--table-td-border);
  align-items: stretch;
  transition: background-color 0.2s;
  /* min-height: 48px; */
}

.table-row:hover {
  background-color: #f8f9fa;
}

.table-row:hover .table-cell {
  background-color: #f8f9fa;
}

.table-row.row-selected {
  background-color: #dfefff !important;
}

.table-row.row-selected .table-cell {
  background-color: #dfefff !important;
}

.table-row.row-clickable {
  cursor: pointer;
}

.table-cell {
  padding: 8px 8px;
  font-family: 'SegoeUI-Regular';
  font-size: 12px;
  flex: 0 0 auto;
  text-align: left;
  display: flex;
  align-items: center;
  color: var(--dark-color);
}

.cell-content {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.header-cell {
  font-family: 'SegoeUI-Regular';
  font-weight: 500;
  font-size: 14px;
  cursor: default;
  color: var(--dark-color);
  background-color: #f0f0f0;
  flex: 0 0 auto;
  text-align: left;
  display: flex;
  align-items: center;
}

.header-cell.sortable {
  cursor: pointer;
  user-select: none;
}

.header-cell.sortable:hover {
  background-color: #e8e8e8;
}

.column-title {
  flex: 1;
}

.sort-icon {
  width: 10px;
  height: 10px;
  margin-left: 6px;
  color: var(--gray-primary);
}

.sort-icon.active {
  color: var(--blue-secondary);
}

.action-column {
  flex: 0 0 auto !important;
  min-width: 60px;
  justify-content: center;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  width: 9px;
  height: 9px;
  border-radius: 4px;
  color: var(--gray-primary);
  transition: color 0.2s;
}

.action-btn:hover {
  color: var(--dark-color);
}

.dropdown-item {
  padding: 6px 16px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  font-family: 'SegoeUI-Regular';
}

.dropdown-item:hover {
  background-color: #f1f1f1;
}

.dropdown-menu {
  position: fixed !important;
  z-index: 9999 !important;
  background: white;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  min-width: 150px;
}

.dropdown-item.text-danger {
  color: #dc3545;
}

.dropdown-submenu {
  position: relative;
}

.dropdown-submenu > .dropdown-menu {
  top: 0;
  left: 100%;
  margin-left: 0.1rem;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: var(--gray-primary);
  gap: 8px;
  font-family: 'SegoeUI-Regular';
  font-size: 12px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: var(--gray-primary);
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
  color: var(--gray-primary);
}

.empty-title {
  font-family: 'Raleway-Bold';
  font-size: 16px;
  margin-bottom: 8px;
  color: var(--dark-color);
}

.empty-message {
  font-family: 'Raleway-Medium';
  font-size: 13px;
  max-width: 400px;
  color: var(--gray-primary);
}

/* Alternating row colors */
.table-container .table-row:nth-child(odd):not(.table-header) {
  background-color: #fafafa;
}

.table-container .table-row:nth-child(odd):not(.table-header) .table-cell {
  background-color: #fafafa;
}

.table-container .table-row:nth-child(odd):not(.table-header):hover {
  background-color: #f0f0f0;
}

.table-container .table-row:nth-child(odd):not(.table-header):hover .table-cell {
  background-color: #f0f0f0;
}

.table-container .table-row:nth-child(odd):not(.table-header).row-selected {
  background-color: #dfefff !important;
}

.table-container .table-row:nth-child(odd):not(.table-header).row-selected .table-cell {
  background-color: #dfefff !important;
}

/* Custom styling for specific elements */
.caret-up:before {
  content: "^";
}

.caret-down:before {
  content: "v";
}
</style>
