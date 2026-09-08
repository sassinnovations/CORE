import { defineStore } from 'pinia'
import axios from 'axios'
import { encryptPwd } from '@/utils/crypto'
import { logEvent } from '@/utils/LogsUtilities'
export const useUsersStore = defineStore('UsersStore',{
    state:()=>({
        columns:[
                // { title: 'User ID', value: 'userId',width:'', style: "text-wrap: nowrap" },
                { title: 'First Name', value: 'FirstName',width:'', style: "text-wrap: nowrap" },
                { title: 'Last Name', value: 'LastName',width:'', style: "text-wrap: nowrap" },
                { title: 'Email', value: 'email',width:'', style: "text-wrap: nowrap" },
                { title: 'Phone Number', value: 'phoneNumber',width:'', style: "text-wrap: nowrap" },
                { title: 'Organization Name', value: 'organizationName',width:'', style: "text-wrap: nowrap" },
                { title: 'Role Type', value: 'roleType',width:'', style: "text-wrap: nowrap" },
             ],
    data:[],    
    dataLoading:false
    }),
    getters:{
        getData:(state)=>{
            return state.data
        },
        getColumns:(state)=>{
            return state.columns
        },
        getDataLoad:(state)=>{
          return state.dataLoading
        }
    },
    actions:{
        async loadData() {
          // eslint-disable-next-line no-debugger
debugger;
  this.dataLoading = true;
  const headers = { 'Content-Type': 'text/plain' };
  const userInfo = JSON.parse(localStorage.getItem('user_info'));

  // ✅ Declare reqObj outside the if/else
  let reqObj = {
    Requester: userInfo.username,
    OrgId: "",
    OrgName: "",
    FirstName : "",
    LastName : "",
    email : "",
    phoneNumber : "",
    roleType : "",
  };

  // ✅ Set OrgId and OrgName only for non-Super Admin
  if (userInfo.roleType !== "SuperAdmin") {
    reqObj.OrgId = userInfo.organizationId;
    reqObj.OrgName = userInfo.organizationName;
  }

  try {
    const res = await axios.post(`${process.env.VUE_APP_UI_USER_SEARCH_URI}`,JSON.stringify(reqObj),{ headers });

    let length = this.data.length + 1 // initialize before mapping
      let sortedRecords = res.data.reverse();
    const data = sortedRecords.map(item => ({
      ...item,
      id: length++,
    }));

    console.log(data, 'user search data');
    if(res.data !== '') return this.data = data;
  } catch (error) {
    console.error('onload User search error', error);
  } finally {
    this.dataLoading = false;
  }
},

       async addNewData(newItem) {
  this.dataLoading = true;
  const headers = { 'Content-Type': 'text/plain' };
  const userInfo = JSON.parse(localStorage.getItem('user_info'));

  const reqObj = {
    FirstName: newItem.FirstName,
    LastName: newItem.LastName,
    userId: newItem.email,
    phoneNumber: newItem.phoneNumber,
    email: newItem.email,
    password: encryptPwd(newItem.password),
    organizationName: newItem.OrganizationName,
    createdBy: userInfo.username,
    organizationId: newItem.organizationId,
    roleType: newItem.roleType,
    screens: newItem.screens,
  };

  try {
    const res = await axios.post(process.env.VUE_APP_UI_USER_NEW_URI, JSON.stringify(reqObj), { headers });
    const message = res.data?.toString().trim() || '';

    if (message.startsWith('True:')) {
      return { success: true, message: message.replace('True:', '').trim() };
    } 
    else if (message.startsWith('False:')) {
      return { success: false, message: message.replace('False:', '').trim() };
    } 
    else {
      return { success: false, message: 'Unexpected server response.' };
    }
  } catch (error) {
    console.error('User add error', error);
    return { success: false, message: 'Network error occurred.' };
  } finally {
    this.dataLoading = false;
  }
}
,
        async updatedData(updatedItem){
            const userInfo = JSON.parse(localStorage.getItem('user_info'));
            const headers = { 'Content-Type': 'text/plain' };
            const reqObj = {     
                FirstName:updatedItem.FirstName,
                MiddleName: updatedItem.MiddleName,
                LastName: updatedItem.LastName,
                userId:updatedItem.userId,
                phoneNumber: updatedItem.phoneNumber,
                email: updatedItem.email,
                // password:updatedItem.password,
                password: encryptPwd(updatedItem.password),
                new_password: encryptPwd(updatedItem.new_password),
                conifrmPassword: encryptPwd(updatedItem.conifrmPassword),
                roleType:updatedItem.roleType,
                Address: {
                  Street: '',
                  City: '',
                  State: '',
                  Postal: '',
                  Country: '',
                  Landmark: ''
                },
                CompanyAddress: {
                  Street: '',
                  City: '',
                  State: '',
                  Postal: '',
                  Country: '',
                  Landmark: '',
                  CompanyName: ''
                },
                createdBy:updatedItem.createdBy,
                //  Append org createdby details
                modifiedBy: userInfo.username,
                organizationId: updatedItem.organizationId,
                organizationName: updatedItem.organizationName,
                screens:updatedItem.screens
              }
            try{
              const res = await axios.post(`${process.env.VUE_APP_UI_USER_EDIT_URI}`, JSON.stringify(reqObj), { headers })
              console.log('updated user res', res)
              logEvent('Update', `Updated User: ${reqObj.userId}`, reqObj);
              this.loadData()
            }catch(error){
              console.log('updated user error',error)
            }
        },
        async deleteData(deleteItems){
          console.log('update values',deleteItems)
          const headers = { 'Content-Type': 'text/plain' };
          const userInfo = JSON.parse(localStorage.getItem('user_info'));
          const reqObj = {
            "User":deleteItems.map(item=>({
              "userId":item.userId,
              //  Append org createdby details
              "deletedBy": userInfo.username,
            }))  
          }
          try{
            const res = await axios.post(`${process.env.VUE_APP_UI_USER_DELETE_URI}`, JSON.stringify(reqObj), { headers })
            console.log('Delete user res', res)
            const deletedRuleIds = reqObj.User.map(item => item.userId).join(', ');
            logEvent('Delete', `Deleted the user with userId(s): ${deletedRuleIds}`, reqObj.User);
            let length = this.data.length + 1
            const data = res.data.map(item => {
              return {
                ...item,
                id: length++,
              };
            });
            if (res.data !== '') return this.data = data; 
          }catch(error){
            console.log('delete user error',error)
          }
      },
      async filterData(filterDataReq){
   // eslint-disable-next-line no-debugger
      debugger;
        this.dataLoading = true
        const headers = {'Content-Type': 'text/plain'};
          const userInfo = JSON.parse(localStorage.getItem('user_info'));
         if(userInfo.roleType !== "SuperAdmin"){
            filterDataReq.OrgId = userInfo.organizationId;
            filterDataReq.OrgName = userInfo.organizationName
          }
        try{
          const res = await axios.post(`${process.env.VUE_APP_UI_USER_SEARCH_URI}`,JSON.stringify(filterDataReq),{headers})
          console.log('onfilter partner search res ',res)
          let length = this.data.length + 1
            const data = res.data.map(item => {
              return {
                ...item,
                id: length++
              };
            });
          if(res.data !== '') return this.data = data;
        }catch(error){
          console.log('onfilter partner search error',error)
        }finally {
          this.dataLoading = false; 
        }
      },
    },
})