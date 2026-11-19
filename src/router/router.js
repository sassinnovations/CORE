import { createRouter,createWebHistory } from "vue-router";
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
    SHOW_DOCUMENTS_PATH,TRANSACTION_REPORT_PATH,CUSTOMER_REPORT_PATH,PARTNERS_PATH} from '@/routepaths.js';
    import { logEvent } from "@/utils/LogsUtilities";

const routePathData = [RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,SHOW_DOCUMENTS_PATH,PARTNERS_PATH,TRANSACTION_REPORT_PATH, CUSTOMER_REPORT_PATH]
    // const reportPathData = [TRANSACTION_REPORT_PATH, CUSTOMER_REPORT_PATH];

const routes = [
    {
        path:'/dashboard',name:"Layout",component:()=>import('@/components/layout/Layout.vue'),
        children:[
            {
                path:'/dashboard',
                name:"Dashboard",
                component:()=>import('@/components/sidemenu/SuperSet.vue')
            },
            {
                path:'/partnerProcessHub/tradingPartners',
                name:"Partner Process Hub",
                component:()=>import('@/components/sidemenu/processes/NewProcesses.vue')
            },
            {
                path:'/users',
                name:'Users',
                component:()=>import('@/components/sidemenu/processes/NewProcesses.vue'),
            },
            // for child components of users
            // {
            //     path: '/users',
            //     name: 'Users',
            //     // component: () => import('@/components/sidemenu/processes/Processes.vue'),
            //     children: [
            //         {
            //             path: 'all-users',
            //             name: 'AllUsers',
            //             component: () => import('@/components/sidemenu/processes/Processes.vue')
            //         },
            //         {
            //             path: 'roles',
            //             name: 'Roles',
            //             component: () => import('@/components/sidemenu/userRoles.vue') ,// Update with the correct path to UserRoles.vue
            //             props: true
            //         }
            //     ]
            // },
            {
                path:'/partnerProcessHub/:processName',
                name:"partnerProcessHub.show",
                component:()=>import('@/components/sidemenu/processes/NewProcesses.vue'),
                beforeEnter: (to, from, next) => {
                    const exists = routePathData.some(routePath => routePath.split('/')[2] === to.params.processName);
                    if (!exists) {
                     next({ name: "Login", query: { pathMatch: to.path.split('/').slice(1).join('/') } });
                    } else {
                        next(); // Continue navigation
                    }
                },
            },
            {
                path:'/documents',
                name:"Documents",
                component:()=>import('@/components/sidemenu/processes/NewProcesses.vue'),
                beforeEnter: (to, from, next) => {
                    const exists = routePathData.some(routePath => routePath.split('/')[2] === to.params.documentsList);
                    if (!exists) {
                        next({ name: "Login", query: { pathMatch: to.path.split('/').slice(1).join('/') } });
                    } else {
                        next(); // Continue navigation
                    }
                },
            },
            {
                path:'/reports/:reportsList',
                name:"Reports",
                component:()=>import('@/components/sidemenu/Reports.vue'),
                beforeEnter: (to, from, next) => {
                    const exists = routePathData.some(routePath => routePath.split('/')[2] === to.params.reportsList);
                    if (!exists) {
                        next({ name: "Login", query: { pathMatch: to.path.split('/').slice(1).join('/') } });
                    } else {
                        next(); // Continue navigation
                    }
                },
            },
            {
                path:'/user-guide',
                name:"User Guide",
                component:()=>import('@/components/sidemenu/UserGuide.vue')
            },
            {
                path:'/incidents',
                name:"Incidents",
                component:()=>import('@/components/sidemenu/processes/NewProcesses.vue')
            },
            // {
            //     path:'/dynamicTesting',
            //     name:"Dynamic Testing",
            //     component:()=>import('@/components/sidemenu/DynamicTesting.vue')
            // },
            {
                path:'/mappings',
                name:"Mappings",
                component:()=>import('@/components/sidemenu/DynamicMapping.vue')
            },
            {
                path:'/new-mapping',
                name:"NewMapping",
                meta: { requiresAuth: true },
                component:()=>import('@/components/sidemenu/newMapping/NewMapping.vue')
            },
            {
                path:'/profile',
                name:"Profile Info",
                component:()=>import('@/components/sidemenu/MyProfile.vue')
            },
            {
                path:'/settings',
                name:"Settings",
                component:()=>import('@/components/sidemenu/Settings.vue')
            },
            {
                path: '/forbidden',
                redirect: { name: 'Login' },
              },
        ],
        meta:{
            requiresAuth:true
        }
    },
    {
        path:'/login',
        name:'Login',
        component:()=>import('@/components/login/Login.vue')
    },
    {
        path:'/forgot-password',
        name:'ForgotPassword',
        component:()=>import('@/components/login/ForgotPassword.vue')
    },
    // {
    //     path:'/reset-password',
    //     name:'ResetPassword',
    //     component:()=>import('@/components/login/ResetPassword.vue'),
    //     beforeEnter: (to, from, next) => {
    //         if (!sessionStorage.getItem('userID_info')) {
    //             next({ name: "ForgotPassword", query: { redirect: to.path.split('/').slice(1).join('/') } });
    //         } else {
    //             next(); // Continue navigation
    //         }
    //     },
    // },
    {
        path:'/reset-password',
        name:'ResetPassword',
        component:()=>import('@/components/login/ResetPassword.vue'),
        beforeEnter: (to, from, next) => {
            // only allow if OTP was verified
            if (!sessionStorage.getItem('otpVerified')) {
            return next({ name: "ForgotPassword" });
            }
            next();
        },
    },
    {
        path:'/:pathMatch(.*)*',
        // redirect: { name: 'Login' }, // Redirect to the 'Login' component
        redirect: '/login', // Redirect to the 'Login' component
    }
]

const router = createRouter({
    history:createWebHistory(),
    routes
})
router.beforeEach((to, from, next) => {
  const userInfo = localStorage.getItem('user_info');
  if (userInfo) {
    logEvent("Route Change", `Navigated to ${to.fullPath}`);
  }
  next();
});
router.beforeEach((to, from, next) => { 
    if(to.meta.requiresAuth && !localStorage.getItem('user_info')){   
        next({ name: 'Login', query: { redirect: to.fullPath } });
    }else {
        const userInfo = JSON.parse(localStorage.getItem('user_info'));
        const hasAccess = hasAccessToRoute(to, userInfo);
        if (!hasAccess) {
          next({ name: 'Dashboard' }); // or redirect to login page
        } else {
        next();
    }
}
})

function hasAccessToRoute(route, userInfo) {
    if (userInfo === undefined || userInfo===null) {
        return { name: 'Login' }; 
      }
    const routeName = route.name;
    const userScreens = userInfo.screens;

    if (route.path === '/new-mapping') {
      const access = (userScreens || {}).mappings;
      const allowed = typeof access === 'string'
        ? access !== 'NA'
        : !!(access && typeof access === 'object' && Object.keys(access).length > 0);
      if (!allowed) {
        console.error(`Access denied to New Mapping for user ${userInfo.username}`);
        return false;
      }
      return true;
    }
  
    if (route.params && route.params.processName) {
        const processName = route.params.processName;
        if (userScreens.processes && userScreens.processes[processName] === 'NA') {
          console.error(`Access denied to ${routeName} for user ${userInfo.username}`);
          return false;
        }
      } else if (route.params && route.params.reportsList) {
        const reportsList = route.params.reportsList;
        if (userScreens.reports && userScreens.reports[reportsList] === 'NA') {
          console.error(`Access denied to ${routeName} for user ${userInfo.username}`);
          return false;
        }
      } else if (routeName === 'Report.show') {
        const reportsList = route.params.reportsList;
        if (userScreens.reports && userScreens.reports[reportsList] === 'NA') {
          console.error(`Access denied to ${routeName} for user ${userInfo.username}`);
          return false;
        }
      } else if (typeof userScreens[routeName.toLowerCase()] === 'string' && userScreens[routeName.toLowerCase()] === 'NA') {
        console.error(`Access denied to ${routeName} for user ${userInfo.username}`);
        return false;
      } else if (typeof userScreens[routeName.toLowerCase()] === 'object' && !userScreens[routeName.toLowerCase()]) {
        console.error(`Access denied to ${routeName} for user ${userInfo.username}`);
        return false;
      }
  
    return true;
  }
export default router;