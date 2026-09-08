<template>
  <div class="partner-sidebar">
    <ul>
      <!-- <li v-for="item in items" :key="item" @click="navigate(item)" class="sidebar-item" :class="{ active: isActive(item) }">
        <img :src="getIcon(item)" alt="icon" class="sidebar-icon" @click="showText = true" />
        <span v-if="showText">{{ item }}</span>
      </li> -->
      <li v-for="item in items" :key="item" class="sidebar-item" :class="{ active: isActive(item) }">
        <router-link :to="getRoute(item)" custom  v-slot="{ href, navigate }" >
          <a :href="href" @click="navigate" class="sidebar-link"  style="display: flex; align-items: center; gap: 12px; text-decoration: none;">
            <img :src="getIcon(item)" class="sidebar-icon" />
            <span v-if="showText">{{ item }}</span>
          </a>
        </router-link>
      </li>

    </ul>
  </div>
</template>

<script setup>
import { ref, watch, defineEmits, defineProps } from 'vue';
import {  useRoute } from 'vue-router';

defineProps({
  items: Array
});
const emit = defineEmits(['update:showText']);

const showText = ref(true);
// const iconRefs = ref([]);
// const router = useRouter();
const route = useRoute();

// Navigate to item route
// const navigate = (item) => {
//   const tab = tabs.find(t => t.child && t.child.find(c => c.title === item));
//   if (tab && tab.child) {
//     const route = tab.child.find(c => c.title === item).route;
//     router.push(route);
//   }
// };
const getRoute = (item) => {
  const tab = tabs.find(t => t.child && t.child.find(c => c.title === item));
  return tab?.child?.find(c => c.title === item)?.route || "/";
};

// Check active
const isActive = (item) => {
  const tab = tabs.find(t => t.child && t.child.find(c => c.title === item));
  if (tab && tab.child) {
    const child = tab.child.find(c => c.title === item);
    return route.path === child.route;
  }
  return false;
};

// Tabs array (same as NavigationBar)
const tabs = [
  { name: "Dashboard",route: "/dashboard",icon:require("@/assets/newIcons/dashboard.png")},
  // { name: "Partner Process Hub",route: "/partnerProcessHub/tradingPartners",icon:require("@/assets/newIcons/Frame.png") },
  {
    name: "Partner Process Hub",
    route: "/partnerProcessHub/tradingPartners",
    icon: require("@/assets/newIcons/partnerProcessHub.png"),
    child: [
      { title: "Trading Partners", route: "/partnerProcessHub/tradingPartners",sideBaricon: require("@/assets/newIcons/tradingPartners.png") },
      { title: "Connections", route: "/partnerProcessHub/connections",sideBaricon: require("@/assets/newIcons/connections.png") },
      { title: "Data Handling", route: "/partnerProcessHub/dataHandling",sideBaricon: require("@/assets/newIcons/dataHandling.png") },
      { title: "Transformations", route: "/partnerProcessHub/transformations",sideBaricon: require("@/assets/newIcons/transformations.png") },
      { title: "Endpoints", route: "/partnerProcessHub/endpoints",sideBaricon: require("@/assets/newIcons/endpoint.png") },
    ],
  },
  { name: "Documents",route: "/documents", icon:require("@/assets/newIcons/documents.png") },
  { name: "Mappings",route: "/mappings", icon:require("@/assets/newIcons/mapping.png") },
  // { name: "Reports",route: "/reports", icon:require("@/assets/newIcons/Frame.png")},
  {
    name: "Reports",
    route: "/reports/transactionReport",
    icon: require("@/assets/newIcons/reports.png"),
    // child: [
    //   { title: "Transaction Report", route: "/reports/transactionReport",sideBaricon: require("@/assets/newIcons/tradingPartners.png") },
    //   { title: "Customer Report", route: "/reports/customerReport",sideBaricon: require("@/assets/newIcons/tradingPartners.png") },
    // ],
  },
  { name: "Incidents",route: "/incidents", icon:require("@/assets/newIcons/incidents.png") },
  { name: "Users",route: "/users", icon:require("@/assets/newIcons/users.png"),},
];


const getIcon = (item) => {
  const tab = tabs.find(t => t.child && t.child.find(c => c.title === item));
  if (tab && tab.child) {
    return tab.child.find(c => c.title === item).sideBaricon || '';
  }
  return '';
};

watch(showText, (val) => emit('update:showText', val));
</script>
<style>
/* Link inside sidebar item */
.sidebar-item a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  font-family: 'Segoe UI', sans-serif;
  font-weight: 400;
  font-size: 14px;
  color: #455A64;
  text-decoration: none;
  transition: background 0.2s ease;
}

/* Icon size */
.sidebar-icon {
  width: 27px;
  height: 27px;
  transition: transform 0.2s ease, filter 0.2s ease;
}

/* Hover state */
.sidebar-item:hover {
  background: #EFF6FF;
  border-radius: 8px;
}
/* Sidebar container */
.partner-sidebar {
  background: #fff;
  padding: 10px 0;
}

/* UL reset */
.partner-sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

/* Active state */
.sidebar-item.active {
  background: #e0f2fe;       /* light blue */
  border-radius: 8px;
}

.sidebar-item.active a {
  color: #3A506B;
  font-weight: 600;
}

</style>
