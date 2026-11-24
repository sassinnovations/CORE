<template>
  <div v-if="route.path !== '/profile' && route.path !== '/user-guide' && route.path !== '/settings'" class="nav-bar navbar sticky-top flex-md-nowrap p-0">
    <div class="tabs-row">
      <!-- <button v-for="tab in tabs" :key="tab.name" @click="navigate(tab)" class="btn navigation-tabs"
        :class="[isActiveTab(tab) ? 'active-tab' : 'inactive-tab']">
        <div class="chip px-2 d-flex align-items-center">
          <img :src="tab.icon" alt="icon" class="icon" />
          <span class="tabname mx-2">{{ tab.name }}</span>
        </div>
      </button> -->
    <router-link  v-for="tab in tabs" :key="tab.name" :to="getTabRoute(tab)"  custom  v-slot="{ navigate, href }">
      <a :href="href" @click="navigate" class="navigation-tabs" :class="[isActiveTab(tab) ? 'active-tab' : 'inactive-tab']"  style="text-decoration: none;">
        <div class="chip px-2 d-flex align-items-center">
          <img :src="tab.icon" alt="icon" class="icon" />
          <span class="tabname mx-2">{{ tab.name }}</span>
        </div>
      </a>
    </router-link>
    </div>
  </div>
  <div v-else class="nav-bar sticky-top flex-md-nowrap p-0 d-flex align-items-center">
    <div class="w-2"><img src="@/assets/newIcons/backicon.png" class="backIcon" @click="backtodashboard"/></div>
   <span class="profile-heading">
  {{ route.path.startsWith('/user-guide') ? 'User Guide' : route.path.startsWith('/settings') ? 'Settings' : 'Profile Information' }}
</span>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted,defineEmits } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserInfoStore } from '@/store/userManagement/UserInfoStore';

const router = useRouter();
const route = useRoute();
const emit = defineEmits(['update-sidebar']);

const userStore = useUserInfoStore();

const activeTab = ref(route.path);
onMounted(() => {
  const savedUserInfo = JSON.parse(localStorage.getItem('user_info'));
  if (savedUserInfo) {
    userStore.storeUserInfo(savedUserInfo);
  }
  updateSidebarFromRoute(route.path);
});
const getTabRoute = (tab) => {
  
  if (tab.child && tab.child.length > 0) {
    return tab.child[0].route; // first accessible child
  }
  return tab.route;
};

// Full tab list
const allTabs = [
  { name: "Dashboard", route: "/dashboard", icon: require("@/assets/newIcons/dashboard.png"), key: "dashboard" },
  {
    name: "Partner Process Hub",
    route: "/partnerProcessHub/tradingPartners",
    icon: require("@/assets/newIcons/partnerProcessHub.png"),
    key: "processes",  // <-- add key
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
// Filter tabs based on access
const tabs = computed(() => {
  if (!userStore.userInfo) return [];

  return allTabs
    .map(tab => {
      // Filter children based on access
      const filteredChildren = tab.child
        ? tab.child.filter(child => userStore.hasSubAccess(tab.key, child.subKey))
        : null;

      // If parent route is inaccessible (e.g., Trading Partners NA), pick first accessible child route
      if (tab.child && filteredChildren.length > 0) {
        tab.route = filteredChildren[0].route; // make parent route point to first accessible child
      }

      tab.child = filteredChildren;

      return tab;
    })
    .filter(tab => {
      // Parent access is allowed AND either has children or no children at all
      const parentAllowed = userStore.hasAccess(tab.key);
      const hasVisibleChild = !tab.child || tab.child.length > 0;

      return parentAllowed && hasVisibleChild;
    });
});
// Determine active tab
const isActiveTab = (tab) => {
  if (tab.route === "/") return route.path === "/";
  if (tab.route === '/mappings' || tab.route === '/new-mapping') return route.path === tab.route;
  if (route.path.startsWith(tab.route)) return true;
  if (tab.child && tab.child.some(c => route.path.startsWith(c.route))) return true;
  return false;
};

// const navigate = (tab) => {
//   if (tab.disabled) return;

//   // if parent has children, push first accessible child
//   if (tab.child && tab.child.length > 0) {
//     const firstAccessibleChild = tab.child.find(c => userStore.hasSubAccess(tab.key, c.subKey));
//     if (firstAccessibleChild) {
//       router.push(firstAccessibleChild.route);
//       return;
//     }
//   }

//   // fallback to parent route
//   router.push(tab.route);
// };


// Update sidebar on route change
const updateSidebarFromRoute = (path) => {
  const parentTab = tabs.value.find(
    tab =>
      path === tab.route ||
      (tab.child && tab.child.some(child => path.startsWith(child.route)))
  );

  if (parentTab && parentTab.child) {
    emit("update-sidebar", parentTab.child.map(c => ({ title: c.title, route: c.route })));
  } else {
    emit("update-sidebar", []);
  }
};

watch(() => route.path, (newPath) => {
  activeTab.value = newPath;
  updateSidebarFromRoute(newPath);
});




const backtodashboard = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/dashboard'); // fallback page
  }
};

</script>
<style>
.nav-bar{
    height: 50px;
    width: 100%;
}
.icon{
    height: 30px;
    width: 30px;
}
.navigation-tabs{
    height: 100%;
    border: none;
    padding: 2px;
}
.navigation-tabs:focus, .navigation-tabs:active {
  outline: none;
  box-shadow: none;
  border: none;
}
.navigation-tabs:active {
  border-color: #CBD5E1 !important;
  background-color: #F8FCFF;
}
.navigation-tabs:hover {
  border: none;
  box-shadow: none;
  background-color: #EFF6FF;
  border-radius: 50px;
}
/* .tabs-row{
    padding: 6px 0px;
    background: #FFFFFF;
} */
.tabs-row {
  margin-left: 15px;
  display: flex;
  justify-content: flex-start; /* don’t push to the end */
  /* gap: 20px;  */
}

.active-tab {
  background: #F8FCFF;
  border-radius: 50px;
  border: 1px solid #CBD5E1;
  
}
.active-tab span{
color: #3A506B;
font-weight: 500;
font-size: 16px;
}
.active-tab, .active-tab:focus, .active-tab:active {
  background: #e0f2fe;
  border-radius: 50px;
  border:1px solid #CBD5E1 !important;
  font-weight: 500;
  font-size: 16px;
}
.inactive-tab, .inactive-tab span{
    /* background: #FFFFFF; */
    color: #455A64;
}
/* .btn:hover {
  outline: none;
  box-shadow: none;
  border-color: none;
} */
.active-tab {
  transition: border-color 0.1s ease-in-out 0.05s;
}
.tabname{
  font-size: 16px;
  font-weight: 400;

}
.backIcon{
  height: 40px;
  width: 40px;
}
.profile-heading{
  font-size: 16px;
  font-weight: 600;
  font-family: poppins;
}

</style>


