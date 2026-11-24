import { defineStore } from 'pinia'
import axios from 'axios'
import { listObjects } from '@/services/storage/s3Storage'
export const useShowDocumentsStore = defineStore('ShowDocumentsStore', {
  state: () => ({
    defaultColumns: [
      { title: 'File Name', value: 'fileName', width: '', style: "text-wrap: nowrap" },
      { title: 'Message Id', value: 'messageId', width: '', style: "text-wrap: nowrap" },
       { title: 'Sender', value: 'senderId', style: "text-wrap: nowrap" },
      { title: 'Receiver', value: 'receiverId', style: "text-wrap: nowrap"},
       { title: 'Reference', value: 'reference', width: '', style: "text-wrap: nowrap"},
       { title: 'ISA Control Num', value: 'isa_CtrlNum', style: "text-wrap: nowrap" },
        { title: 'Transaction Status', value: 'transStatus', style: "text-wrap: nowrap", category: 'TRANSACTION' },
        { title: 'Transaction Start Date & Time', value: 'transStartDateTime', style: "text-wrap: nowrap", category: 'DATE & TIME RANGE' },
      // { title: 'Partner GS ID', value: 'partner_GSId', width: '', style: "text-wrap: nowrap" },
      // { title: 'Partner ISA ID', value: 'partner_ISAID', width: '', style: "text-wrap: nowrap" },
      // { title: 'GS Control Num', value: 'gs_CtrlNum', width: '', style: "text-wrap: nowrap" },
    ],
    allColumns: [
      // Transactions
      { title: 'Message Id', value: 'messageId', width: '', style: "text-wrap: nowrap", category: 'TRANSACTION' },
      { title: 'Message Type', value: 'msgType', style: "text-wrap: nowrap", category: 'TRANSACTION' },
      { title: 'Transaction Status', value: 'transStatus', style: "text-wrap: nowrap", category: 'TRANSACTION' },
      { title: 'Transaction Type', value: 'transactionType', style: "text-wrap: nowrap", category: 'TRANSACTION' },
       { title: 'Reference', value: 'reference', width: '', style: "text-wrap: nowrap",category: 'REFERENCES' },
      { title: 'Action', value: 'action', style: "text-wrap: nowrap", category: 'TRANSACTION' },
      { title: 'Error Type', value: 'ErrorType', style: "text-wrap: nowrap", category: 'TRANSACTION' },

      // Identifiers
      { title: 'Sender', value: 'senderId', style: "text-wrap: nowrap", category: 'IDENTIFIERS' },
      { title: 'Receiver', value: 'receiverId', style: "text-wrap: nowrap", category: 'REFERENCES' },
      { title: 'Partner GS ID', value: 'partner_GSId', width: '', style: "text-wrap: nowrap", category: 'REFERENCES' },
      { title: 'Partner ISA ID', value: 'partner_ISAID', width: '', style: "text-wrap: nowrap", category: 'REFERENCES' },
      { title: 'Organisation GS ID', value: 'org_GSID', style: "text-wrap: nowrap", category: 'IDENTIFIERS' },
      { title: 'Organisation ISA ID', value: 'org_ISAID', style: "text-wrap: nowrap", category: 'IDENTIFIERS' },

      // References
      { title: 'Reference', value: 'reference', width: '', style: "text-wrap: nowrap",category: 'REFERENCES' },
      { title: 'Alternate Reference', value: 'alternateReference', style: "text-wrap: nowrap", category: 'REFERENCES' },
      { title: 'Original Reference', value: 'originalReference', style: "text-wrap: nowrap", category: 'REFERENCES' },
      { title: 'ISA Control Num', value: 'isa_CtrlNum', style: "text-wrap: nowrap", category: 'REFERENCES' },
      { title: 'GS Control Num', value: 'gs_CtrlNum', width: '', style: "text-wrap: nowrap",category: 'REFERENCES' },

      // File & Channel Info
      { title: 'File Name', value: 'fileName', style: "text-wrap: nowrap", category: 'FILE & CHANNEL INFO' },
      { title: 'Output Filename', value: 'OutputFileName', style: "text-wrap: nowrap", category: 'FILE & CHANNEL INFO' },
      { title: 'Channel Name', value: 'channelName1', style: "text-wrap: nowrap", category: 'FILE & CHANNEL INFO' },
      { title: 'Connector Type', value: 'ConnectorType', style: "text-wrap: nowrap", category: 'FILE & CHANNEL INFO' },

      // Date & Time Range
      { title: 'Transaction Start Date & Time', value: 'transStartDateTime', style: "text-wrap: nowrap", category: 'DATE & TIME RANGE' },
      { title: 'Transaction End Date & Time', value: 'transEndDateTime', style: "text-wrap: nowrap", category: 'DATE & TIME RANGE' },
    ],

    visibleColumns: [],
    data: [],
    dataLoading: false,
    filterRecordNum: null,
    processingMessage: '',
  }),
  getters: {
    getData: (state) => {
      return state.data
    },
    getColumns: (state) => {
      return state.defaultColumns
    },
    getDataLoad: (state) => {
      return state.dataLoading
    }
  },
  actions: {
    setFilterRecordNum(recordNum) {
      this.filterRecordNum = recordNum;
    },
    clearFilterRecordNum() {
      this.filterRecordNum = null;
    },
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

    
    // async loadData() {
    //   this.dataLoading = true
    //   const headers = { 'Content-Type': 'text/plain' };
    //   const reqObj = {
    //     messageId: '',
    //     fileName: '',
    //     transactionType: '',
    //     reference: '',
    //     alternateReference: '',
    //     originalReference: '',
    //     partner_GSId: '',
    //     org_GSID: '',
    //     partner_ISAID: '',
    //     org_ISAID: '',
    //     isa_CtrlNum: '',
    //     gs_CtrlNum: '',
    //     transStatus: '',
    //     ErrorType: '',
    //     channelName: '',
    //     ConnectorType: '',
    //     OutputFileName: '',
    //     transStartDateTime: '',
    //     transEndDateTime: '',
    //     Sender: '',
    //     Receiver: '',
    //     action: ''
    //   }
    //   // let dataFound = false;
    //   // let weeksBack = 1;

    //   try {
    //     const res = await axios.post(`${process.env.VUE_APP_DOCUMENT_SEARCH_URL}`, JSON.stringify(reqObj), { headers });
    //     console.log('onload Document search res', res);
    //     //  Case 1: filterRecordNum is set — no org filtering
    //     // const allResponseData = res.data;
    //     if (this.filterRecordNum) {
    //       const userInfoString = JSON.parse(sessionStorage.getItem('user_info'));
    //       const orgId = userInfoString.organizationId;

    //       const filtered = res.data.filter(item =>
    //         item.messageId == this.filterRecordNum &&
    //         item.organizationId == orgId // Add organization filter
    //       );

    //       const sorted = filtered.map((item, index) => ({ ...item, id: index }));
    //       this.data = sorted;
    //       this.lastWeekData = sorted;
    //       return; //  skip week logic if filterRecordNum is set
    //     }
    //     let dataFound = false;
    //     let weeksBack = 1;
    //     const userInfoString = JSON.parse(sessionStorage.getItem('user_info'));
    //     const orgId = userInfoString.organizationId; // Retrieve orgId from sessionStorage
    //     console.log(orgId, 'orgId')
    //     const orgIdfiltereddata = res.data.filter(item => item.organizationId == orgId); // Use loose equality to match string vs number
    //     console.log(orgIdfiltereddata, 'ffffffffffffffffffff')
    //     if (orgIdfiltereddata != 0) {
    //       const allData = orgIdfiltereddata.map((item, index) => ({
    //         ...item,
    //         id: index
    //       }));

    //       while (!dataFound) {
    //         const oneWeekAgo = new Date();
    //         oneWeekAgo.setHours(0, 0, 0, 0);
    //         oneWeekAgo.setDate(oneWeekAgo.getDate() - 8 * weeksBack);

    //         const filteredData = allData.filter(item =>
    //           new Date(item.transEndDateTime) >= oneWeekAgo
    //         );

    //         if (filteredData.length > 0) {
    //           dataFound = true;
    //           const sortedData = filteredData.sort((a, b) => new Date(b.transEndDateTime) - new Date(a.transEndDateTime));
    //           sortedData.forEach((item, index) => item.id = index);
    //           this.data = sortedData;
    //           this.lastWeekData = sortedData;
    //           return this.data;
    //         } else {
    //           weeksBack++;
    //         }
    //       }
    //     }

    //   } catch (error) {
    //     console.log('onload Document search error', error)
    //   } finally {
    //     this.dataLoading = false;
    //   }
    //   // }
    //   // console.log(this.data,'storedata')
    // },
  async loadData() {
  this.dataLoading = true;
  const userInfo = JSON.parse(localStorage.getItem('user_info'));
  const headers = { 'Content-Type': 'text/plain' };
  const reqObj = {
    messageId: '',
    fileName: '',
    transactionType: '',
    reference: '',
    alternateReference: '',
    originalReference: '',
    partner_GSId: '',
    org_GSID: '',
    partner_ISAID: '',
    org_ISAID: '',
    isa_CtrlNum: '',
    gs_CtrlNum: '',
    transStatus: '',
    ErrorType: '',
    channelName: '',
    ConnectorType: '',
    OutputFileName: '',
    transStartDateTime: '',
    transEndDateTime: '',
    Sender: '',
    Receiver: '',
    action: '',
    organizationId: "",
    organizationName: "",
  };
    if (userInfo.roleType !== "SuperAdmin") {
    reqObj.organizationId = userInfo.organizationId;
    reqObj.organizationName = userInfo.organizationName;
  }

  try {
    const res = await axios.post(`${process.env.VUE_APP_DOCUMENT_SEARCH_URL}`, JSON.stringify(reqObj), { headers });

    if (!res?.data || !Array.isArray(res.data)) {
      console.warn('Invalid response format from API');
      const s3Only = await this.loadS3Files([]);
      this.data = s3Only;
      this.lastTwoMonthsData = s3Only;
      return s3Only;
    }

    // ✅ Filter by organization
    // const userInfoString = JSON.parse(sessionStorage.getItem('user_info'));
    // const orgId = userInfoString?.organizationId;
    // const orgFilteredData = res.data.filter(item => item.organizationId == orgId);

    // ✅ Define date range (2 months back, 12:00 AM → now)
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 2);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(); // current date and time

    // ✅ Filter safely for valid transEndDateTime
    const lastTwoMonthsData = res.data.filter(item => {
        if (!item.transEndDateTime) return false;
        const transDate = new Date(item.transEndDateTime);
        return transDate >= startDate && transDate <= endDate;
      })
      .sort((a, b) => new Date(b.transEndDateTime) - new Date(a.transEndDateTime))
      .map((item, index) => ({ ...item, id: index }));

    const s3Files = await this.loadS3Files(lastTwoMonthsData);
    const combined = s3Files.concat(lastTwoMonthsData || []).map((item, index) => ({ ...item, id: index }));
    this.data = combined;
    this.lastTwoMonthsData = combined;

    console.log('Filtered lastTwoMonthsData:', this.lastTwoMonthsData);
    return this.lastTwoMonthsData;
  } catch (error) {
    console.error('onload Document search error:', error);
    const s3Only = await this.loadS3Files([]);
    this.data = s3Only;
    this.lastTwoMonthsData = s3Only;
    return s3Only;
  } finally {
    this.dataLoading = false;
  }
},

    async loadS3Files(existingRows) {
      try {
        const files = await listObjects('mirth-input/partner-input/');
        const known = new Set((existingRows || []).map(item => item.fileName).filter(Boolean));
        return files
          .filter(file => file.fileName && !known.has(file.fileName))
          .map(file => ({
            ...file,
            senderId: '',
            receiverId: '',
            reference: file.key,
            isa_CtrlNum: '',
            transStartDateTime: '',
            transEndDateTime: '',
          }));
      } catch (error) {
        console.error('S3 document list error:', error);
        return [];
      }
    },

    async filterData(searchRequest) {
      // eslint-disable-next-line no-debugger
debugger;
      this.dataLoading = true
      const headers = { 'Content-Type': 'text/plain' };
        const userInfo = JSON.parse(localStorage.getItem('user_info'));
        if (userInfo.roleType === "SuperAdmin") {
          searchRequest.organizationId = "";
          searchRequest.organizationName = "";
        }
      try {
        const res = await axios.post(`${process.env.VUE_APP_DOCUMENT_SEARCH_URL}`, JSON.stringify(searchRequest), { headers })
        console.log('onfilter doc search res ', res)
        
        if (!res?.data || res.data === '') {
          this.data = [];
          return;
        }
        
        // ✅ Define date range (2 months back, 12:00 AM → now)
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 2);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(); // current date and time

        // ✅ Filter results within 2 months range
        let filteredRecords = res.data.filter(item => {
          if (!item.transEndDateTime) return false;
          const transDate = new Date(item.transEndDateTime);
          return transDate >= startDate && transDate <= endDate;
        });

        // Sort by date descending
        let sortedRecords = filteredRecords.sort((a, b) => new Date(b.transEndDateTime) - new Date(a.transEndDateTime));
        
        // Add id to each record
        const data = sortedRecords.map((item, index) => {
          return {
            ...item,
            id: index + 1
          };
        });
        
        this.data = data;
        console.log('Filtered data within 2 months:', this.data);
        return this.data;
      } catch (error) {
        console.log('onfilter doc search error', error)
      } finally {
        this.dataLoading = false;
      }
    },
    addNewData(newItem) {
      this.data.push(newItem)
    },
    updatedData(updatedItem) {
      const index = this.data.findIndex((item) => item.id === updatedItem.id);
      if (index !== -1) {
        this.data.splice(index, 1, updatedItem);
        console.log('data arr', this.data)
      }
    },
    deleteData(updatedValues) {
      console.log('update values', updatedValues)
      this.data = updatedValues;
      console.log('after delete data', this.data)
    }
  },
})