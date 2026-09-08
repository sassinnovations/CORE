import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue3-toastify';

export const useDynamicMappingStore = defineStore('DynamicMappingStore', {
  state: () => ({
    defaultColumns:[
  { title: 'MAP Name', value: 'mrsFileName',width:'', style: "text-wrap: nowrap" },
  { title: 'MRS', value: 'updatedMrsFilePath',width:'', style: "text-wrap: nowrap" },
    { title: 'Status', value: 'status', width: '', style:'text-wrap: nowrap'}
    ],

 allColumns: [
  { title: 'MAP Name', value: 'mrsFileName', width: '', style: 'text-wrap: nowrap', category: 'Files' },
  { title: 'Input File Name', value: 'inputFileName', width: '', style: 'text-wrap: nowrap', category: 'Files' },
  { title: 'OutPut File Name', value: 'outputFileName', width: '', style: 'text-wrap: nowrap', category: 'Files' },
  // { title: 'MRS', value: 'inputMrsFilePath', width: '', style: 'text-wrap: nowrap', category: 'Files' },
  // { title: 'Upadted MRS File', value: 'updatedMrsFilePath', width: '', style: 'text-wrap: nowrap', category: 'Files' },
  { title: 'Status', value: 'status', width: '', style: 'text-wrap: nowrap', category: 'Process Info' }
],

      visibleColumns: [],
    data: [],
    dataLoading:false,
    isFilesUploadedSuccessfully:false
  }),
  getters:{
    getData:(state)=>{
        return state.data
    },
    getColumns:(state)=>{
        return state.defaultColumns
    },
    getDataLoad:(state)=>{
      return state.dataLoading
    }
  },
  actions: {
    
       resetToDefault() {
      this.visibleColumns = [...this.defaultColumns];
    },
    setVisibleColumns(selectedValues = []) {
      // Normalize & dedupe input values
      const uniqueValues = Array.from(new Set((selectedValues || []).map(String)));

      // Build a map of available columns (default first, then allColumns)
      const available = [...this.defaultColumns, ...this.allColumns];
      const colsByValue = new Map();
      available.forEach(col => {
        if (!colsByValue.has(col.value)) colsByValue.set(col.value, col);
      });

      // Keep ordering: defaultColumns order first, then allColumns order
      const result = [];

      // Add default columns in their defined order if selected
      this.defaultColumns.forEach(col => {
        if (uniqueValues.includes(col.value) && colsByValue.has(col.value)) {
          result.push(colsByValue.get(col.value));
          colsByValue.delete(col.value);
        }
      });

      // Add remaining selected columns from allColumns order
      this.allColumns.forEach(col => {
        if (uniqueValues.includes(col.value) && colsByValue.has(col.value)) {
          result.push(colsByValue.get(col.value));
          colsByValue.delete(col.value);
        }
      });

      this.visibleColumns = result;
    },
    async loadData(){
        this.dataLoading = true;
        try{
            const res = await axios.get(`${process.env.VUE_APP_RETRIEVE_DYNAMIC_MAPPING_FILES}`)
            console.log('onload files res',res)
            let sortedRecords = res.data.reverse();
            let length = this.data.length + 1
              const data = sortedRecords.map(item => {
                return {
                  ...item,
                  id: length++
                };
              });
              if(res.data !== '') return this.data = data;
        }catch(error){
            console.log('onload files error',error)
        }finally {
            this.dataLoading = false; 
        }
    },

    async getTokenAndSubmitFiles(newItem){
        this.dataLoading = true
        console.log('newitem',newItem)
        const headers = { 'Content-Type': 'application/json' };
        const baseUrl = 'https://archentsstoragedev.blob.core.windows.net/mirth-input/';
        const reqObj = {
            mrsFileName:newItem.mrsFileName,
            inputFileName:newItem.inputFileName,
            outputFileName:newItem.outputFileName,

            inputMrsFilePath:`${baseUrl}${newItem.mrsFileName}`,
            status: newItem.status,
        }
        try{
            const BlobTokenUrlres = await axios.get(process.env.VUE_APP_RETRIEVE_MICROSOFT_BLOB_TOKEN,)
            console.log(BlobTokenUrlres.data.token,'blob-tokenAPI res')
            // Extract the access token from the response 
            const token = BlobTokenUrlres.data.token;
            // Upload files using the obtained token
            const files = [newItem.mrsFile, newItem.inputFile, newItem.outputFile];
            for (const file of files) {
                const fileName = file.name;
                const url = `${baseUrl}${fileName}`;
               const uploadRes = await axios.put(url, file, {
                headers: {
                   Authorization: `${token}`,
                   'x-ms-version': '2023-01-03',
                    'x-ms-blob-type': 'BlockBlob',
                },
                });
                console.log(`File ${fileName} uploaded:`, uploadRes.status);
                if (uploadRes.status !== 201) throw new Error(`Upload failed for ${fileName}`);
                // this.isFilesUploadedSuccessfully = true
                // console.log(`File ${fileName} uploaded successfully.`);
            }
            // 3. POST JSON metadata to backend
            const dataBaseAPIRes = await axios.post(process.env.VUE_APP_INSERT_DYNAMIC_MAPPING_FILENAMES,JSON.stringify(reqObj),{ headers });
            if (dataBaseAPIRes.status !== 200) throw new Error('Metadata upload failed');
            console.log('Metadata response:', dataBaseAPIRes);
            // 4. Trigger Power Automate
            const powerAutomateRes = await axios.post(
                // 'https://prod-07.westus.logic.azure.com:443/workflows/d69d0d7e9c1a4c5f9e3a4077d0eaeb9c/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=XUIvTj6N3thTj-fkIJhx_VtI6lz8hRiWhgJCsfC47Ro',
                'https://default2e5de30382ea4ca6a7f2b094a0a4f6.c9.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/c901ef3789e441d0a5ff4a8af08acdaf/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=YMOmvHiPrsBEyPZAUKWCSMWqEz1OLCVzXjZGmibc7IA',
                JSON.stringify(reqObj),
                { headers }
            );
            if (powerAutomateRes.status !== 200 && powerAutomateRes.status !== 202) {
                throw new Error('Power Automate trigger failed');
            }
            toast.success('Files submitted successfully.', {
                position: 'top-right',
                autoClose: 1500,
            });
            this.loadData();
            window.location.reload();
            // Send JSON data via POST API before file upload
            // if(this.isFilesUploadedSuccessfully !== false ){
            //     const res = await axios.post(`${process.env.VUE_APP_INSERT_DYNAMIC_MAPPING_FILENAMES}`, JSON.stringify(reqObj), { headers })
            //     console.log('submit files result', res)
            //     // calling & sending data to powerAutomate endpoint
            //     await axios.post('https://prod-07.westus.logic.azure.com:443/workflows/d69d0d7e9c1a4c5f9e3a4077d0eaeb9c/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=XUIvTj6N3thTj-fkIJhx_VtI6lz8hRiWhgJCsfC47Ro',JSON.stringify(reqObj),{ headers });
            //     if(res.status === 200){
            //         this.loadData()
            //     }else{
            //         return this.data
            //     }
            // }
        }catch(error){
            console.log('submit files error',error)
        }finally {
            this.dataLoading = false; 
        }
    }
  }
})