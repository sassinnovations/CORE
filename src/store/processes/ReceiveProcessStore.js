import { defineStore } from 'pinia'
import axios from 'axios'
import { logEvent } from '@/utils/LogsUtilities';
export const useReceiveProcessStore = defineStore('ReceiveProcessStore', {
  state: () => ({
    baseColumns: [
      { title: 'Rule ID', value: 'ruleId', width: '', style: "text-wrap: nowrap" },
      { title: 'Connection Name', value: 'connection_Name', width: '', style: "text-wrap: nowrap" },
      { title: 'File Pattern', value: 'filePattern', width: '', style: "text-wrap: nowrap" },
      { title: 'Protocol Type', value: 'protocolType', width: '', style: "text-wrap: nowrap" },
      { title: 'URL', value: 'url', width: '', style: "text-wrap: nowrap" },
      // { title: 'Post Receive Channel', value: 'postReceiveChannel', width: '', style: "text-wrap: nowrap" },
      { title: 'Port', value: 'port', width: '', style: "text-wrap: nowrap" },
      { title: 'User Name', value: 'userName', width: '', style: "text-wrap: nowrap" },
      { title: 'Inbound Directory', value: 'inboundDirectory', width: '', style: "text-wrap: nowrap" },
      { title: 'Outbound Directory', value: 'outboundDirectory', width: '', style: "text-wrap: nowrap" },
      { title: 'Protocol Status', value: 'protocolStatus', width: '', style: "text-wrap: nowrap" },
      { title: 'Encryption Alg', value: 'encryptionAlgorithm', width: '', style: "text-wrap: nowrap" },
      { title: 'SignIn Alg', value: 'sign_Algorithm', width: '', style: "text-wrap: nowrap" },
      { title: 'Partner Certificate', value: 'partnerCertPath', width: '', style: "text-wrap: nowrap" },
      { title: 'MDN Required', value: 'mdn_Required', style: 'text-wrap: nowrap' },
      { title: 'Rule Creation Time', value: 'ruleCreationTime', width: '', style: "text-wrap: nowrap" },
      { title: 'Rule Modification Time', value: 'modificationTime', width: '', style: "text-wrap: nowrap" },
      { title: 'Password', value: 'password', width: '', style: "text-wrap: nowrap" },
    ],
    as2OrgColumns: [
      { title: 'Rule ID', value: 'ruleId', width: '', style: "text-wrap: nowrap" },
      // { title: 'Partner', value: 'PartnerName', width: '', style: "text-wrap: nowrap" },
      { title: 'AS2 Identifier', value: 'AS2Identifier', style: 'text-wrap: nowrap' },
      { title: 'AS2 URL', value: 'as2Url', style: 'text-wrap: nowrap' },
      { title: 'AS2 Port', value: 'as2_PORT', style: 'text-wrap: nowrap' },
      // { title: 'Encryption Alg', value: 'encryptionAlgorithm', width: '', style: "text-wrap: nowrap" },
      // { title: 'SignIn Alg', value: 'sign_Algorithm', width: '', style: "text-wrap: nowrap" },
      { title: 'Public Certificate', value: 'Public_Cert', style: 'text-wrap: nowrap' },
      { title: 'Expiry', value: 'AS2_Expiry', style: 'text-wrap: nowrap' },
      { title: 'Private Certificate', value: 'Private_Cert', style: 'text-wrap: nowrap' },
      // { title: 'MDN Required', value: 'mdn_Required', style: 'text-wrap: nowrap' },
    ],
    data: [
    ],
    dataLoading:false,
    isOrgLevel: false,
  }),
  getters: {
    getData: (state) => {
      return state.data
    },
    getColumns: (state) => {
      // return state.columns
      return state.isOrgLevel ? state.as2OrgColumns : state.baseColumns;
      
    },
    getDataLoad:(state)=>{
      return state.dataLoading
    }
  },
  actions: {
    async loadData() {
      this.dataLoading = true
      this.isOrgLevel = false; // Reset to default columns when loading all data
      const headers = { 'Content-Type': 'text/plain' };
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      const reqObj = {
        connection_Name: "",
        filePattern: "",
        // postReceiveChannel:"",
        ProtocolType: "",
        URL: "",
        port: "",
        userName: "",
        password: "",
        inboundDirectory:"",
        outboundDirectory:"",
        ProtocolStatus: "",
        organizationId: "",
        organizationName: "",
      }
        if (userInfo.roleType !== "SuperAdmin") {
    reqObj.organizationId = userInfo.organizationId;
    reqObj.organizationName = userInfo.organizationName;
  }
      try{
        const res = await axios.post(`${process.env.VUE_APP_RECEIVE_RULE_SEARCH_URL}`, JSON.stringify(reqObj), { headers })
        console.log('onload receive res', res)
        // const userInfoString = JSON.parse(sessionStorage.getItem('user_info'));
        //  const orgId = userInfoString.organizationId; // Retrieve orgId from sessionStorage
              // console.log(orgId,'orgId')
// <!--  below commented code is for dispaling records based on just creation time (before implementing rule modification & creation time)
        // let length = this.data.length + 1;
        // // const filteredData = res.data.filter(item => item.organizationId == orgId); // Use loose equality to match string vs number
        // let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
        // const data = sortedRecords.map(item => {
        //   return {
        //     ...item,
        //     id: length++
        //   };
        // });//
    const incoming = Array.isArray(res.data) ? res.data : [];

    // Sort by the latest of ruleCreationTime / modificationTime (descending)
    incoming.sort((a, b) => {
      const aLatest = Math.max(new Date(a.ruleCreationTime || 0).getTime(), new Date(a.modificationTime || 0).getTime());
      const bLatest = Math.max(new Date(b.ruleCreationTime || 0).getTime(), new Date(b.modificationTime || 0).getTime());
      return bLatest - aLatest; // newest first
    }); 
    // Assign deterministic ids 1..N
    this.data = incoming.map((item, idx) => ({ ...item, id: idx + 1 }));
        // if (res.data !== '') return this.data = data;
        if (res.data !== '') return this.data;
      }catch(e){
        console.log('error',e)
      }finally {
        this.dataLoading = false; 
      }
    },
    async addNewData(newItem) {
      this.dataLoading = true
      console.log('newitem',newItem)
      const headers = { 'Content-Type': 'text/plain' };
      const protocolType = newItem.protocolType.toLowerCase();
      const isAs2 = protocolType === 'as2';
      const isOrgLevel = newItem.as2Level === 'organization';
       // get user info from sessionStorage
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      let reqObj;
      // 🔀 Special payload if AS2 + organization level
      if (isAs2 && isOrgLevel) {
        reqObj = {
          protocolType:newItem.protocolType.toLowerCase(),
            [protocolType]: {
            connection_Name: newItem.PartnerName,
            URL: newItem.url,
            port: newItem.port,
            userName: newItem.userName,
            password: newItem.password.toString(),
            inboundDirectory: newItem.inboundDirectory,
            outboundDirectory: newItem.outboundDirectory,
            basePath: newItem.basePath,
            httpHost: newItem.httpHost,
            AS2Level: newItem.as2Level,
            as2Url: newItem.as2Url,
            'AS2-ToIdentifier': newItem.as2Identifier,
            AS2port: newItem.as2Port,
            signAlgorithm: newItem.signAlgorithm,
            encryptionAlgorithm: newItem.encryptionAlgorithm,
            MDN_required: newItem.mdnRequired,
            Private_cert: newItem.orgPrivateCertPath?.name,
            OrgCertPath: newItem.orgPublicCertPath?.name,
            createdBy: userInfo.username,
            organizationId: userInfo.organizationId,
            organizationName: userInfo.organizationName
          }
        };
      }else{
        reqObj = {
          protocolType:newItem.protocolType.toLowerCase(),
          [protocolType]: {
            connection_Name: newItem.PartnerName,
            filePattern: newItem.filePattern,
            URL: newItem.url,
            port: newItem.port,
            userName: newItem.userName,
            password: newItem.password.toString(),
            inboundDirectory: newItem.inboundDirectory,
            outboundDirectory: newItem.outboundDirectory,
            basePath:newItem.basePath,
            httpHost:newItem.httpHost,
            protocolType: newItem.protocolType,
            AS2Level: newItem.as2Level,
            as2Url: newItem.as2Url,
            'AS2-ToIdentifier': newItem.as2Identifier,
            AS2port: newItem.as2Port,
            // Private_cert: newItem.as2PrivateKey,
            signAlgorithm:newItem.signAlgorithm,
            encryptionAlgorithm: newItem.encryptionAlgorithm,
            MDN_required: newItem.mdnRequired,
            partnerCertPath: newItem.partnerCertPath?.name,
            Private_cert:newItem.orgPrivateCertPath?.name,
            OrgCertPath: newItem.orgPublicCertPath?.name,
            //  Append org createdby details
            createdBy: userInfo.username,
            organizationId: userInfo.organizationId,
            organizationName: userInfo.organizationName,
          }
        }
      }
      try{
        const isAs2 = newItem.protocolType?.toLowerCase() === 'as2';
        const hasCertFiles = newItem.partnerCertPath || newItem.orgPrivateCertPath || newItem.orgPublicCertPath;
        if (isAs2 && hasCertFiles) {
        // 1. Get blob access token
        const BlobTokenUrlRes = await axios.get(process.env.VUE_APP_RETRIEVE_MICROSOFT_BLOB_TOKEN);
        console.log(BlobTokenUrlRes.data.token, 'blob-tokenAPI res');

        const token = BlobTokenUrlRes.data.token;

        // 2. Upload partnerCertPath file (if exists)
        if (newItem.partnerCertPath) {
          await this.uploadFileToBlob(newItem.partnerCertPath, token, 'partner-as2-cer');
        }

        // 3. Upload orgPrivateCertPath and orgPublicCertPath files (if they exist)
        if (newItem.orgPrivateCertPath) {
          await this.uploadFileToBlob(newItem.orgPrivateCertPath, token, 'org-as2-cer');
        }

        if (newItem.orgPublicCertPath) {
          await this.uploadFileToBlob(newItem.orgPublicCertPath, token, 'org-as2-cer');
        }}
        let apiUrl = `${process.env.VUE_APP_RECEIVE_RULE_NEW_URL}`; // default url

        // If AS2 level is organization, switch the URL
        if (newItem.as2Level === 'organization') {
          apiUrl = `${process.env.VUE_APP_RECEIVE_RULE_ORG_AS2_URL}`;
        }
        const res = await axios.post(apiUrl, JSON.stringify(reqObj), { headers })
        console.log('create connection result', res) 
        // 4. If API was successful, trigger the download API
          const rawMessage = res?.data?.toString().trim() || '';
    const success = rawMessage.startsWith('True:');
    const cleanMsg = rawMessage.replace(/^(True|False):\s*/, '').trim();

    // ✅ If success — reload and sort data
    if (success) {
      if (Array.isArray(res.data)) {
        let length = this.data.length + 1;
        const sortedRecords = res.data.sort(
          (a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime)
        );
        this.data = sortedRecords.map(item => ({
          ...item,
          id: length++,
        }));
      }

      const addedConnection = reqObj[protocolType]?.connection_Name || 'Unknown';
      logEvent('Add', `Added new Receive connection: ${addedConnection}`, reqObj);

      // Optionally trigger a download API
      await this.triggerDownloadApi(newItem);
    }

    // 🟢 Return a clean object that `saveNewData()` can use
    return { success, message: cleanMsg, data: res.data };

  }catch(error){
          console.log('create connection error',error)
      }finally {
        this.dataLoading = false; 
      }
    },
    async uploadFileToBlob(file, token, containerName) {
      const baseUrl = `https://archentsstoragedev.blob.core.windows.net/mirth-input/${containerName}/`;
      const fileName = file.name;
      const url = `${baseUrl}${fileName}`;

      try {
        const uploadRes = await axios.put(url, file, {
          headers: {
            Authorization: `${token}`,
            'x-ms-version': '2023-01-03',
            'x-ms-blob-type': 'BlockBlob',
          },
        });
        console.log(`File ${fileName} uploaded to ${containerName}:`, uploadRes.status);
        if (uploadRes.status !== 201) throw new Error(`Upload failed for ${fileName}`);
      } catch (error) {
        console.error(`Error uploading ${fileName} to ${containerName}:`, error);
        throw error;
      }
    },
    //fun to download the uploaded certificates in backend once they are sucessfully upoloaded in blob.
    async triggerDownloadApi(newItem) {
      try {
        const downloadApiUrl = `${process.env.VUE_APP_RECEIVE_RULE_DOWNLOAD_CERT}`;

        // Call download API for partnerCertPath
        if (newItem.partnerCertPath) {
          await axios.post(downloadApiUrl, {
            AS2_folder: 'Partner_level',
            Cer_name: newItem.partnerCertPath.name
          });
          console.log('Download API triggered for partnerCertPath');
        }

        // Call download API for orgPrivateCertPath
        if (newItem.orgPrivateCertPath) {
          await axios.post(downloadApiUrl, {
            AS2_folder: 'Org_level',
            Cer_name: newItem.orgPrivateCertPath.name
          });
          console.log('Download API triggered for orgPrivateCertPath');
        }

        // Call download API for orgPublicCertPath
        if (newItem.orgPublicCertPath) {
          await axios.post(downloadApiUrl, {
            AS2_folder: 'Org_level',
            Cer_name: newItem.orgPublicCertPath.name
          });
          console.log('Download API triggered for orgPublicCertPath');
        }

      } catch (error) {
        console.error('Error triggering download API:', error);
      }
    },

    async filterData(filterDataReq) {
      this.dataLoading = true
      const headers = { 'Content-Type': 'text/plain' };
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      if (userInfo.roleType === "SuperAdmin") {
        filterDataReq.organizationId = "";
        filterDataReq.organizationName = "";
      }
      const isOrg = filterDataReq?.ProtocolType === 'AS2_orgLevel';
      this.isOrgLevel = isOrg;
      const url =isOrg
      ? process.env.VUE_APP_RETRIEVE_RECEIVE_RULE_ORG_AS2_URL
      : process.env.VUE_APP_RECEIVE_RULE_SEARCH_URL;
      try{
        const res = await axios.post(url, JSON.stringify(filterDataReq), { headers })
        console.log('filter receive search', res)
        let length = this.data.length + 1;
      if (Array.isArray(res.data) && res.data.length > 0) {
        let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
        const data = sortedRecords.map(item => {
          return {
            ...item,
            id: length++,
            // id: Number(item.id)
          };
        });
       this.data = data;
      }else {
        this.data = []; // Clear previous data if no records found
        console.log('No data found for the given filter.');
      }
      }catch(error){
        console.log('filter receive search error',error)
      }finally {
        this.dataLoading = false; 
      }
    },
    
async updatedData(updatedItem) {
   // eslint-disable-next-line no-debugger
debugger;
  const headers = { 'Content-Type': 'text/plain' };
  const userInfo = JSON.parse(localStorage.getItem('user_info'));
  const protocolType = updatedItem.protocolType.toLowerCase();
  const isAs2 = protocolType === 'as2';
  const isOrgLevel = updatedItem.AS2_level === 'organisation';

  const partnerCertFile = updatedItem.partnerCertPath instanceof File ? updatedItem.partnerCertPath : null;
  const orgPrivateCertFile = updatedItem.Private_Cert instanceof File ? updatedItem.Private_Cert : null;
  const orgPublicCertFile = updatedItem.Public_Cert instanceof File ? updatedItem.Public_Cert : null;

  // Upload new files to Blob only if they are File objects
  try {
    if (isAs2 && (partnerCertFile || orgPrivateCertFile || orgPublicCertFile)) {
      const BlobTokenUrlRes = await axios.get(process.env.VUE_APP_RETRIEVE_MICROSOFT_BLOB_TOKEN);
      const token = BlobTokenUrlRes.data.token;

      if (partnerCertFile) {
        await this.uploadFileToBlob(partnerCertFile, token, 'partner-as2-cer');
      }

      if (orgPrivateCertFile) {
        await this.uploadFileToBlob(orgPrivateCertFile, token, 'org-as2-cer');
      }

      if (orgPublicCertFile) {
        await this.uploadFileToBlob(orgPublicCertFile, token, 'org-as2-cer');
      }
    }
let reqObj;
    // Build request payload
    if (isOrgLevel) {
      reqObj = {
      Organisation:{
      [protocolType]: {
        RuleId: updatedItem.ruleId,
        Connection_Name: updatedItem.connection_Name,
        filePattern: updatedItem.filePattern,
        URL: updatedItem.url,
        port: updatedItem.port,
        httpHost : updatedItem.url,
        userName: updatedItem.userName,
        password: updatedItem.password?.toString() || '',
        inboundDirectory: updatedItem.inboundDirectory,
        outboundDirectory: updatedItem.outboundDirectory,
        basePath: updatedItem.basePath,
        signAlgorithm: updatedItem.sign_Algorithm,
        encryptionAlgorithm: updatedItem.encryptionAlgorithm,
        as2Url: updatedItem.as2Url,
        'AS2-ToIdentifier': updatedItem.AS2Identifier,
        AS2port: updatedItem.as2_PORT,
        AS2Level: updatedItem.AS2_level,
        mdn_Required:updatedItem.mdn_Required,
        // partnerCertPath: partnerCertFile ? partnerCertFile.name : updatedItem.partnerCertPath,
        Private_cert: orgPrivateCertFile ? orgPrivateCertFile.name : updatedItem.Private_Cert,
        OrgCertPath: orgPublicCertFile ? orgPublicCertFile.name : updatedItem.Public_Cert,
        modifiedBy: userInfo.username,
        organizationId: userInfo.organizationId,
        organizationName: userInfo.organizationName,
        
      }
    }
    }
    }else{
     reqObj = {
      receive:{
      [protocolType]: {
        RuleId: updatedItem.ruleId,
        Connection_Name: updatedItem.connection_Name,
        filePattern: updatedItem.filePattern,
        URL: updatedItem.url,
        port: updatedItem.port,
         httpHost : updatedItem.url,
        userName: updatedItem.userName,
        password: updatedItem.password?.toString() || '',
        inboundDirectory: updatedItem.inboundDirectory,
        outboundDirectory: updatedItem.outboundDirectory,
        basePath: updatedItem.basePath,
        signAlgorithm: updatedItem.sign_Algorithm,
        encryptionAlgorithm: updatedItem.encryptionAlgorithm,
        as2Url: updatedItem.as2Url,
        'AS2-ToIdentifier': updatedItem.AS2Identifier,
        AS2port: updatedItem.as2Port,
        AS2Level: updatedItem.AS2_level,
        mdn_Required:updatedItem.mdn_Required,
        partnerCertPath: partnerCertFile ? partnerCertFile.name : updatedItem.partnerCertPath,
        // Private_cert: orgPrivateCertFile ? orgPrivateCertFile.name : updatedItem.Private_Cert,
        // OrgCertPath: orgPublicCertFile ? orgPublicCertFile.name : updatedItem.Public_Cert,
        modifiedBy: userInfo.username,
        organizationId: userInfo.organizationId,
        organizationName: userInfo.organizationName,
      }
    }
    }}

    // Choose correct endpoint based on as2Level
    const updateUrl = process.env.VUE_APP_EDIT_PROCESSES_URI

    const res = await axios.post(updateUrl, JSON.stringify(reqObj), { headers });
    console.log('updated receive res', res);

   const updatedConnection = isOrgLevel
  ? reqObj.Organisation?.[protocolType]?.connection_Name
  : reqObj.receive?.[protocolType]?.connection_Name;
    logEvent('Update', `Updated Receive connection with partnerName: ${updatedConnection}`, reqObj);

    // Trigger download API for uploaded certs
    await this.triggerDownloadApi({
      partnerCertPath: partnerCertFile,
      orgPrivateCertPath: orgPrivateCertFile,
      orgPublicCertPath: orgPublicCertFile,
    });

    this.loadData();

    let length = this.data.length + 1;
    let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
    const data = sortedRecords.map(item => ({ ...item, id: length++ }));
    if (res.data !== '') return this.data = data;

  } catch (error) {
    console.log('updated receive error', error);
  }
},

    // async updatedData(updatedItem) {
    //     const headers = { 'Content-Type': 'text/plain' };
    //     const userInfo = JSON.parse(sessionStorage.getItem('user_info'));
    //     const protocolType = updatedItem.protocolType.toLowerCase()
    //     const reqObj = {
    //         receive:{
    //           [protocolType]: {
    //           RuleId: updatedItem.ruleId,
    //           PartnerName: updatedItem.PartnerName,
    //           filePattern:updatedItem.filePattern,
    //           // postReceiveChannel:updatedItem.postReceiveChannel,
    //           URL: updatedItem.url,
    //           port:updatedItem.port,
    //           as2Url: updatedItem.as2Url,
    //           'AS2-ToIdentifier': updatedItem.AS2Identifier,
    //           // AS2port: updatedItem.as2Port,
    //           userName:updatedItem.userName,
    //           password: updatedItem.password ? updatedItem.password.toString() : '',
    //           inboundDirectory: updatedItem.inboundDirectory,
    //           outboundDirectory: updatedItem.outboundDirectory,
    //           basePath: updatedItem.inboundDirectory,
    //           signAlgorithm:updatedItem.sign_Algorithm,
    //           encryptionAlgorithm: updatedItem.encryptionAlgorithm,
    //           partnerCertPath: updatedItem.partnerCertPath,
    //           //  Append org createdby details
    //           modifiedBy: userInfo.username,
    //           organizationId: userInfo.organizationId,
    //           organizationName: userInfo.organizationName,
    //           }
    //         }
    //       }
    //   try{
    //     const res = await axios.post(`${process.env.VUE_APP_EDIT_PROCESSES_URI}`, JSON.stringify(reqObj), { headers })
    //     console.log('updated receive res', res)
    //     const updatedConnection = reqObj.receive[protocolType]?.PartnerName || 'Unknown';
    //     logEvent('Update', `Updated Receive connection with partnerName: ${updatedConnection}`, reqObj);
    //     this.loadData()
    //     let length = this.data.length + 1
    //     let sortedRecords = res.data.sort((a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime));
    //     const data = sortedRecords.map(item => {
    //       return {
    //         ...item,
    //         id: length++,
    //       };
    //     });
    //     if (res.data !== '') return this.data = data;
    //   }catch(error){
    //     console.log('updated receive error',error)
    //   }
    // },
    async deleteData(deleteItems) {
      const headers = { 'Content-Type': 'text/plain' };
      const userInfo = JSON.parse(localStorage.getItem('user_info'));

      const reqObj = {
        "receive":deleteItems.map(item=>({
          "ruleID":item.ruleId,
          //  Append org createdby details
          "deletedBy": userInfo.username,
          // "organizationId": userInfo.organizationId,
          // "organizationName": userInfo.organizationName,
        }))  
      }
      try{
        const res = await axios.post(`${process.env.VUE_APP_DELETE_PROCESSES_URI}`, JSON.stringify(reqObj), { headers })
        console.log('Delete receive res', res)
        const deletedRuleIds = reqObj.receive.map(item => item.ruleID).join(', ');
        logEvent('Delete', `Deleted Receive connection(s) with ruleId(s): ${deletedRuleIds}`, reqObj.receive);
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
        console.log('delete receive error',error)
      }
    },

    async importaddNewData(newItem) {
      this.dataLoading = true
      console.log('newitem',newItem)
      const headers = { 'Content-Type': 'text/plain' };
      const protocolType = newItem.protocolType.toLowerCase();
      const isAs2 = protocolType === 'as2';
      const isOrgLevel = newItem.as2Level === 'organization';
       // get user info from sessionStorage
      const userInfo = JSON.parse(localStorage.getItem('user_info'));
      let reqObj;
      // 🔀 Special payload if AS2 + organization level
      if (isAs2 && isOrgLevel) {
        reqObj = {
          protocolType:newItem.protocolType.toLowerCase(),
            [protocolType]: {
            connection_Name: newItem.connection_Name,
            URL: newItem.url,
            port: newItem.port,
            userName: newItem.userName,
            password: newItem.password.toString(),
            inboundDirectory: newItem.inboundDirectory,
            outboundDirectory: newItem.outboundDirectory,
            basePath: newItem.basePath,
            httpHost: newItem.httpHost,
            AS2Level: newItem.as2Level,
            as2Url: newItem.as2Url,
            'AS2-ToIdentifier': newItem.as2Identifier,
            AS2port: newItem.as2Port,
            signAlgorithm: newItem.signAlgorithm,
            encryptionAlgorithm: newItem.encryptionAlgorithm,
            MDN_required: newItem.mdnRequired,
            Private_cert: newItem.orgPrivateCertPath?.name,
            OrgCertPath: newItem.orgPublicCertPath?.name,
            createdBy: userInfo.username,
            organizationId: userInfo.organizationId,
            organizationName: userInfo.organizationName
          }
        };
      }else{
        reqObj = {
          protocolType:newItem.protocolType.toLowerCase(),
          [protocolType]: {
            connection_Name: newItem.connection_Name,
            filePattern: newItem.filePattern,
            URL: newItem.url,
            port: newItem.port,
            userName: newItem.userName,
            password: newItem.password.toString(),
            inboundDirectory: newItem.inboundDirectory,
            outboundDirectory: newItem.outboundDirectory,
            basePath:newItem.basePath,
            httpHost:newItem.httpHost,
            protocolType: newItem.protocolType,
            AS2Level: newItem.as2Level,
            as2Url: newItem.as2Url,
            'AS2-ToIdentifier': newItem.as2Identifier,
            AS2port: newItem.as2Port,
            // Private_cert: newItem.as2PrivateKey,
            signAlgorithm:newItem.signAlgorithm,
            encryptionAlgorithm: newItem.encryptionAlgorithm,
            MDN_required: newItem.mdnRequired,
            partnerCertPath: newItem.partnerCertPath?.name,
            Private_cert:newItem.orgPrivateCertPath?.name,
            OrgCertPath: newItem.orgPublicCertPath?.name,
            //  Append org createdby details
            createdBy: userInfo.username,
            organizationId: userInfo.organizationId,
            organizationName: userInfo.organizationName,
          }
        }
      }
      try{
        const isAs2 = newItem.protocolType?.toLowerCase() === 'as2';
        const hasCertFiles = newItem.partnerCertPath || newItem.orgPrivateCertPath || newItem.orgPublicCertPath;
        if (isAs2 && hasCertFiles) {
        // 1. Get blob access token
        const BlobTokenUrlRes = await axios.get(process.env.VUE_APP_RETRIEVE_MICROSOFT_BLOB_TOKEN);
        console.log(BlobTokenUrlRes.data.token, 'blob-tokenAPI res');

        const token = BlobTokenUrlRes.data.token;

        // 2. Upload partnerCertPath file (if exists)
        if (newItem.partnerCertPath) {
          await this.uploadFileToBlob(newItem.partnerCertPath, token, 'partner-as2-cer');
        }

        // 3. Upload orgPrivateCertPath and orgPublicCertPath files (if they exist)
        if (newItem.orgPrivateCertPath) {
          await this.uploadFileToBlob(newItem.orgPrivateCertPath, token, 'org-as2-cer');
        }

        if (newItem.orgPublicCertPath) {
          await this.uploadFileToBlob(newItem.orgPublicCertPath, token, 'org-as2-cer');
        }}
        let apiUrl = `${process.env.VUE_APP_RECEIVE_RULE_NEW_URL}`; // default url

        // If AS2 level is organization, switch the URL
        if (newItem.as2Level === 'organization') {
          apiUrl = `${process.env.VUE_APP_RECEIVE_RULE_ORG_AS2_URL}`;
        }
        const res = await axios.post(apiUrl, JSON.stringify(reqObj), { headers })
        console.log('create connection result', res) 
        // 4. If API was successful, trigger the download API
          const rawMessage = res?.data?.toString().trim() || '';
    const success = rawMessage.startsWith('True:');
    const cleanMsg = rawMessage.replace(/^(True|False):\s*/, '').trim();

    // ✅ If success — reload and sort data
    if (success) {
      if (Array.isArray(res.data)) {
        let length = this.data.length + 1;
        const sortedRecords = res.data.sort(
          (a, b) => new Date(b.ruleCreationTime) - new Date(a.ruleCreationTime)
        );
        this.data = sortedRecords.map(item => ({
          ...item,
          id: length++,
        }));
      }

      const addedConnection = reqObj[protocolType]?.connection_Name || 'Unknown';
      logEvent('Add', `Added new Receive connection: ${addedConnection}`, reqObj);

      // Optionally trigger a download API
      await this.triggerDownloadApi(newItem);
    }

    // 🟢 Return a clean object that `saveNewData()` can use
    return { success, message: cleanMsg, data: res.data };

  }catch(error){
          console.log('create connection error',error)
      }finally {
        this.dataLoading = false; 
      }
    },
  },
})