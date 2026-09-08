<template lang="">
  <div>
    <HeaderNew></HeaderNew>
    <div class="navbar-fixed w-100">
        <NavigationBar @update-sidebar="updateSidebar"></NavigationBar>
    </div>
    <div class="container-fluid main-container">
      <div class="row">
        <!-- Sidebar for Partner Process Hub -->
        <template v-if="route.path.startsWith('/partnerProcessHub')">
          <div class="col-md-2 col-lg-2" v-if="sidebarItems.length > 0">
            <sidemenuNew :items="sidebarItems" @update:showText="handleShowTextUpdate"/>
          </div>
        </template>

        <!-- Main content -->
        <div class="col-md-10 ms-sm-auto maincontentdiv" :class="mainContentClass">
          <div  v-if="route.path.startsWith('/partnerProcessHub')" class="d-flex justify-content-start gap-1 flex-wrap flex-md-nowrap align-items-center pt-2 pb-2 mb-0"
            :class="{'d-none': $route.name === 'Dashboard' || $route.name === 'Report.show' || $route.name === 'Profile Info' || $route.name === 'User Guide'}">
            <template v-for="(crumb, i) in getComponentName" :key="i">
              <span v-if="i > 0" class="bradcrum-seperator">/</span>
              <span v-if="i < getComponentName.length - 1" class="breadcrumb-item clickable" @click="handleBreadcrumbClick(crumb)">
                {{ crumb.label }}
              </span>
              <span v-else class="breadcrumb-item breadcrumb-current" style="text-decoration:underline">{{ crumb.label }}</span>
            </template>
          </div>
          <main>
            <router-view :key="$route.fullPath"/>
          </main>
        </div>
      </div>
    </div>
    <Footer class="d-flex align-items-center">
      <div class="mx-4 d-flex justify-content-end w-100">
        <span class="text-white text-font"> © archents Inc. All Rights Reserved</span>
      </div>
    </Footer>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { ref, computed, onMounted, provide } from 'vue';
import NavigationBar from '../sidemenu/NavigationBar.vue';
import HeaderNew from './HeaderNew.vue';
import sidemenuNew from '../sidemenu/sidemenuNew.vue';

const route = useRoute();
const router = useRouter();
const addClass = ref(false);
const isSideBarHide = ref(false);
provide('isShow', { addClass, toggelClass: () => (addClass.value = !addClass.value), isSideBarHide, toggelSideMenu: () => (isSideBarHide.value = !isSideBarHide.value) });

// ---------------- USER INFO ----------------
const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
const screens = userInfo?.screens || {};
const processAccess = screens?.processes || {};
// const hasDashboardAccess = screens?.dashboard !== 'NA';

// ---------------- PROCESS MAPPINGS ----------------
const processMap = [
  { key: 'partners', route: '/partnerProcessHub/tradingPartners', label: 'Trading Partners' },
  { key: 'source', route: '/partnerProcessHub/connections', label: 'Connections' },
  { key: 'manipulate', route: '/partnerProcessHub/dataHandling', label: 'Data Handling' },
  { key: 'translate', route: '/partnerProcessHub/transformations', label: 'Transformations' },
  { key: 'destination', route: '/partnerProcessHub/endpoints', label: 'Endpoints' },
];

// ---------------- GET FIRST ACCESSIBLE PROCESS ----------------
function getFirstAccessibleProcess() {
  const first = processMap.find(p => processAccess[p.key] && processAccess[p.key] !== 'NA');
  return first || null;
}

// ---------------- BREADCRUMBS ----------------
function formatBreadcrumbLabel(label) {
  if (!label) return '';
  return label.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, l => l.toUpperCase());
}

const getComponentName = computed(() => {
  const path = route.path;
  const crumbs = [];
  if (!path) return [];

  const segments = path.split('/').filter(Boolean);

  segments.forEach((seg, index) => {
    // Handle Partner Process Hub
    if (seg === 'partnerProcessHub') {
      const firstAccess = getFirstAccessibleProcess();
      if (!firstAccess) return; // nothing accessible

      crumbs.push({ label: 'Partner Process Hub', fullPath: firstAccess.route });

      // Add sub-route breadcrumb if accessible
      const subSeg = segments[index + 1];
      const subRoute = processMap.find(
        (p) => p.key === subSeg && processAccess[p.key] && processAccess[p.key] !== 'NA'
      );
      if (subRoute) {
        crumbs.push({ label: subRoute.label, fullPath: subRoute.route });
      }
      return;
    }

    // Default segment breadcrumb
    crumbs.push({
      label: formatBreadcrumbLabel(seg),
      fullPath: '/' + segments.slice(0, index + 1).join('/'),
    });
  });

  return crumbs;
});


// ---------------- REDIRECT TO FIRST ACCESSIBLE ----------------
onMounted(() => {
  if (route.path === '/partnerProcessHub') {
    const firstAccess = getFirstAccessibleProcess();
    if (firstAccess) router.replace(firstAccess.route);
  }
});

// ---------------- BREADCRUMB CLICK ----------------
const handleBreadcrumbClick = (crumb) => {
  if (crumb?.fullPath) router.push(crumb.fullPath);
};

// ---------------- SIDEBAR ----------------
const sidebarItems = ref([]);
const updateSidebar = (items) => (sidebarItems.value = items.map(i => i.title));

const isSidebarTextVisible = ref(true);
const handleShowTextUpdate = (val) => (isSidebarTextVisible.value = val);

const mainContentClass = computed(() => {
  if (route.path.startsWith('/partnerProcessHub') && sidebarItems.value.length > 0)
    return 'col-md-10 ms-sm-auto col-lg-10';
  else if (['Dashboard', 'Reports'].includes(getComponentName.value)) return 'col-lg-12 d-flex justify-content-center';
  else if (route.path.startsWith('/profile')) return 'col-md-12 ms-sm-auto p-0';
  else if (route.path.startsWith('/settings')) return 'col-md-12 ms-sm-auto p-0';
  else return 'col-md-12 ms-sm-auto';
});
</script>

<style scoped>
.navbar-fixed { position: fixed; z-index: 1000; background: #fff; }
.main-container { margin-top: 50px; height: calc(100vh - 139px); }
.slide-enter-active, .slide-leave-active { transition: opacity 1s, transform 1s; }
.slide-enter-from, .slide-leave-to { opacity: 0; transform: translateX(-30%); }
.wholecontentdiv { background: #CBD5E1; height: 80vh; }
.maincontentdiv { height: calc(100vh - 145px); background: #F1F5F9; }
.breadcrumb-item { color: #455A64; cursor: pointer; font-size: 14px; font-weight: 400; }
.bradcrum-seperator { color: #455A64; }
.breadcrumb-current { font-weight: 500; }
footer { background: #3A506B; height: 39px; }
.text-font { font-family: 'Poppins', sans-serif; font-size: 12px; font-weight: 400; }
</style>