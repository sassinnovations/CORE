import { defineStore } from 'pinia'
import axios from 'axios'
import { logEvent } from '@/utils/LogsUtilities';

export const usePartnersStore = defineStore('PartnersStore',{
    state:()=>({
        columns:[
                { title: 'Partner', value: 'PartnerName',width:'', style: "text-wrap: nowrap" },
                { title: 'Phone Number', value: 'phoneNumber',width:'', style: "text-wrap: nowrap" },
                { title: 'Email', value: 'email',width:'', style: "text-wrap: nowrap" },
                { title: 'GS ID', value: 'partner_GSId',width:'', style: "text-wrap: nowrap" },
                { title: 'Address', value: 'address',width:'', style: "text-wrap: nowrap" },  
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

        // ✅ Declare once outside the if/else
        let reqObj = {
          PartnerName: "",
          partner_GSId: "",
          address: "",
          phoneNumber: "",
          email: "",
          createdBy: "",
          modifiedBy: "",
          organizationId: "",
          organizationName: "",
        };

        // ✅ Modify only if not Super Admin
        if (userInfo.roleType !== "SuperAdmin") {
          reqObj.organizationId = userInfo.organizationId;
          reqObj.organizationName = userInfo.organizationName;
        }

        try {
          const res = await axios.post(`${process.env.VUE_APP_PARTNER_SEARCH_URI}`,JSON.stringify(reqObj),{ headers });
          console.log("onload Partner search res", res);

          let length = 1; // ✅ initialize before mapping
          let sortedRecords = res.data.reverse();
          const data = sortedRecords.map(item => ({
            ...item,
            id: length++,
          }));

          if(res.data!=='')
            return this.data = data;
          
        } catch (error) {
          console.error("onload Partner search error", error);
        } finally {
          this.dataLoading = false;
        }
      },

      async filterData(filterDataReq){
        // eslint-disable-next-line no-debugger
      debugger;
        this.dataLoading = true
        const headers = {'Content-Type': 'text/plain'};
          const userInfo = JSON.parse(localStorage.getItem('user_info'));
          if (userInfo.roleType === "SuperAdmin") {
            filterDataReq.organizationId = "";
            filterDataReq.organizationName = "";
          }
        try{
          const res = await axios.post(`${process.env.VUE_APP_PARTNER_SEARCH_URI}`,JSON.stringify(filterDataReq),{headers})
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
      async addNewData(newItem) {
        this.dataLoading = true;
        const headers = { 'Content-Type': 'text/plain' };
        const userInfo = JSON.parse(localStorage.getItem('user_info'));

        const reqObj = {
          PartnerName: newItem.PartnerName,
          partner_GSId: newItem.partner_GSId,
          address: {
            Street: newItem.address,
            City: newItem.city,
            State: newItem.state,
            Postal: newItem.pincode,
            Country: newItem.country,
            Landmark: newItem.landmark
          },
          phoneNumber: newItem.phoneNumber,
          email: newItem.email,
          createdBy: userInfo.username,
          organizationId: userInfo.organizationId,
          organizationName: userInfo.organizationName
        };

        try {
          const res = await axios.post(process.env.VUE_APP_PARTNER_NEW_URI, JSON.stringify(reqObj), { headers });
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
          console.error('Partner add error', error);
          return { success: false, message: 'Network error occurred.' };
        } finally {
          this.dataLoading = false;
        }
      },
      async importaddNewData(newItem) {
        this.dataLoading = true;
        const headers = { 'Content-Type': 'text/plain' };
        const userInfo = JSON.parse(localStorage.getItem('user_info'));

        const reqObj = {
          PartnerName: newItem.PartnerName,
          partner_GSId: newItem.partner_GSId,
          address: newItem.address,
          phoneNumber: newItem.phoneNumber,
          email: newItem.email,
          createdBy: userInfo.username,
          organizationId: userInfo.organizationId,
          organizationName: userInfo.organizationName
        };

        try {
          const res = await axios.post(process.env.VUE_APP_PARTNER_NEW_URI, JSON.stringify(reqObj), { headers });
          let message = res.data?.toString().trim() || '';

          if (message.toLowerCase().startsWith('true:')) {
            // Remove all occurrences of "True:" (case-insensitive) and trim
            message = message.replace(/^true:\s*/i, '').trim();
            return { success: true, message: message };
          } 
          else if (message.toLowerCase().startsWith('false:')) {
            // Remove all occurrences of "False:" (case-insensitive) and trim
            message = message.replace(/^false:\s*/i, '').trim();
            // Also remove any remaining "False:" occurrences in the message (in case there are multiple)
            message = message.replace(/false:\s*/gi, '').trim();
            return { success: false, message: message };
          } 
          else {
            return { success: false, message: 'Unexpected server response.' };
          }
        } catch (error) {
          console.error('Partner add error', error);
          return { success: false, message: 'Network error occurred.' };
        } finally {
          this.dataLoading = false;
        }
      },
      async updatedData(updatedItem){
        // eslint-disable-next-line no-debugger
      debugger;
          const headers = { 'Content-Type': 'text/plain' };
          const userInfo = JSON.parse(localStorage.getItem('user_info'));
          
          // Use original values for email and partner_GSId (to identify the record)
          // Use new values for newEmail and new_partner_GSId (the updated values)
          const originalEmail = updatedItem.originalEmail || updatedItem.email;
          const originalPartnerGSId = updatedItem.originalPartnerGSId || updatedItem.partner_GSId;
          
          // Check if email or partner_GSId has been changed
          const newEmail = updatedItem.email !== originalEmail ? updatedItem.email : '';
          const newPartnerGSId = updatedItem.partner_GSId !== originalPartnerGSId ? updatedItem.partner_GSId : '';
          
          const reqObj = {           
              PartnerName:updatedItem.PartnerName,
              partner_GSId: originalPartnerGSId,
              address:updatedItem.address,
              phoneNumber: updatedItem.phoneNumber,
              email: originalEmail,
              new_partner_GSId: newPartnerGSId,
              newEmail: newEmail,

              //  Append org createdby details
              modifiedBy: userInfo.username,
              organizationId: userInfo.organizationId,
              organizationName: userInfo.organizationName,
            }
        try{
          const res = await axios.post(`${process.env.VUE_APP_PARTNER_EDIT_URI}`, JSON.stringify(reqObj), { headers })
          let message = res.data?.toString().trim() || '';

          if (message.toLowerCase().startsWith('true:')) {
            message = message.replace(/^true:\s*/i, '').trim();
            return { success: true, message: message };
          } 
          else if (message.toLowerCase().startsWith('false:')) {
            message = message.replace(/^false:\s*/i, '').trim();
            message = message.replace(/false:\s*/gi, '').trim(); // Remove any remaining "False:"
            return { success: false, message: message };
          } 
          else {
            return { success: false, message: 'Unexpected server response.' };
          }
        } catch (error) {
          console.error('Partner update error', error);
          return { success: false, message: 'Network error occurred.' };
        } finally {
          this.dataLoading = false;
        }
      },
      async deleteData(deleteItems){
          // eslint-disable-next-line no-debugger
      debugger;
          console.log('update values',deleteItems)
          const userInfo = JSON.parse(localStorage.getItem('user_info'));

          // const index = await this.data.findIndex((item) => item.id === deleteItems[0].id);
          // console.log('index',index)
          // if (index !== -1) {
          //   this.data.splice(index, 1);
          //   console.log('data arr', this.data)
          // }
          const headers = { 'Content-Type': 'text/plain' };
          const reqObj = {
            "Partner":deleteItems.map(item=>({
              "PartnerName" : item.PartnerName,
              "partner_GSId":item.partner_GSId,
              "address": item.address,
              "phoneNumber": item.phoneNumber,
              "email": item.email,
              //  Append org createdby details
              "deletedBy": userInfo.username,
              // "organizationId": userInfo.organizationId,
              // "organizationName": userInfo.organizationName,
            }))  
          }
          try{
            const res = await axios.post(`${process.env.VUE_APP_PARTNER_DELETE_URI}`, JSON.stringify(reqObj), { headers })
            console.log('Delete Partner res', res)
            let length = this.data.length + 1
            const data = res.data.map(item => {
              return {
                ...item,
                id: length++,
              };
            });
            if (res.data !== '') return this.data = data; 
            logEvent('Delete', `Deleted partner: ${reqObj.PartnerName}`, reqObj);

          }catch(error){
            console.log('delete partner error',error)
          }
      }
    },
})