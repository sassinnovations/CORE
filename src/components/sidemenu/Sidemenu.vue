<template lang="">
     <nav id="sidebarMenu" class="col-md-3 col-lg-2 d-md-block bg-body-tertiary sidebar collapse pt-0" :class="{'show':addClass,'w-5':isSideBarHide}">
      <div class="position-sticky pt-0 sidebar-sticky my-4">
        <ul class="nav flex-column padding-bottom" :class="{'whole-ul':isSideBarHide}">
          <!-- <li  class="nav-item" :class="{'navItem' : isSideBarHide}">
            <router-link to="/" class="nav-link d-flex" :class="{'navLink' : isSideBarHide}" @mouseover="showTooltip($event, 'Dashboard')"
            @mouseleave="hideTooltip()" @click="toggleSubMenu()" exact-active-class="active-link">
               <img  alt="" src="@/assets/integration-img-icons/navmenu_db.png"  class="dashboard-img">
               <-- Dashboard --
               <span :class="{'d-none' : isSideBarHide}">Dashboard</span>
               <span v-if="tooltip.show && isSideBarHide && tooltip.text === 'Dashboard'" class="custom-tooltip">
                {{ tooltip.text }}
              </span>
            </router-link>
          </li>
          <li  class="nav-item" :class="{'navItem' : isSideBarHide}">
            <router-link to="/partners" class="nav-link d-flex " :class="{'navLink' : isSideBarHide}" 
            @mouseover="showTooltip($event, 'Partners')" @mouseleave="hideTooltip()" 
            @click="toggleSubMenu()" exact-active-class="active-link">              
              <img  alt="" src="@/assets/integration-img-icons/navmenu_partners.png" class="partners-img">
               <span :class="{'d-none' : isSideBarHide}">Partners</span>
              <span v-if="tooltip.show && isSideBarHide && tooltip.text === 'Partners'" class="custom-tooltip">
                {{ tooltip.text }}
              </span>
            </router-link>
          </li> -->
          <li class="nav-item"  v-for="menuItem in filteredMenuItems" :key="menuItem.id" :class="{'navItem' : isSideBarHide, 'active-link': hasActiveChild(menuItem)}">
            <router-link :to="menuItem.route" class="nav-link d-flex" :class="[{'navLink' : isSideBarHide}, menuItem.child && !isSideBarHide ? 'btn-toggle' : '', !routePath ? 'route-null' : '']" 
             data-bs-toggle="collapse" @mouseover="showTooltip($event, menuItem.title)" @mouseleave="hideTooltip()"
             :data-bs-target="menuItem.child ? `#${(menuItem.id)}` : null" @click="menuItem.child ? toggleSubMenu((menuItem.id)) : $router.push(menuItem.route)" >
             <img  alt="" :src="menuItem.icons">
              <span :class="{'d-none' : isSideBarHide}">{{menuItem.title}}</span>
              <span v-if="tooltip.show && isSideBarHide && tooltip.text === menuItem.title" class="custom-tooltip" :style="{ top: tooltip.y + 'px', left: tooltip.x + 'px' }">
                {{ tooltip.text }}
              </span>
            </router-link>  
            <template v-if="menuItem.finalSubscreens && !isSideBarHide">           
              <div class="collapse" :id="menuItem.id">
                  <ul class="btn-toggle-nav list-unstyled fw-normal pb-1 small">
                      <li v-for="(value,key) in menuItem.finalSubscreens" :key="key">
                        <router-link :to="'/' + menuItem.screenName + '/' + key" class="link-body-emphasis d-inline-flex text-decoration-none rounded router-link" exact-active-class="active-child-link">
                          {{titleCase(key)}}
                        </router-link>
                      </li>
                    </ul>
              </div>
            </template>
            <template v-if="menuItem.finalSubscreens && isSideBarHide">           
              <div class="collapse collapsedProduct" :id="menuItem.id" :class="{ show: currentSubMenu === menuItem.id }">
                  <ul class="btn-toggle-nav list-unstyled fw-normal pb-1 small">
                      <li v-for="(value,key) in menuItem.finalSubscreens" :key="key" class="collapse-style m-1">
                        <div><router-link :to="'/' + menuItem.screenName + '/' + key" class="itemslist" @click="toggleSubMenu()" exact-active-class="active-child-link">
                          {{key}}
                        </router-link></div>
                      </li>
                    </ul>
              </div>
            </template>
          </li>
         
          <!-- <li  class="nav-item" :class="{'navItem' : isSideBarHide}">
            <router-link to="/users" class="nav-link d-flex" :class="{'navLink' : isSideBarHide}" @click="toggleSubMenu()" exact-active-class="active-link"
              @mouseover="showTooltip($event, 'Users')" @mouseleave="hideTooltip()">
              <img  alt="" src="@/assets/integration-img-icons/navmenu_users.png">
               Users
               <span :class="{'d-none' : isSideBarHide}">Users</span>
               <span v-if="tooltip.show && isSideBarHide && tooltip.text === 'Users'" class="custom-tooltip">
                {{ tooltip.text }}
              </span>
            </router-link>
          </li> -->
          <!-- <li  class="nav-item" :class="{'navItem' : isSideBarHide}">
            <router-link to="/incidents" class="nav-link d-flex" :class="{'navLink' : isSideBarHide}" @click="toggleSubMenu()" exact-active-class="active-link"
              @mouseover="showTooltip($event, 'Incidents')" @mouseleave="hideTooltip()">
              <img  alt="" src="@/assets/integration-img-icons/navmenu_incidents.png"  class="incidents-img">
               <span :class="{'d-none' : isSideBarHide}">Incidents</span>
               <span v-if="tooltip.show && isSideBarHide && tooltip.text === 'Incidents'" class="custom-tooltip">
                {{ tooltip.text }}
              </span>
            </router-link>
          </li> -->
          <!-- <li  class="nav-item" :class="{'navItem' : isSideBarHide}">
            <router-link to="/dynamicTesting" class="nav-link d-flex" :class="{'navLink' : isSideBarHide}" @click="toggleSubMenu()" exact-active-class="active-link"
             @mouseover="showTooltip($event, 'Dynamic Testing')" @mouseleave="hideTooltip()">
              <img  alt="" src="@/assets/integration-img-icons/navmenu_userguide.png">
               <span :class="{'d-none' : isSideBarHide}">Dynamic Testing</span>
               <span v-if="tooltip.show && isSideBarHide && tooltip.text === 'Dynamic Testing'" class="custom-tooltip">
                {{ tooltip.text }}
              </span>
            </router-link>
          </li> -->
          <!-- <li  class="nav-item" :class="{'navItem' : isSideBarHide}">
            <router-link to="/dynamicMapping" class="nav-link d-flex" :class="{'navLink' : isSideBarHide}" @click="toggleSubMenu()" exact-active-class="active-link"
             @mouseover="showTooltip($event, 'Dynamic Mapping')" @mouseleave="hideTooltip()">
              <img  alt="" src="@/assets/integration-img-icons/navmenu_userguide.png">
               <span :class="{'d-none' : isSideBarHide}">Dynamic Mapping</span>
               <span v-if="tooltip.show && isSideBarHide && tooltip.text === 'Dynamic Mapping'" class="custom-tooltip">
                {{ tooltip.text }}
              </span>
            </router-link>
          </li> -->
          <!-- <li  class="nav-item" :class="{'navItem' : isSideBarHide}">
            <router-link to="/user-guide" class="nav-link d-flex" :class="{'navLink' : isSideBarHide}" @click="toggleSubMenu()" exact-active-class="active-link"
            @mouseover="showTooltip($event, 'User Guide')" @mouseleave="hideTooltip()">
              <img  alt="" src="@/assets/integration-img-icons/navmenu_user-guide.png">
               <-- User Guide --
               <span :class="{'d-none' : isSideBarHide}">User Guide</span>
               <span v-if="tooltip.show && isSideBarHide && tooltip.text === 'User Guide'" class="custom-tooltip">
                {{ tooltip.text }}
              </span>
            </router-link>
          </li> -->
        </ul>
      </div>
    </nav>
</template>
<script setup>
/* add icons to the library */
import { inject,ref,watch,computed } from 'vue'
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
  SHOW_DOCUMENTS_PATH,TRANSACTION_REPORT_PATH,CUSTOMER_REPORT_PATH,SUBMIT_FILE_PATH} from '@/routepaths.js';
import {useRoute} from 'vue-router'
// import { useUserInfoStore } from '../../store/userManagement/UserInfoStore';
// const store = useUserInfoStore();
const route = ref(useRoute())
const routePath = ref('')
watch(
  () => route.value.path,
  (value) => {
    routePath.value = value.includes('/processes') ? value : null;
  }
);

const titleCase = (str) => {
  return str.replace(/([A-Z])/g, ' $1').replace(/\w\S*/g, (txt) => {
    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
  }).trim();
};
const {addClass,isSideBarHide} = inject('isShow')

const menuItems = ref([
  {title:"Dashboard",route:'/',id:'dashboard-collapse',icons:require("@/assets/integration-img-icons/navmenu_db.png"), child:false},
  {title:"Partners",route:'/partners',id:'partners-collapse',icons:require("@/assets/integration-img-icons/navmenu_partners.png"), child:false},

  {title:"Processes",route:routePath.value,id:"process-collapse",icons:require("@/assets/integration-img-icons/navmenu_process.png"),screenName: 'processes',
  child:[
    {title:'source',route:RECEIVE_PROCESS_PATH},
    {title:'manipulate',route:SPLIT_PROCESS_PATH},
    {title:'translate',route:ROUTE_PROCESS_PATH},
    {title:'destination',route:SEND_PROCESS_PATH}
  ]
  },
  {title:"Documents",route:'/documents/',id:'documents-collapse',icons:require("@/assets/integration-img-icons/navmenu_docuemnts.png"),screenName: 'documents',
  child:[
    {title:'showDocuments',route:SHOW_DOCUMENTS_PATH},
    {title:'submitFile',route:SUBMIT_FILE_PATH},
  ]
  },
  {title:"Reports",route:'/reports',id:'reports-collapse',icons:require("@/assets/integration-img-icons/navmenu_reports.png"),screenName: 'reports',
  child:[
    {title:'transactionReport',route:TRANSACTION_REPORT_PATH},
    {title:'customerReport',route:CUSTOMER_REPORT_PATH},
  ]
},
// {title:"Users",route:'/users',id:'users',icons:require("@/assets/integration-img-icons/navmenu_users.png"),screenName: 'users',
//   child:[
//     {title:'all-users',route:REGISTER_USER_PATH},
//     {title:'Roles',route:ROLES_PATH},
//   ]
// },
{title:"Users",route:'/users',id:'users',icons:require("@/assets/integration-img-icons/navmenu_users.png"), child:false},
{title:"DynamicMapping",route:'/dynamicMapping',id:'dynamicmapping',icons:require("@/assets/integration-img-icons/navmenu_userguide.png"), child:false},
{title:"Incidents",route:'/incidents',id:'incidents-collapse',icons:require("@/assets/integration-img-icons/navmenu_incidents.png"), child:false},
{title:"User Guide",route:'/user-guide',id:'user-guide-collapse',icons:require("@/assets/integration-img-icons/navmenu_user-guide.png"),screenName: 'userguide', child:false},

]);
console.log('menuItem.child:', menuItems.value.child);
const currentSubMenu = ref(null);

const toggleSubMenu = (menuId) => {
  // currentSubMenu.value = (currentSubMenu.value === menuId) ? null : menuId;
  if (currentSubMenu.value === menuId) {
    currentSubMenu.value = null;  // If the clicked submenu is already open, close it
  } else {
    currentSubMenu.value = menuId;  // Close any previously opened submenu
  }
  console.log(currentSubMenu.value, 'currentSubMenu');  // For debugging
};

const hasActiveChild = (menuItem) => {
  const currentPath = route.value.path;
  // If the menuItem has children, check if any child route matches
  if (menuItem.child && menuItem.child.length > 0) {
    console.log(menuItem.child, 'Checking child routes');
    return menuItem.child.some(childItem => currentPath.startsWith(childItem.route));
  }
  // For menu items without children, check if the current path matches the menuItem route
  console.log(menuItem.route, 'Checking main menu item');
  return currentPath === menuItem.route;
};

const tooltip = ref({
  show: false,
  text: '',
});

function hasAccess(screens, menuItem) {
  const screenName = menuItem.screenName || menuItem.title.toLowerCase();
  const access = screens[screenName];
  console.log(screens,'ssssssss');
  console.log(screens.dynamicmapping,'dddddddddm');
  if (typeof access === 'string') {
    return access.includes('Read');
  } else if (typeof access === 'object') {
    const accessibleSubmenus = {};
    for (const key in access) {
      if (access[key].includes('Read')) {
        accessibleSubmenus[key] = menuItem.child.find((submenu) => submenu.title === key);
      }
    }
    return Object.keys(accessibleSubmenus).length > 0 ? accessibleSubmenus : null;
  } else {
    return false;
  }
}

const filteredMenuItems = computed(() => {
  const userInfo = JSON.parse(localStorage.getItem('user_info'));
  if (!userInfo || !userInfo.screens) {
    return [];
  }
  return menuItems.value.map((menuItem) => {
    if (menuItem.child) {
      const accessibleSubmenus = {};
      menuItem.child.forEach((submenu) => {
        const screenName = submenu.title.toLowerCase();
        if (menuItem.screenName === 'documents' || menuItem.screenName === 'reports') {
          if (userInfo.screens[menuItem.screenName][submenu.title] && userInfo.screens[menuItem.screenName][submenu.title].includes('Read')) {
            accessibleSubmenus[submenu.title] = submenu;
          }
        } else {
          if (userInfo.screens[menuItem.screenName] && userInfo.screens[menuItem.screenName][screenName] && userInfo.screens[menuItem.screenName][screenName].includes('Read')) {
            accessibleSubmenus[submenu.title] = submenu;
          }
        }
      });
      if (Object.keys(accessibleSubmenus).length === 0) {
        return null; // Hide the entire screen if no subscreens are accessible
      }
      return { ...menuItem, finalSubscreens: Object.fromEntries(Object.entries(accessibleSubmenus).sort((a, b) => menuItem.child.findIndex((submenu) => submenu.title === a[0]) - menuItem.child.findIndex((submenu) => submenu.title === b[0]))) };
    } else {
      const hasAccessValue = hasAccess(userInfo.screens, menuItem);
      return hasAccessValue !== null && hasAccessValue !== false ? menuItem : null;
    }
  }).filter(Boolean);
});

const showTooltip = (event, text) => {
  tooltip.value.show = true;
  tooltip.value.text = text;
};

const hideTooltip = () => {
  tooltip.value.show = false;
  tooltip.value.text = '';
};
</script>
<style scoped>
    .dashboard-img{
      width: 20px !important;
      height: 20px !important;
    }
    .partners-img{
      width: 28px !important;
      height: 28px !important;
    }
    .incidents-img{
      width: 27px !important;
      height: 26px !important;
    }
/*
 * Sidebar
 */
#sidebarMenu .pt-6{
    padding-top: 4rem!important;
}
.sidebar {  
  /* position: relative; */
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 100;
  padding: 15px 0 0; 
  position: sticky;
  height: 100vh;
  /* width: 15%; */
  /* width: 215px; */
}
@media (max-width: 767.98px) {
  .sidebar {
    top: 3rem;
    position: absolute;
    /* width: auto; */
    width: 215px;
  }
  .w-5{
  width: auto !important;
}
}
@media (min-width: 768px)and(max-width: 991.98px){
  .sidebar {
    width: 25%;
  }
}
@media (min-width: 1290px){
  .sidebar {
    width: 215px;
  }
}
.sidebar-sticky {
  height: calc(92vh);
  /* height: 95vh; */
  overflow-x: hidden;
  overflow-y: auto; 
}
.sidebar .nav-link {
  font-weight: 500;
  color: #333;
}
.router-link-active.router-link-exact-active{
  color: #2470dc;
}
.router-link-active.router-link-exact-active.route-null{
  color: var(--white-color);
}
.sidebar-heading {
  font-size: .75rem;
}
.bg-body-tertiary {
    background-color: var(--blue-secondary) !important;
}
.dropdown-toggle { outline: 0; }
/* .btn-toggle {
  font-weight: 600;
  color: #000;
  background-color: transparent;
}
.btn-toggle:hover,
.btn-toggle:focus {
  background-color: #f8f9fa;
} */
.sidebar .nav-item{
  position: relative;
  border-radius: 20px;
}
.btn-toggle::after {
  width: 1.25em;
  line-height: 0;
  /* content: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='rgba%280,0,0,.5%29' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M5 14l6-6-6-6'/%3e%3c/svg%3e"); */
  content: '';
  background-image: url("@/assets/integration-img-icons/chevron-right.png");
  transition: transform .35s ease;
  transform-origin: .5em 50%;
  position: absolute;
  top: 8px;
  right: 10%;
  background-size: contain;
  display: inline-block;
  height: 1.5em;
  background-repeat: no-repeat;
}
.btn-toggle[aria-expanded="true"]::after {
  /* content: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='rgba%280,0,0,.5%29' stroke-linecap='evenodd' stroke-linejoin='round' stroke-width='1' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e"); */
  background-image: url("@/assets/integration-img-icons/chevron-down.png");
  background-size: contain;
  display: inline-block;
  height: 1.5em;
  background-repeat: no-repeat;
}
.btn-toggle-nav .router-link {
  /* padding: .1875rem .5rem;
  margin-top: .125rem;
  margin-left: 1.25rem; */
  margin: 2% 28%;
  padding: 5px ;
}
.btn-toggle-nav .router-link:hover,
.btn-toggle-nav .router-link:focus {
  background-color: var(--blue-secondary);
}
.link-body-emphasis {
    color: var(--white-color);
    /* border: 1px solid var(--blue-secondary); */
    width: 140px;
    font-family: 'Raleway-Medium';
}
.d-none{
  display: none !important;
}
.router-link-active.router-link-exact-active.router-link{
  background-color: var(--blue-secondary);
  color: var(--white-color);
}
.w-5{
  /* width: 5%; */
  width: 60px;
}
.icon-chevron-right{
  position:absolute;
  left:22%;
  top:10px;
  z-index:99999;
}
.icon-chevron-left{
  position:absolute;
  right:5%;
  top:10px;
  z-index:99999;
}
.nav-item{
  width: 212px;
}
.nav-item img{
  width:24px;
  height:24px;
  transition: transform 0.2s ease, filter 0.2s ease;
}

/* Icon hover effect */
.nav-item:hover img {
  transform: scale(1.15);
  filter: brightness(1.2);
}
.nav-item span{
  font-family: 'Raleway-Medium';
  color:var(--white-color);
  margin: 0 10px;
}
/* .nav-item:not(:first-child){
  margin: 15px 0;
} */
.nav-item{
  margin: 15px 0;
}
.collapsedProduct{
  position: absolute;
  left: 32px;
  top: 26px;
  z-index: 99;
  padding: 5px 10px;
  transform: translate(-2px, 5px);
  background: var(--blue-secondary) !important;;
  box-shadow: 0px 1px 8px rgba(0, 0, 0, 0.1607843137);
  border-radius: 8px;
  opacity: 1;
}
.itemslist{
  text-decoration: none;
  color: #fff;
  font-size: 16px;
  font-weight: 400;
}
.whole-ul{
  position: fixed;
}

.navItem {
    position: relative;
    width: 60px;
}
.collapse-style{
  width: max-content;
}

  /* .navLink:hover::after {
    content: attr(title);
    position: absolute;
    left: 100%;
    transform: translateX(-50%);
    padding: 0.5rem;
    background-color:var(--blue-secondary) !important;
    color: #fff;
    font-size: 0.75rem;
    border-radius: 4px;
    white-space: nowrap;
    z-index: 999;
  } */
  .custom-tooltip {
    position: absolute;
    left: 90%;
    /* transform: translateX(-50%); */
    padding: 0.5rem;
    background-color:var(--blue-secondary) !important;
    color: #fff;
    font-size: 0.75rem;
    border-radius: 4px;
    white-space: nowrap;
    z-index: 999;
  }
  .active-link {
  background-color: #235497; 
  color: #fff; 
  box-shadow: 0 0 1rem rgba(75, 185, 291, 0.911),
              0 0 1rem rgba(75, 185, 291, 0.911);
  border-radius: 20px;
}
.active-child-link {
    background-color:  var(--blue-secondary); /* Change this to your preferred highlight color */
    color: #fff; /* Change this to your preferred text color */
}
/* .router-link-active.router-link-exact-active[data-v-321cbaa2] {
    color: #fff !important;
} */
.nav-item:hover {
  background-color: #235497;
  cursor: pointer; 
  box-shadow: 0 0 1rem rgba(75, 185, 291, 0.911); 

}

.nav-item:hover span {
  color: #fff; /* Text color on hover */
}

</style>