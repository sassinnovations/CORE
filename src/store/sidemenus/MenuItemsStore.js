import {defineStore} from 'pinia'
export const useMenuItemsStore = defineStore('MenuItemsStore',{
    state:()=>({
        menuItems:[
            // {title:"Dashboard",route:'/',id:'dashboard-collapse',icons:"fa-solid fa-house", child:false},
            {title:"Processes",route:routePath.value,id:"process-collapse",icons:"fa-solid fa-code",
            child:[
              {title:'Receive Process',route:RECEIVE_PROCESS_PATH},
              {title:'Split Process',route:SPLIT_PROCESS_PATH},
              {title:'Route Process',route:ROUTE_PROCESS_PATH},
              {title:'Send Process',route:SEND_PROCESS_PATH}
            ]
            },
            {title:"Documents",route:'/documents',id:'documents-collapse',icons:"fa-solid fa-file",
            child:[
              {title:'Show Documents',route:'/show-documents'},
              {title:'Show Messages',route:'/show-messages'},
              {title:'Show EDI Documents',route:'/show-edi-documents'},
              {title:'Show Archive history',route:'/show-archive-history'},
              {title:'Show Partner visibilities',route:'/show-partner-visibilities'},
            ]
            },
            {title:"Reports",route:'/reports',id:'reports-collapse',icons:"fa-solid fa-chart-line", child:true},
            {title:"User Guide",route:'/user-guide',id:'user-guide-collapse',icons:"fa-solid fa-file-lines", child:true},
          ]
    }),
    getters:{
        getMenuItems:(state)=>{
            return state.menuItems
        },
    },
})