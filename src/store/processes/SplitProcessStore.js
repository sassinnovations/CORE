import { defineStore } from 'pinia'
import axios from 'axios'
import { logEvent } from '@/utils/LogsUtilities'
export const useSplitProcessStore = defineStore('SplitProcessStore',{
    state:()=>({
        columns:[
               { title: 'Rule ID', value: 'ruleId',width:'', style: "text-wrap: nowrap" },
                  { title: 'Sender', value: 'sender',width:'', style: "text-wrap: nowrap" },
                  { title: 'Receiver', value: 'receiver',width:'', style: "text-wrap: nowrap" },
                  { title: 'Message Type', value: 'messageType',width:'', style: "text-wrap: nowrap" },
                  { title: 'Transaction Type', value: 'transactionType',width:'', style: "text-wrap: nowrap" },
                  { title: 'Split Required', value: 'splitRequired',width:'', style: "text-wrap: nowrap" },
                  { title: 'Pre Split Process', value: 'preSplit',width:'', style: "text-wrap: nowrap" },
                  { title: 'Post Split Process', value: 'postSplit',width:'', style: "text-wrap: nowrap" },
                  { title: 'Rule Creation Time', value: 'ruleCreationTime',width:'',style: "text-wrap: nowrap"  },
                  { title: 'Rule Modification Time', value: 'modificationTime', width: '', style: "text-wrap: nowrap" },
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
      async loadData(){
        this.dataLoading = true
        const headers = {'Content-Type': 'text/plain'};
        const userInfo = JSON.parse(localStorage.getItem('user_info'));
        const reqObj = {
          Sender: "",
          Receiver: "",
          MessageType: "",
          TransactionType: "",
          SplitRequired: "",
          "preSplit process": "",
          "postSplit process": "",
          organizationId: "",
          organizationName: "",
        }
          if (userInfo.roleType !== "SuperAdmin") {
    reqObj.organizationId = userInfo.organizationId;
    reqObj.organizationName = userInfo.organizationName;
  }
        try{
          const res = await axios.post(`${process.env.VUE_APP_SPLIT_RULE_SEARCH_URL}`,JSON.stringify(reqObj),{headers})
          console.log('onload Split res',res)
          // const userInfoString = JSON.parse(sessionStorage.getItem('user_info'));
          // const orgId = userInfoString.organizationId; // Retrieve orgId from sessionStorage
          // console.log(orgId,'orgId')
          // const result = res.data.filter(item=>item.messageType !=='' && item.port !=='' && item.receiver !=='')
          // const filteredData = res.data.filter(item => item.organizationId == orgId); // Use loose equality to match string vs number
// below commented code is for dispaling records based on just creation time (before implementing rule modification & creation time)
          // let length = this.data.length + 1
          // let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
          // const data = sortedRecords.map(item => {
          //   return {
          //     ...item,
          //      id: length++
          //     // id: Number(item.id)
          //   };
          // });
        const incoming = Array.isArray(res.data) ? res.data : [];

        // Sort by the latest of ruleCreationTime / modificationTime (descending)
        incoming.sort((a, b) => {
          const aLatest = Math.max(new Date(a.ruleCreationTime || 0).getTime(), new Date(a.modificationTime || 0).getTime());
          const bLatest = Math.max(new Date(b.ruleCreationTime || 0).getTime(), new Date(b.modificationTime || 0).getTime());
          return bLatest - aLatest; // newest first
        });
        // Assign deterministic ids 1..N
        this.data = incoming.map((item, idx) => ({ ...item, id: idx + 1 }));
          if(res.data !== '') return this.data;
        }catch(error){
          console.log('onload Split error',error)
        }finally {
          this.dataLoading = false; 
        }
        },
    async addNewData(newItem){
          // this.data.push(newItem)
          const headers = {'Content-Type': 'text/plain'};
          const userInfo = JSON.parse(localStorage.getItem('user_info'));
          const reqObj = {
            Sender: newItem.sender,
            Receiver: newItem.receiver,
            MessageType: newItem.messageType,
            TransactionType: newItem.transactionType.toString(),
            SplitRequired: newItem.splitRequired,
            "preSplit process": newItem.preSplit,
            "postSplit process": newItem.postSplit,
            //  Append org createdby details
            createdBy: userInfo.username,
            organizationId: userInfo.organizationId,
            organizationName: userInfo.organizationName,
          }
          console.log('reqObj',reqObj)
          try{
            const res = await axios.post(`${process.env.VUE_APP_SPLIT_RULE_NEW_URL}`,JSON.stringify(reqObj),{headers})
            console.log('add Split result',res)
           //  const result = res.data.filter(item=>item.messageType !=='' && item.port !=='' && item.receiver !=='')
           let length = this.data.length + 1
          let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
             const data = sortedRecords.map(item => {
               return {
                 ...item,
                 id: length++
                 // id: Number(item.id)
               };
             });
           
            logEvent('Add', `Added new Split rule with senderName: ${reqObj.Sender}`, reqObj);
            if(res.data !== '') return this.data = data;
          }catch(error){
            console.log('add Split error',error)
          }
      },
      async filterData(filterDataReq) {
        const headers = { 'Content-Type': 'text/plain' };
        const userInfo = JSON.parse(localStorage.getItem('user_info'));
        if (userInfo.roleType === "SuperAdmin") {
          filterDataReq.organizationId = "";
          filterDataReq.organizationName = "";
        }
        try{
          const res = await axios.post(`${process.env.VUE_APP_SPLIT_RULE_SEARCH_URL}`, JSON.stringify(filterDataReq), { headers })
          console.log('filter Split search', res)
          let length = this.data.length + 1
          const data = res.data.map(item => {
            return {
              ...item,
              id: length++
            };
          });
          if (res.data !== '') return this.data = data;
        }catch(error){
          console.log('filter Split error', error)
        }
      },
     async updatedData(updatedItem){
          const headers = { 'Content-Type': 'text/plain' };
          const userInfo = JSON.parse(localStorage.getItem('user_info'));
          const reqObj = {
              split:{
                RuleId:updatedItem.ruleId,
                Sender: updatedItem.sender,
                Receiver: updatedItem.receiver,
                MessageType: updatedItem.messageType,
                TransactionType: updatedItem.transactionType.toString(),
                SplitRequired: updatedItem.splitRequired,
                "preSplit process": updatedItem.preSplit,
                "postSplit process": updatedItem.postSplit,
                //  Append org createdby details
                modifiedBy: userInfo.username,
                organizationId: userInfo.organizationId,
                organizationName: userInfo.organizationName,
              }
            }
        try{
          const res = await axios.post(`${process.env.VUE_APP_EDIT_PROCESSES_URI}`, JSON.stringify(reqObj), { headers })
          console.log('updated split res', res)
          logEvent('Update', `Updated Split rule with senderName: ${reqObj.split.Sender}`, reqObj.split);
          this.loadData()
          let length = this.data.length + 1
          let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
          const data = sortedRecords.map(item => {
            return {
              ...item,
              id: length++,
            };
          });
          if (res.data !== '') return this.data = data;
        }catch(error){
          console.log('updated Split error',error)
        }
      },
      async deleteData(deleteItems) {
        const headers = { 'Content-Type': 'text/plain' };
        const userInfo = JSON.parse(localStorage.getItem('user_info'));
        const reqObj = {
          "split":deleteItems.map(item=>({
            "ruleID":item.ruleId,
            //  Append org createdby details
            "deletedBy": userInfo.username,
          }))  
        }
        try{
          const res = await axios.post(`${process.env.VUE_APP_DELETE_PROCESSES_URI}`, JSON.stringify(reqObj), { headers })
          console.log('Delete split res', res)
          // const deletedRuleIds = reqObj.split.map(item => item.ruleID).join(', ');
          // logEvent('Delete', `Deleted send connection(s) with ruleId(s): ${deletedRuleIds}`, reqObj.split);
          let length = this.data.length + 1
          let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
          const data = sortedRecords.map(item => {
            return {
              ...item,
              id: length++,
            };
          });
          if (res.data !== '') return this.data = data; 
        }catch(error){
          console.log('delete split error',error)
        }
      }
    },
})