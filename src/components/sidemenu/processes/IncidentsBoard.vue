<template>
  <div class="incidents-board-container">
    <!-- Loading State -->
    <div v-if="dataLoading" class="loading-container">
      <span class="text-dark d-flex gap-1 justify-content-center align-items-center">
        Loading
        <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
      </span>
    </div>

    <!-- Board View -->
    <div v-else class="kanban-board">
      <!-- To Do Column -->
      <div 
        class="kanban-column"
        :class="{ 'column-drag-over': dragOverColumn === 'To Do' }"
        @dragover.prevent="onDragOver($event, 'To Do')"
        @dragleave="onDragLeave($event, 'To Do')"
        @drop="onDrop($event, 'To Do')"
      >
        <div class="column-header">
          <h3 class="column-title">To Do</h3>
          <span class="column-count">{{ getColumnCount('To Do') }}</span>
        </div>
        <div class="column-content">
          <div 
            v-for="incident in getIncidentsByStatus('To Do')" 
            :key="incident.id" 
            class="incident-card"
            @click="openIncidentDetails(incident)"
            draggable="true"
            @dragstart="onDragStart($event, incident)"
            @dragend="onDragEnd"
          >
            <div class="card-title">{{ incident.subject }}</div>
            <div class="card-tags" v-if="incident.tags && incident.tags.length">
              <span class="tag" v-for="tag in incident.tags" :key="tag">{{ tag }}</span>
            </div>
            <div class="card-tags" v-else>
              <span class="tag">{{ getCategoryFromSubject(incident.subject) }}</span>
            </div>
            <div class="card-footer">
              <span class="incident-id">{{ incident.incidentNumber }}</span>
              <span class="priority-badge" :class="getPriorityClass(incident.priority)">
                {{ incident.priority }} Priority
              </span>
              <span 
                class="assignee-avatar" 
                v-if="incident.assignee" 
                :title="incident.assignee"
              >
                <img 
                  v-if="incident.assigneeAvatar && !failedAvatars[incident.assigneeAvatar]"
                  :src="incident.assigneeAvatar"
                  alt="Avatar"
                  class="assignee-img"
                  @error="handleAvatarError(incident.assigneeAvatar)"
                />
                <span v-else class="assignee-initials">{{ getInitials(incident.assignee) }}</span>
              </span>
            </div>
          </div>
          <div v-if="getIncidentsByStatus('To Do').length === 0" class="empty-column">
            No incidents
          </div>
        </div>
      </div>

      <!-- In Progress Column -->
      <div 
        class="kanban-column"
        :class="{ 'column-drag-over': dragOverColumn === 'In Progress' }"
        @dragover.prevent="onDragOver($event, 'In Progress')"
        @dragleave="onDragLeave($event, 'In Progress')"
        @drop="onDrop($event, 'In Progress')"
      >
        <div class="column-header">
          <h3 class="column-title">In Progress</h3>
          <span class="column-count" v-if="getColumnCount('In Progress') > 0">{{ getColumnCount('In Progress') }}</span>
        </div>
        <div class="column-content">
          <div 
            v-for="incident in getIncidentsByStatus('In Progress')" 
            :key="incident.id" 
            class="incident-card"
            @click="openIncidentDetails(incident)"
            draggable="true"
            @dragstart="onDragStart($event, incident)"
            @dragend="onDragEnd"
          >
            <div class="card-title">{{ incident.subject }}</div>
            <div class="card-tags" v-if="incident.tags && incident.tags.length">
              <span class="tag" v-for="tag in incident.tags" :key="tag">{{ tag }}</span>
            </div>
            <div class="card-tags" v-else>
              <span class="tag">{{ getCategoryFromSubject(incident.subject) }}</span>
            </div>
            <div class="card-footer">
              <span class="incident-id">{{ incident.incidentNumber }}</span>
              <span class="priority-badge" :class="getPriorityClass(incident.priority)">
                {{ incident.priority }} Priority
              </span>
              <span 
                class="assignee-avatar" 
                v-if="incident.assignee" 
                :title="incident.assignee"
              >
                <img 
                  v-if="incident.assigneeAvatar && !failedAvatars[incident.assigneeAvatar]"
                  :src="incident.assigneeAvatar"
                  alt="Avatar"
                  class="assignee-img"
                  @error="handleAvatarError(incident.assigneeAvatar)"
                />
                <span v-else class="assignee-initials">{{ getInitials(incident.assignee) }}</span>
              </span>
            </div>
          </div>
          <div v-if="getIncidentsByStatus('In Progress').length === 0" class="empty-column">
            No incidents
          </div>
        </div>
      </div>

      <!-- Done Column -->
      <div 
        class="kanban-column"
        :class="{ 'column-drag-over': dragOverColumn === 'Done' }"
        @dragover.prevent="onDragOver($event, 'Done')"
        @dragleave="onDragLeave($event, 'Done')"
        @drop="onDrop($event, 'Done')"
      >
        <div class="column-header">
          <h3 class="column-title">Done</h3>
          <span class="column-count" v-if="getColumnCount('Done') > 0">{{ getColumnCount('Done') }}</span>
        </div>
        <div class="column-content">
          <div 
            v-for="incident in getIncidentsByStatus('Done')" 
            :key="incident.id" 
            class="incident-card"
            @click="openIncidentDetails(incident)"
            draggable="true"
            @dragstart="onDragStart($event, incident)"
            @dragend="onDragEnd"
          >
            <div class="card-title">{{ incident.subject }}</div>
            <div class="card-tags" v-if="incident.tags && incident.tags.length">
              <span class="tag" v-for="tag in incident.tags" :key="tag">{{ tag }}</span>
            </div>
            <div class="card-tags" v-else>
              <span class="tag">{{ getCategoryFromSubject(incident.subject) }}</span>
            </div>
            <div class="card-footer">
              <span class="incident-id">{{ incident.incidentNumber }}</span>
              <span class="priority-badge" :class="getPriorityClass(incident.priority)">
                {{ incident.priority }} Priority
              </span>
              <span 
                class="assignee-avatar" 
                v-if="incident.assignee" 
                :title="incident.assignee"
              >
                <img 
                  v-if="incident.assigneeAvatar && !failedAvatars[incident.assigneeAvatar]"
                  :src="incident.assigneeAvatar"
                  alt="Avatar"
                  class="assignee-img"
                  @error="handleAvatarError(incident.assigneeAvatar)"
                />
                <span v-else class="assignee-initials">{{ getInitials(incident.assignee) }}</span>
              </span>
            </div>
          </div>
          <div v-if="getIncidentsByStatus('Done').length === 0" class="empty-column">
            No incidents
          </div>
        </div>
      </div>
    </div>

    <!-- Incident Details Modal -->
    <IncidentDetailsModal 
      v-if="showDetailsModal" 
      :showModal="showDetailsModal"
      :incidentData="selectedIncident"
      @close="closeDetailsModal"
      @update="handleIncidentUpdate"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useIncidentsStore } from '@/store/incidents/IncidentsStore';
import IncidentDetailsModal from './modals/IncidentDetailsModal.vue';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';

const incidentsStore = useIncidentsStore();
const showDetailsModal = ref(false);
const selectedIncident = ref(null);
const draggedIncident = ref(null);
const dragOverColumn = ref(null);
const failedAvatars = ref({});

// Computed properties
const dataLoading = computed(() => incidentsStore.getDataLoad);
const incidents = computed(() => incidentsStore.getData);

const getIncidentsByStatus = (status) => {
  return incidents.value.filter(incident => incident.status === status);
};

const getColumnCount = (status) => {
  const count = getIncidentsByStatus(status).length;
  return count > 0 ? count.toString().padStart(2, '0') : '';
};

const getPriorityClass = (priority) => {
  if (!priority) return 'priority-low';
  const p = priority.toLowerCase();
  if (p === 'highest' || p === 'high') return 'priority-high';
  if (p === 'medium') return 'priority-medium';
  return 'priority-low';
};

const getInitials = (name) => {
  if (!name) return '';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

const getCategoryFromSubject = (subject) => {
  if (!subject) return 'General';
  const lowerSubject = subject.toLowerCase();
  if (lowerSubject.includes('shipment') || lowerSubject.includes('dispatch') || lowerSubject.includes('carrier')) {
    return 'Logistics & Dispatch';
  }
  if (lowerSubject.includes('design') || lowerSubject.includes('creative') || lowerSubject.includes('content')) {
    return 'Design & Content';
  }
  if (lowerSubject.includes('payment') || lowerSubject.includes('invoice') || lowerSubject.includes('billing')) {
    return 'Finance';
  }
  if (lowerSubject.includes('customer') || lowerSubject.includes('support') || lowerSubject.includes('complaint')) {
    return 'Customer Support';
  }
  return 'General';
};

const handleAvatarError = (avatarUrl) => {
  if (avatarUrl) {
    failedAvatars.value[avatarUrl] = true;
  }
};

// const formatDate = (dateString) => {
//   if (!dateString) return '';
//   const date = new Date(dateString);
//   return date.toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric'
//   });
// };

const openIncidentDetails = (incident) => {
  selectedIncident.value = incident;
  showDetailsModal.value = true;
};

const closeDetailsModal = () => {
  showDetailsModal.value = false;
  selectedIncident.value = null;
};

const handleIncidentUpdate = async (updatedData) => {
  try {
    await incidentsStore.updatedData(updatedData);
    toast.success('Incident updated successfully', {
      position: 'top-right',
      autoClose: 1500,
    });
  } catch (error) {
    console.error('Failed to update incident:', error);
    toast.error('Failed to update incident', {
      position: 'top-right',
      autoClose: 1500,
    });
  }
};

// Drag and Drop handlers
const onDragStart = (event, incident) => {
  draggedIncident.value = incident;
  event.dataTransfer.effectAllowed = 'move';
  event.target.classList.add('dragging');
};

const onDragEnd = (event) => {
  event.target.classList.remove('dragging');
  draggedIncident.value = null;
  dragOverColumn.value = null;
};

const onDragOver = (event, status) => {
  event.preventDefault();
  dragOverColumn.value = status;
};

const onDragLeave = (event, status) => {
  // Only clear if we're leaving the column entirely (not entering a child element)
  const relatedTarget = event.relatedTarget;
  const currentTarget = event.currentTarget;
  if (!relatedTarget || !currentTarget.contains(relatedTarget)) {
    if (dragOverColumn.value === status) {
      dragOverColumn.value = null;
    }
  }
};

const onDrop = async (event, newStatus) => {
  event.preventDefault();
  dragOverColumn.value = null;
  
  if (draggedIncident.value && draggedIncident.value.status !== newStatus) {
    try {
      await incidentsStore.updatedData({
        incidentNumber: draggedIncident.value.incidentNumber,
        status: newStatus,
        originalStatus: draggedIncident.value.status
      });
    } catch (error) {
      console.error('Failed to update incident status:', error);
    }
  }
  draggedIncident.value = null;
};

// Lifecycle
onMounted(async () => {
  if (incidents.value.length === 0) {
    await incidentsStore.loadData();
  }
});
</script>

<style scoped>
.incidents-board-container {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Loading State */
.loading-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Kanban Board */
.kanban-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  flex: 1;
  overflow: hidden;
}

.kanban-column {
  background: #F8FAFC;
  border-radius: 12px;
  border: 2px solid #E2E8F0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  position: relative;
  transition: all 0.2s ease;
}

.kanban-column.column-drag-over {
  background: rgba(59, 130, 246, 0.05);
  border-color: #3B82F6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  border-bottom: 1px solid #E2E8F0;
}

.column-title {
  font-size: 15px;
  font-weight: 600;
  color: #1F2937;
  margin: 0;
}

.column-count {
  background: #E5E7EB;
  color: #374151;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
}

.column-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* .column-content::-webkit-scrollbar {
  width: 6px;
}

.column-content::-webkit-scrollbar-track {
  background: transparent;
}

.column-content::-webkit-scrollbar-thumb {
  background: #CBD5E1;
  border-radius: 3px;
}

.column-content::-webkit-scrollbar-thumb:hover {
  background: #94A3B8;
} */

/* Incident Card */
.incident-card {
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  border: 1px solid #E5E7EB;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.incident-card:hover {
  border-color: #CBD5E1;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.incident-card.dragging {
  opacity: 0.5;
  transform: rotate(3deg);
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #1F2937;
  margin-bottom: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.tag {
  background: #F3F4F6;
  color: #4B5563;
  font-size: 11px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid #E5E7EB;
}

.card-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.incident-id {
  background: #1E3A5F;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
}

.priority-badge {
  font-size: 11px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 6px;
}

.priority-high {
  background: #FEE2E2;
  color: #DC2626;
}

.priority-medium {
  background: #FEF3C7;
  color: #D97706;
}

.priority-low {
  background: #DCFCE7;
  color: #16A34A;
}

.assignee-avatar {
  margin-left: auto;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.assignee-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assignee-initials {
  font-size: 12px;
  font-weight: 600;
  color: #3C678C;
}

.empty-column {
  text-align: center;
  color: #9CA3AF;
  font-size: 13px;
  padding: 40px 20px;
}

/* Dragging state for cards */
.incident-card[draggable="true"] {
  cursor: grab;
}

.incident-card[draggable="true"]:active {
  cursor: grabbing;
}

</style>

