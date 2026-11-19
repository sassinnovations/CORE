<template>
    <div class="settings-container">
        <aside class="sidebar">
            <ul>
                <li @click="scrollToSection('general')" :class="{ active: activeSection === 'general' }">
                    <span class="tooltip-host" data-tooltip="General">
                        <img src="@/assets/newIcons/general-settings.png" alt="General" class="sidebar-icon" />
                    </span>
                </li>
                <li @click="scrollToSection('display')" :class="{ active: activeSection === 'display' }">
                    <span class="tooltip-host" data-tooltip="Display">
                        <img src="@/assets/newIcons/display-settings.png" alt="Display" class="sidebar-icon" />
                    </span>
                </li>
                <li @click="scrollToSection('notifications')" :class="{ active: activeSection === 'notifications' }">
                    <span class="tooltip-host" data-tooltip="Notifications">
                        <img src="@/assets/newIcons/notification-settings.png" alt="Notifications" class="sidebar-icon" />
                    </span>
                </li>
            </ul>
        </aside>
        <div class="settings-main">
            <!-- General Section -->
             <div class="card p-3">
            <div id="general" class="settings-section">
                <div class="section-header">
                    <div class="header-icon">
                        <img src="@/assets/newIcons/general-settings.png" alt="General" />
                    </div>
                    <div class="header-content">
                        <h2 class="section-title">GENERAL</h2>
                        <p class="section-subtitle">Configure Your Default Application Behavior And Appearance.</p>
                    </div>
                </div>

                <div class="settings-list">
                    <!-- Default Landing Page -->
                    <div class="setting-item">
                        <div class="setting-info">
                            <h3 class="setting-title">Default Landing Page</h3>
                            <p class="setting-description">Choose which page loads first when you sign in to DEXA.</p>
                        </div>
                        <div class="setting-control">
                            <select v-model="settings.defaultLandingPage" class="settings-dropdown">
                                <option v-for="tab in mainTabs" :key="tab.route" :value="tab.route">
                                    {{ tab.name }}
                                </option>
                            </select>
                        </div>
                    </div>

                    <!-- Theme Mode -->
                    <!-- <div class="setting-item">
                        <div class="setting-info">
                            <h3 class="setting-title">Theme Mode</h3>
                            <p class="setting-description">Select your preferred color scheme for the interface.</p>
                        </div>
                        <div class="setting-control">
                            <select v-model="settings.themeMode" class="settings-dropdown">
                                <option value="light">Light Mode</option>
                                <option value="dark">Dark Mode</option>
                                <option value="auto">Auto</option>
                            </select>
                        </div>
                    </div> -->

                    <!-- Auto Refresh Interval -->
                    <div class="setting-item">
                        <div class="setting-info">
                            <h3 class="setting-title">Auto Refresh Interval</h3>
                            <p class="setting-description">Automatically refresh dashboard data at specified intervals.</p>
                        </div>
                        <div class="setting-control">
                            <select v-model="settings.autoRefreshInterval" class="settings-dropdown">
                                <option value="off">Off</option>
                                <option value="30">30 seconds</option>
                                <option value="60">1 minute</option>
                                <option value="300">5 minutes</option>
                                <option value="600">10 minutes</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div class="settings-actions" v-if="hasGeneralChanges">
                    <button class="btn-reset" @click="resetSettings">Reset</button>
                    <button class="btn-save" @click="saveSettings">Save</button>
                </div>
            </div>
            </div>
             <!-- Display & Pagination Section -->
             <div class="card p-3 mt-4">
                <div id="display" class="settings-section">
                    <div class="section-header">
                        <div class="header-icon">
                            <img src="@/assets/newIcons/display-settings.png" alt="Display" />
                        </div>
                        <div class="header-content">
                            <h2 class="section-title">DISPLAY & PAGINATION</h2>
                            <p class="section-subtitle">Customize How Data Tables Appear Across The Platform.</p>
                        </div>
                    </div>

                    <div class="settings-list">
                        <!-- Items Per Page -->
                        <div class="setting-item">
                            <div class="setting-info">
                                <h3 class="setting-title">Items Per Page</h3>
                                <p class="setting-description">Number Of Records Displayed Per Page In Tables</p>
                            </div>
                            <div class="setting-control">
                                <select v-model="displaySettings.itemsPerPage" class="settings-dropdown">
                                    <option value="10">10</option>
                                    <option value="25">25</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </select>
                            </div>
                        </div>

                        <!-- Column Visibility -->
                        <!-- <div class="setting-item">
                            <div class="setting-info">
                                <h3 class="setting-title">Column Visibility</h3>
                                <p class="setting-description">Choose Which Columns To Display In Data Tables</p>
                            </div>
                            <div class="setting-control">
                                <div class="column-control-group">
                                    <button class="btn-manage-columns" @click="openColumnManager">Manage Columns</button>
                                    <select v-model="displaySettings.columnVisibility" class="settings-dropdown">
                                        <option value="00">00</option>
                                        <option value="10">10</option>
                                        <option value="20">20</option>
                                    </select>
                                </div>
                            </div>
                        </div> -->

                        <!-- Default Sorting -->
                        <div class="setting-item">
                            <div class="setting-info">
                                <h3 class="setting-title">Default Sorting</h3>
                                <p class="setting-description">Set The Default Sort Order For Data Tables</p>
                            </div>
                            <div class="setting-control">
                                <select v-model="displaySettings.defaultSorting" class="settings-dropdown">
                                    <option value="name-asc">Name (A-Z)</option>
                                    <option value="name-desc">Name (Z-A)</option>
                                    <option value="latest-update">Latest Update</option>
                                    <option value="oldest-first">Oldest First</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div class="settings-actions" v-if="hasDisplayChanges">
                        <button class="btn-reset" @click="resetDisplaySettings">Reset</button>
                        <button class="btn-save" @click="saveDisplaySettings">Save</button>
                    </div>
                </div>
            </div>

            <!-- Notifications Section -->
            <div class="card p-3 mt-4">
                <div id="notifications" class="settings-section">
                    <div class="section-header">
                        <div class="header-icon">
                            <img src="@/assets/newIcons/notification-settings.png" alt="Notifications" />
                        </div>
                        <div class="header-content">
                            <h2 class="section-title">NOTIFICATIONS</h2>
                            <p class="section-subtitle">Control How And When You Receive Alerts Across Different Channels.</p>
                        </div>
                    </div>

                    <div class="settings-list">
                        <!-- Incident Updates -->
                        <div class="setting-item">
                            <div class="setting-info">
                                <h3 class="setting-title">Incident Updates</h3>
                                <p class="setting-description">Get notified when incidents are created or updated</p>
                            </div>
                            <div class="setting-control">
                                <div class="toggle-group">
                                    <div class="toggle-item">
                                        <label class="toggle-label">On Application</label>
                                        <label class="toggle-switch">
                                            <input type="checkbox" v-model="notifications.incidentUpdates.onApplication" />
                                            <span class="toggle-slider"></span>
                                        </label>
                                    </div>
                                    <div class="toggle-item">
                                        <label class="toggle-label">Email</label>
                                        <label class="toggle-switch">
                                            <input type="checkbox" v-model="notifications.incidentUpdates.email" />
                                            <span class="toggle-slider"></span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Data Logs -->
                        <div class="setting-item">
                            <div class="setting-info">
                                <h3 class="setting-title">Data Logs</h3>
                                <p class="setting-description">Receive alerts for data processing and log events</p>
                            </div>
                            <div class="setting-control">
                                <div class="toggle-group">
                                    <div class="toggle-item">
                                        <label class="toggle-label">On Application</label>
                                        <label class="toggle-switch">
                                            <input type="checkbox" v-model="notifications.dataLogs.onApplication" />
                                            <span class="toggle-slider"></span>
                                        </label>
                                    </div>
                                    <div class="toggle-item">
                                        <label class="toggle-label">Email</label>
                                        <label class="toggle-switch">
                                            <input type="checkbox" v-model="notifications.dataLogs.email" />
                                            <span class="toggle-slider"></span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Health Checkups -->
                        <div class="setting-item">
                            <div class="setting-info">
                                <h3 class="setting-title">Health Checkups</h3>
                                <p class="setting-description">Get notified about system health and status updates</p>
                            </div>
                            <div class="setting-control">
                                <div class="toggle-group">
                                    <div class="toggle-item">
                                        <label class="toggle-label">On Application</label>
                                        <label class="toggle-switch">
                                            <input type="checkbox" v-model="notifications.healthCheckups.onApplication" />
                                            <span class="toggle-slider"></span>
                                        </label>
                                    </div>
                                    <div class="toggle-item">
                                        <label class="toggle-label">Email</label>
                                        <label class="toggle-switch">
                                            <input type="checkbox" v-model="notifications.healthCheckups.email" />
                                            <span class="toggle-slider"></span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="settings-actions" v-if="hasNotificationChanges">
                        <button class="btn-reset" @click="resetNotificationSettings">Reset</button>
                        <button class="btn-save" @click="saveNotificationSettings">Save</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const activeSection = ref("general");

// Main tabs array (same as NavigationBar.vue)
const allTabs = [
    { name: "Dashboard", route: "/dashboard", icon: require("@/assets/newIcons/dashboard.png"), key: "dashboard" },
    {
        name: "Partner Process Hub",
        route: "/partnerProcessHub/tradingPartners",
        icon: require("@/assets/newIcons/partnerProcessHub.png"),
        key: "processes",
        child: [
            { title: "Trading Partners", route: "/partnerProcessHub/tradingPartners", sideBaricon: require("@/assets/newIcons/tradingPartners.png"), subKey: "partners" },
            { title: "Connections", route: "/partnerProcessHub/connections", sideBaricon: require("@/assets/newIcons/connections.png"), subKey: "source" },
            { title: "Data Handling", route: "/partnerProcessHub/dataHandling", sideBaricon: require("@/assets/newIcons/dataHandling.png"), subKey: "manipulate" },
            { title: "Transformations", route: "/partnerProcessHub/transformations", sideBaricon: require("@/assets/newIcons/transformations.png"), subKey: "translate" },
            { title: "Endpoints", route: "/partnerProcessHub/endpoints", sideBaricon: require("@/assets/newIcons/endpoint.png"), subKey: "destination" },
        ],
    },
    { name: "Documents", route: "/documents", icon: require("@/assets/newIcons/documents.png"), key: "showDocuments" },
    { name: "Mappings", route: "/mappings", icon: require("@/assets/newIcons/mapping.png"), key: "mappings" },
    { name: "New Mapping", route: "/new-mapping", icon: require("@/assets/newIcons/mapping.png"), key: "mappings" },
    {
        name: "Reports",
        route: "/reports/transactionReport",
        icon: require("@/assets/newIcons/reports.png"),
        key: "reports",
        child: [
            { title: "Transaction Report", route: "/reports/transactionReport", sideBaricon: require("@/assets/newIcons/tradingPartners.png"), subKey: "transactionReport" },
            { title: "Customer Report", route: "/reports/customerReport", sideBaricon: require("@/assets/newIcons/tradingPartners.png"), subKey: "customerReport" },
        ],
    },
    { name: "Incidents", route: "/incidents", icon: require("@/assets/newIcons/incidents.png"), key: "incidents" },
    { name: "Users", route: "/users", icon: require("@/assets/newIcons/users.png"), key: "users" },
];

// Get only main tabs (without children)
const mainTabs = computed(() => {
    return allTabs.map(tab => ({
        name: tab.name,
        route: tab.route
    }));
});

// Original states for comparison
const originalSettings = ref({
    defaultLandingPage: '/dashboard',
    themeMode: 'light',
    autoRefreshInterval: 'off'
});

const settings = ref({
    defaultLandingPage: '/dashboard',
    themeMode: 'light',
    autoRefreshInterval: 'off'
});

// Load settings from localStorage on mount
const loadDisplaySettings = () => {
    const saved = localStorage.getItem('displaySettings');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            displaySettings.value = {
                itemsPerPage: parsed.itemsPerPage || '25',
                columnVisibility: parsed.columnVisibility || '00',
                defaultSorting: parsed.defaultSorting || 'name-asc'
            };
            // Set original state to loaded values
            originalDisplaySettings.value = JSON.parse(JSON.stringify(displaySettings.value));
        } catch (e) {
            console.error('Error loading display settings:', e);
        }
    }
};

// Original display settings for comparison
const originalDisplaySettings = ref({
    itemsPerPage: '25',
    columnVisibility: '00',
    defaultSorting: 'name-asc'
});

const displaySettings = ref({
    itemsPerPage: '25',
    columnVisibility: '00',
    defaultSorting: 'name-asc'
});

// Original notification settings for comparison
const originalNotifications = ref({
    incidentUpdates: {
        onApplication: false,
        email: false
    },
    dataLogs: {
        onApplication: false,
        email: false
    },
    healthCheckups: {
        onApplication: false,
        email: false
    }
});

const notifications = ref({
    incidentUpdates: {
        onApplication: false,
        email: false
    },
    dataLogs: {
        onApplication: false,
        email: false
    },
    healthCheckups: {
        onApplication: false,
        email: false
    }
});

// Computed properties to check for changes
const hasGeneralChanges = computed(() => {
    return JSON.stringify(settings.value) !== JSON.stringify(originalSettings.value);
});

const hasDisplayChanges = computed(() => {
    return JSON.stringify(displaySettings.value) !== JSON.stringify(originalDisplaySettings.value);
});

const hasNotificationChanges = computed(() => {
    return JSON.stringify(notifications.value) !== JSON.stringify(originalNotifications.value);
});

// Load general settings from localStorage
const loadGeneralSettings = () => {
    const saved = localStorage.getItem('generalSettings');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            settings.value = {
                defaultLandingPage: parsed.defaultLandingPage || '/dashboard',
                themeMode: parsed.themeMode || 'light',
                autoRefreshInterval: parsed.autoRefreshInterval || 'off'
            };
            // Set original state to loaded values
            originalSettings.value = JSON.parse(JSON.stringify(settings.value));
        } catch (e) {
            console.error('Error loading general settings:', e);
        }
    }
};

// Load settings when component mounts
onMounted(() => {
    loadGeneralSettings();
    loadDisplaySettings();
    // Update original states after loading
    originalDisplaySettings.value = JSON.parse(JSON.stringify(displaySettings.value));
});

const scrollToSection = (id) => {
    const section = document.getElementById(id);
    if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    activeSection.value = id;
};

const resetSettings = () => {
    settings.value = JSON.parse(JSON.stringify(originalSettings.value));
    
    // Also reset in localStorage
    localStorage.setItem('generalSettings', JSON.stringify(settings.value));
};

const saveSettings = () => {
    // Save settings to localStorage
    const settingsToSave = {
        defaultLandingPage: settings.value.defaultLandingPage,
        themeMode: settings.value.themeMode,
        autoRefreshInterval: settings.value.autoRefreshInterval
    };
    
    localStorage.setItem('generalSettings', JSON.stringify(settingsToSave));
    
    // Update original state after save
    originalSettings.value = JSON.parse(JSON.stringify(settings.value));
    
    console.log('Saving general settings:', settingsToSave);
    // You can add API call here if needed
};

const resetDisplaySettings = () => {
    displaySettings.value = JSON.parse(JSON.stringify(originalDisplaySettings.value));
    
    // Also reset in localStorage
    localStorage.setItem('displaySettings', JSON.stringify(displaySettings.value));
    
    // Dispatch event to notify other components
    window.dispatchEvent(new CustomEvent('displaySettingsChanged', { 
        detail: displaySettings.value 
    }));
};

const saveDisplaySettings = () => {
    // Save display settings to localStorage
    const settingsToSave = {
        itemsPerPage: displaySettings.value.itemsPerPage,
        columnVisibility: displaySettings.value.columnVisibility,
        defaultSorting: displaySettings.value.defaultSorting
    };
    
    localStorage.setItem('displaySettings', JSON.stringify(settingsToSave));
    
    // Update original state after save
    originalDisplaySettings.value = JSON.parse(JSON.stringify(displaySettings.value));
    
    // Dispatch custom event to notify other components of the change
    window.dispatchEvent(new CustomEvent('displaySettingsChanged', { 
        detail: settingsToSave 
    }));
    
    console.log('Saving display settings:', settingsToSave);
    // You can add API call here if needed
};

const resetNotificationSettings = () => {
    notifications.value = JSON.parse(JSON.stringify(originalNotifications.value));
};

const saveNotificationSettings = () => {
    // Save notification settings logic here
    console.log('Saving notification settings:', notifications.value);
    // Update original state after save
    originalNotifications.value = JSON.parse(JSON.stringify(notifications.value));
    // You can add API call or localStorage save here
};

// const openColumnManager = () => {
//     // Open column manager modal/dialog
//     console.log('Opening column manager');
//     // You can add modal logic here
// };
</script>

<style scoped>
.settings-container {
  display: flex;
  flex-direction: row;
  /* height: calc(85vh - 52px); */
  height: calc(100vh - 145px);
}

/* Sidebar */
.sidebar {
  width: 50px;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  /* height: calc(85vh - 50px); */
  height: 100%;
  /* border-right: 1px solid #E5E7EB; */
  /* padding-top: 10px; */
}

.sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
  width: 100%;
}

.sidebar li {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 10px 3px;
  cursor: pointer;
  transition: background 0.2s ease;
  padding: 10px 0;
  border-radius: 8px;
}

.sidebar li:hover {
  background-color: #F3F4F6;
}

.sidebar li.active {
  background-color: #EFF6FF;
}

.sidebar-icon {
  width: 24px;
  height: 24px;
}

.settings-main {
  flex: 1;
  height: calc(100vh - 164px);
  overflow-y: auto;
  padding: 20px;
}

/* Section Header */
.section-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 32px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background-color: #EFF6FF;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-icon img {
  width: 28px;
  height: 28px;
}

.header-content {
  flex: 1;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #3A506B;
  margin: 0 0 4px 0;
  font-family: 'Poppins', sans-serif;
}

.section-subtitle {
  font-size: 12px;
  color: #6B7280;
  margin: 0;
  font-weight: 400;
}

/* Settings List */
.settings-list {
  margin-bottom: 15px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #E5E7EB;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-info {
  flex: 1;
  max-width: 60%;
}

.setting-title {
  font-size: 14px;
  font-weight: 600;
  color: #455A64;
  margin: 0 0 6px 0;
  font-family: 'Poppins', sans-serif;
}

.setting-description {
  font-size: 12px;
  color: #60686C;
  margin: 0;
  line-height: 1.5;
}

.setting-control {
  min-width: 100px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.setting-control .toggle-group {
  min-width: auto;
}

.settings-dropdown {
  width: 100%;
  max-width: 200px;
  padding: 6px 36px 6px 12px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  background-color: #fff;
  font-size: 12px;
  color: #455A64;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23374151' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 12px;
  transition: border-color 0.2s ease;
}

.settings-dropdown:hover {
  border-color: #9CA3AF;
}

.settings-dropdown:focus {
  outline: none;
  border-color: #9CA3AF;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Settings Actions */
.settings-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid #E5E7EB;
}

.btn-reset,
.btn-save {
    text-transform: uppercase;
  padding: 4px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  font-family: 'Poppins', sans-serif;
}

.btn-reset {
  background-color: #fff;
  color: #6B7280;
  border: 1px solid #D1D5DB;
}

.btn-reset:hover {
  background-color: #F9FAFB;
  border-color: #9CA3AF;
}

.btn-save {
  background-color: #3A506B;
  color: #fff;
}

.btn-save:hover {
  background-color: #3A506B;
}

.btn-save:active {
  background-color: #3A506B;
}

/* Card spacing */
.card {
  margin-bottom: 24px;
  background-color: #fff;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

/* Column Control Group */
.column-control-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.btn-manage-columns {
  padding: 6px 16px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  background-color: #fff;
  color: #455A64;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Poppins', sans-serif;
  white-space: nowrap;
}

.btn-manage-columns:hover {
  background-color: #F9FAFB;
  border-color: #9CA3AF;
}

/* Toggle Switch Styles */
.toggle-group {
  display: flex;
  gap: 24px;
  align-items: center;
}

.toggle-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.toggle-label {
  font-size: 12px;
  color: #6B7280;
  font-weight: 500;
  margin: 0;
  cursor: pointer;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  cursor: pointer;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #D1D5DB;
  transition: 0.3s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.toggle-switch input:checked + .toggle-slider {
  background-color: #3B82F6;
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(20px);
}

.toggle-switch input:focus + .toggle-slider {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.toggle-switch:hover .toggle-slider {
  background-color: #9CA3AF;
}

.toggle-switch input:checked:hover + .toggle-slider {
  background-color: #2563EB;
}
/* Tooltip styles - positioned beside icons (on the right) */
.tooltip-host {
  position: relative;
  display: inline-flex;
}

.tooltip-host::after {
  content: attr(data-tooltip);
  position: absolute;
  left: calc(100% + 8px);
  /* top: 50%; */
  transform: translateY(-50%);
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
</style>