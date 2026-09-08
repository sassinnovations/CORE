import { defineStore } from 'pinia'
import axios from 'axios'
// import { encryptPwd } from '@/utils/crypto'
// import { logEvent } from '@/utils/LogsUtilities'
export const useProfileStore = defineStore('ProfileStore',{
    state:()=>({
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
    actions: {
        async loadData() {
            this.dataLoading = true;
            const headers = { 'Content-Type': 'text/plain' };
            const userInfo = JSON.parse(localStorage.getItem('user_info'));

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
            if (userInfo.roleType !== "SuperAdmin") {
                reqObj.OrgId = userInfo.organizationId;
                reqObj.OrgName = userInfo.organizationName;
            }
            try {
                const res = await axios.post(`${process.env.VUE_APP_UI_USER_SEARCH_URI}`,JSON.stringify(reqObj),{ headers });
                console.log('onload user search res', res);

                const userInfoString = JSON.parse(localStorage.getItem('user_info'));
                const orgId = userInfoString.organizationId;
                const username = userInfoString.username; // get username from sessionStorage
                console.log(orgId, username, 'orgId & username');

                // Filter by organization
                const filteredData = res.data.filter(item => item.organizationId == orgId);

                // Find the user record matching username
                const userRecord = filteredData.find(item => item.userId === username);
                console.log(userRecord,'userrecord')
                if (userRecord) {
                    this.data = [userRecord]; // store as array so your component bindings still work
                    console.log(this.data,'dddddddddddddddddddddd')
                } else {
                    console.warn('No matching user found for username:', username);
                    this.data = [];
                }

            } catch (error) {
                console.log('onload User search error', error);
            } finally {
                this.dataLoading = false;
            }
        },
        async updatedData(reqObj) {
            try {
                const headers = { "Content-Type": "text/plain" };
                const res = await axios.post(`${process.env.VUE_APP_UI_USER_EDIT_URI}`,JSON.stringify(reqObj),{ headers });
                console.log("Profile update success:", res.data);
                this.loadData()
                return res.data;
            } catch (error) {
                console.error("Profile update error:", error);
                throw error;
            }
        }
    
    }

})