import { defineStore } from 'pinia';
import axios from 'axios';
import { logEvent } from '@/utils/LogsUtilities';
export const useIncidentsStore = defineStore('IncidentsStore',{
    state:()=>({
    defaultColumns:[
      { title: 'Incident Number', value: 'incidentNumber', width:'', style: "text-wrap: nowrap" },
      { title: 'Status', value: 'status', width:'', style: "text-wrap: nowrap" },
      { title: 'Priority', value: 'priority', width:'', style: "text-wrap: nowrap" },
      { title: 'Subject', value: 'subject', width:'', style: "text-wrap: nowrap" },
      // { title: 'Description', value: 'description', width:'', style: "text-wrap: nowrap" },
      { title: 'Created At', value: 'created_at', width:'', style: "text-wrap: nowrap" },
      { title: 'Due By', value: 'due_by' ,width:'', style: "text-wrap: nowrap" },
      { title: 'Attachment', value: 'content' ,width:'', style: "text-wrap: nowrap" },
      { title: 'Assignee', value: 'assignee' ,width:'', style: "text-wrap: nowrap" },
      // { title: 'Description', value: 'description' ,width:'', style: "text-wrap: nowrap" }
    ],
    originalData: [], // Store original data for local filtering
    allColumns: [
      // 🔹 Identifiers
      { title: 'IncidentNumber', value: 'incidentNumber', width: '', style: 'text-wrap: nowrap', category: 'Identifiers' },
      { title: 'Email Config Id', value: 'email_config_id', width: '', style: 'text-wrap: nowrap', category: 'Identifiers' },
      { title: 'Group Id', value: 'group_id', width: '', style: 'text-wrap: nowrap', category: 'Identifiers' },
      { title: 'Company Id', value: 'company_id', width: '', style: 'text-wrap: nowrap', category: 'Identifiers' },
      { title: 'Requester Id', value: 'requester_id', width: '', style: 'text-wrap: nowrap', category: 'Identifiers' },
      { title: 'Responder Id', value: 'responder_id', width: '', style: 'text-wrap: nowrap', category: 'Identifiers' },
      { title: 'Product Id', value: 'product_id', width: '', style: 'text-wrap: nowrap', category: 'Identifiers' },

      // 🔹 Communication
      { title: 'Cc Emails', value: 'cc_emails', width: '', style: 'text-wrap: nowrap', category: 'Communication' },
      { title: 'Fwd Emails', value: 'fwd_emails', width: '', style: 'text-wrap: nowrap', category: 'Communication' },
      { title: 'Reply Cc Emails', value: 'reply_cc_emails', width: '', style: 'text-wrap: nowrap', category: 'Communication' },
      { title: 'Ticket Cc Emails', value: 'ticket_cc_emails', width: '', style: 'text-wrap: nowrap', category: 'Communication' },
      { title: 'Ticket Bcc Emails', value: 'ticket_bcc_emails', width: '', style: 'text-wrap: nowrap', category: 'Communication' },
      { title: 'Support Email', value: 'support_email', width: '', style: 'text-wrap: nowrap', category: 'Communication' },
      { title: 'To Emails', value: 'to_emails', width: '', style: 'text-wrap: nowrap', category: 'Communication' },

      // 🔹 Status & Priority
      { title: 'Priority', value: 'priority', width: '', style: 'text-wrap: nowrap', category: 'Status & Priority' },
      { title: 'Status', value: 'status', width: '', style: 'text-wrap: nowrap', category: 'Status & Priority' },
      { title: 'Source', value: 'source', width: '', style: 'text-wrap: nowrap', category: 'Status & Priority' },
      { title: 'Type', value: 'type', width: '', style: 'text-wrap: nowrap', category: 'Status & Priority' },
      { title: 'Association Type', value: 'association_type', width: '', style: 'text-wrap: nowrap', category: 'Status & Priority' },
      { title: 'Tags', value: 'tags', width: '', style: 'text-wrap: nowrap', category: 'Status & Priority' },
      { title: 'Custom Fields', value: 'custom_fields', width: '', style: 'text-wrap: nowrap', category: 'Status & Priority' },

      // 🔹 Dates & Deadlines
      { title: 'Due By', value: 'due_by', width: '', style: 'text-wrap: nowrap', category: 'Dates' },
      { title: 'Fr Due By', value: 'fr_due_by', width: '', style: 'text-wrap: nowrap', category: 'Dates' },
      { title: 'Nr Due By', value: 'nr_due_by', width: '', style: 'text-wrap: nowrap', category: 'Dates' },
      { title: 'Created At', value: 'created_at', width: '', style: 'text-wrap: nowrap', category: 'Dates' },
      { title: 'Updated At', value: 'updated_at', width: '', style: 'text-wrap: nowrap', category: 'Dates' },

      // 🔹 Escalation
      { title: 'Fr Escalated', value: 'fr_escalated', width: '', style: 'text-wrap: nowrap', category: 'Escalation' },
      { title: 'Is Escalated', value: 'is_escalated', width: '', style: 'text-wrap: nowrap', category: 'Escalation' },
      { title: 'Nr Escalated', value: 'nr_escalated', width: '', style: 'text-wrap: nowrap', category: 'Escalation' },

      // 🔹 Sentiment
      { title: 'Sentiment Score', value: 'sentiment_score', width: '', style: 'text-wrap: nowrap', category: 'Sentiment' },
      { title: 'Initial Sentiment Score', value: 'initial_sentiment_score', width: '', style: 'text-wrap: nowrap', category: 'Sentiment' },

      // 🔹 Misc
      { title: 'Spam', value: 'spam', width: '', style: 'text-wrap: nowrap', category: 'Misc' },
      { title: 'Subject', value: 'subject', width: '', style: 'text-wrap: nowrap', category: 'Misc' },
      { title: 'Structured Description', value: 'structured_description', width: '', style: 'text-wrap: nowrap', category: 'Misc' },
      { title: 'Associated Tickets Count', value: 'associated_tickets_count', width: '', style: 'text-wrap: nowrap', category: 'Misc' },
    ],

  visibleColumns: [],
    data:[],    
    dataLoading:false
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

  actions:{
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
    
    // Helper function to extract text from ProseMirror/Tiptap document structure
    extractTextFromDescription(description) {
      if (!description) {
        return '';
      }

      // If it's already a string, return it
      if (typeof description === 'string') {
        return description;
      }

      // If it's not an object, return empty string
      if (typeof description !== 'object') {
        return '';
      }

      // Handle ProseMirror/Tiptap document structure
      const extractText = (node) => {
        if (!node) return '';

        // If node is an array, process each item
        if (Array.isArray(node)) {
          return node.map(item => extractText(item)).join('');
        }

        // If node has text property, return it
        if (node.text && typeof node.text === 'string') {
          return node.text;
        }

        // If node has content array, recursively extract text from each item
        if (node.content && Array.isArray(node.content)) {
          return node.content.map(item => extractText(item)).join('');
        }

        return '';
      };

      // Handle different possible structures
      // Structure: { type: "doc", content: [...] }
      if (description.content) {
        return extractText(description.content);
      }

      // If description itself is an array
      if (Array.isArray(description)) {
        return extractText(description);
      }

      return '';
    },
    
    // Fetch full incident details by key (for modal)
    async fetchIncidentDetails(incidentKey) {
      try {
        const res = await axios.get(`${process.env.VUE_APP_RETRIEVE_INCIDENTS}`);
        console.log('fetch incident details res', res);

        // Find the incident by key
        const issues = Array.isArray(res.data?.issues) ? res.data.issues : [];
        const issue = issues.find(i => i.key === incidentKey);
        
        if (!issue) {
          return null;
        }

        const f = issue.fields || {};
        const firstAttachment =
          Array.isArray(f.attachment) && f.attachment.length
            ? f.attachment[0]
            : null;
        
        // Get all attachments
        const allAttachments = Array.isArray(f.attachment) ? f.attachment.map(att => ({
          id: att.id,
          filename: att.filename || 'Unknown',
          content: att.content || null,
          mimeType: att.mimeType || att.contentType || 'application/octet-stream',
          size: att.size || 0,
          created: att.created || null
        })) : [];

        return {
          id: issue.id,
          incidentNumber: issue.key,
          subject: f.summary || '',
          description: this.extractTextFromDescription(f.description) || '',
          priority: f.priority?.name || 'Unknown',
          created_at: f.created || null,
          due_by: f.duedate || null,
          status: f.status?.statusCategory?.name || f.status?.name || 'Unknown',
          assignee: f.assignee?.displayName || f.assignee?.name || f.assignee?.emailAddress || null,
          assigneeAvatar: f.assignee?.avatarUrls?.['48x48'] || f.assignee?.avatarUrls?.['32x32'] || null,
          assigneeAccountId: f.assignee?.accountId || null,
          attachment: firstAttachment?.content || null,
          content: firstAttachment?.content || null,
          attachmentFilename: firstAttachment?.filename || null,
          attachmentId: firstAttachment?.id || null,
          attachments: allAttachments, // All attachments array
          // Comments from API
          comments: Array.isArray(f.comment?.comments) ? f.comment.comments.map(comment => ({
            id: comment.id,
            text: this.extractTextFromDescription(comment.body) || comment.body || '',
            author: comment.author?.displayName || comment.author?.name || comment.author?.emailAddress || 'Unknown',
            authorAvatar: comment.author?.avatarUrls?.['48x48'] || comment.author?.avatarUrls?.['32x32'] || null,
            timestamp: comment.created || comment.updated || new Date().toISOString(),
            updated: comment.updated || null
          })) : []
        };
      } catch (error) {
        console.log('fetch incident details error', error);
        return null;
      }
    },
    
    async loadData() {
      this.dataLoading = true;
      try {
        const res = await axios.get(`${process.env.VUE_APP_RETRIEVE_INCIDENTS}`);
        console.log('onload incidents res', res);

        // Jira-style: res.data.issues is the array
        const issues = Array.isArray(res.data?.issues) ? res.data.issues : [];

        const data = issues.map((issue, idx) => {
          const f = issue.fields || {};
          const firstAttachment =
            Array.isArray(f.attachment) && f.attachment.length
              ? f.attachment[0]
              : null;

          return {
            // for grid
            id: idx,
            // 🔹 Incident Number: "DEXA-131"
            incidentNumber: issue.key,
            // 🔹 Subject
            subject: f.summary || '',
            // 🔹 Attachment: content url of first attachment
            attachment: firstAttachment?.content || null,   // ✅ already good
            // If you want a separate content field:
            content: firstAttachment?.content || null,
            // 🔹 Attachment filename for download
            attachmentFilename: firstAttachment?.filename || null,
            // 🔹 Attachment ID for backend proxy
            attachmentId: firstAttachment?.id || null,
            // 🔹 Priority: e.g. "Medium"
            priority: f.priority?.name || 'Unknown',
            // 🔹 Created On
            created_at: f.created || null,
            // 🔹 Due Date
            due_by: f.duedate || null,
            // 🔹 Status: statusCategory.key (e.g. "new")
            status: f.status?.statusCategory?.name
              || f.status?.name
              || 'Unknown',
            // 🔹 Assignee: assignee displayName (primary), fallback to name or emailAddress
            assignee: f.assignee?.displayName || f.assignee?.name || f.assignee?.emailAddress || null,
            assigneeAvatar: f.assignee?.avatarUrls?.['48x48'] || f.assignee?.avatarUrls?.['32x32'] || null,
            assigneeAccountId: f.assignee?.accountId || null,
            // 🔹 Description: extract text from ProseMirror/Tiptap document structure
            description: this.extractTextFromDescription(f.description) || '',
          };
        });

        // Optional: sort by created_at (newest first)
        data.sort((a, b) => {
          const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
          const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
          return bTime - aTime;
        });

        this.data = data;
        this.originalData = [...data]; // Store original data for local filtering
      } catch (error) {
        console.log('onload incidents search error', error);
      } finally {
        this.dataLoading = false;
      }
    },

    // Filter incidents locally without API call
    filterData(filterDataReq) {
      // eslint-disable-next-line no-debugger
      debugger;
      
      console.log('filterData called with:', filterDataReq);
      console.log('originalData length:', this.originalData.length);
      console.log('current data length:', this.data.length);
      
      // Use originalData as the source for filtering
      const sourceData = this.originalData.length > 0 ? this.originalData : this.data;
      console.log('sourceData length:', sourceData.length);
      
      const filteredData = sourceData.filter(record => {
        return Object.entries(filterDataReq).every(([key, value]) => {
          // Skip empty filter values
          if (!value || value === '') return true;
          
          const recordValue = record[key];
          console.log(`Comparing key: ${key}, recordValue: "${recordValue}", searchValue: "${value}"`);
          
          // Handle null/undefined record values
          if (recordValue === null || recordValue === undefined) return false;
          
          // Case-insensitive partial match for string values
          if (typeof recordValue === 'string' && typeof value === 'string') {
            const matches = recordValue.toLowerCase().includes(value.toLowerCase());
            console.log(`String match result: ${matches}`);
            return matches;
          }
          
          // Exact match for other types
          return recordValue === value;
        });
      });
      
      console.log('Filtered incidents data count:', filteredData.length);
      console.log('Filtered incidents data:', filteredData);
      this.data = filteredData;
    },

    // Reset data to original (for clearing filters)
    resetFilteredData() {
      if (this.originalData.length > 0) {
        this.data = [...this.originalData];
      }
    },

    async updatedData(updatedItem) {
       // eslint-disable-next-line no-debugger
debugger;
      const headers = { 'Content-Type': 'text/plain' };

      const statusReverseMap = {
        'To Do': 11,
        'In Progress': 21,
        'Done': 31
      };

      const priorityReverseMap = {
        'Highest': 1,
        'High': 2,
        'Medium': 3,
        'Low': 4,
        'Lowest': 5
      };

      const normalizeStatus = (val) =>
        statusReverseMap[val] !== undefined ? statusReverseMap[val] : val;

      const normalizePriority = (val) =>
        priorityReverseMap[val] !== undefined ? priorityReverseMap[val] : val;

      // current edited values (normalized)
      // Only normalize if the value is provided (not undefined)
      const updatedStatus   = updatedItem.status !== undefined ? normalizeStatus(updatedItem.status) : undefined;
      const updatedPriority = updatedItem.priority !== undefined ? normalizePriority(updatedItem.priority) : undefined;
      const updatedSubject  = updatedItem.subject;

      // original values from when row was first loaded
      const originalStatus   = normalizeStatus(updatedItem.originalStatus);
      const originalPriority = normalizePriority(updatedItem.originalPriority);
      const originalSubject  = updatedItem.originalSubject;

      const statusChanged   = originalStatus   !== undefined && updatedStatus   !== originalStatus;
      const priorityChanged = originalPriority !== undefined && updatedPriority !== originalPriority;
      const subjectChanged  = originalSubject  !== undefined && updatedSubject  !== originalSubject;
      // Only consider assignee changed if assigneeAccountId is explicitly provided AND different from original
      const originalAssigneeAccountId = updatedItem.originalAssigneeAccountId;
      const assigneeChanged = updatedItem.assigneeAccountId !== undefined 
        && updatedItem.assigneeAccountId !== originalAssigneeAccountId;
      const commentProvided = updatedItem.comment !== undefined 
        && updatedItem.comment !== null 
        && String(updatedItem.comment).trim() !== '';
      
    console.log('originalStatus:', updatedItem.originalStatus);
    console.log('updatedStatus:', updatedItem.status);
      
      // If only assignee is being updated, send only ISSUE_KEY and accountId
      // Also check that description is not being updated
      const descriptionChanged = updatedItem.description !== undefined;
      if (assigneeChanged && !statusChanged && !priorityChanged && !subjectChanged && !commentProvided && !descriptionChanged) {
        const reqObj = {
          ISSUE_KEY: updatedItem.incidentNumber,
          accountId: updatedItem.assigneeAccountId || null
        };
        
        console.log('Final payload (assignee only):', reqObj);
        
        try {
          const res = await axios.post(
            `${process.env.VUE_APP_UPDATE_INCIDENTS}`,
            JSON.stringify(reqObj),
            { headers }
          );
          console.log('updated incidents res', res);
          logEvent('Update', `Updated Incident Assignee: ${reqObj.ISSUE_KEY}`, reqObj);
          this.loadData();
          return;
        } catch (error) {
          console.log('updated incidents error', error);
          throw error;
        }
      }

      // If only comment is being added, send ISSUE_KEY and comment
      if (commentProvided && !statusChanged && !priorityChanged && !subjectChanged && !assigneeChanged) {
        const reqObj = {
          ISSUE_KEY: updatedItem.incidentNumber,
          comment: updatedItem.comment
        };

        console.log('Final payload (comment only):', reqObj);

        try {
          const res = await axios.post(
            `${process.env.VUE_APP_UPDATE_INCIDENTS}`,
            JSON.stringify(reqObj),
            { headers }
          );
          console.log('add comment via updatedData res', res);
          logEvent('Update', `Added comment to Incident: ${reqObj.ISSUE_KEY}`, reqObj);
          // Comments don't require full reload of incidents grid
          return;
        } catch (error) {
          console.log('add comment via updatedData error', error);
          throw error;
        }
      }
      
      // For other updates (status, priority, subject, description)
      const reqObj = {
        id: updatedItem.incidentNumber
      };

      // RULE:
      // 1️⃣ if status changed → only send id and status, priority and subject must be empty strings
      if (statusChanged && updatedStatus !== undefined) {
        reqObj.status = updatedStatus;
        reqObj.priority = "";
        reqObj.subject = "";
      }
      // 2️⃣ else if priority changed → send id, priority, and subject (existing), status must be empty string
      else if (priorityChanged && updatedPriority !== undefined) {
        reqObj.status = "";
        reqObj.priority = updatedPriority;
        reqObj.subject = updatedItem.subject !== undefined ? updatedSubject : "";
      }
      // 3️⃣ else if subject changed → send id, subject, and priority (existing), status must be empty string
      else if (subjectChanged && updatedSubject !== undefined) {
        reqObj.status = "";
        reqObj.priority = updatedItem.priority !== undefined ? (updatedPriority !== undefined ? updatedPriority : updatedItem.priority) : "";
        reqObj.subject = updatedSubject;
      }

      // 🔹 Include description when provided (for modal subject/description updates)
      if (updatedItem.description !== undefined) {
        reqObj.ISSUE_KEY = updatedItem.incidentNumber;
        reqObj.description = updatedItem.description;
      }

      // Add assignee if it's being updated along with other fields
      if (updatedItem.assigneeAccountId !== undefined) {
        reqObj.ISSUE_KEY = updatedItem.incidentNumber;
        reqObj.accountId = updatedItem.assigneeAccountId ?? null;
      } else if (updatedItem.assignee !== undefined) {
        // Fallback for backward compatibility
        reqObj.assignee = updatedItem.assignee;
      }

      console.log('Final payload:', reqObj);

      try {
        const res = await axios.post(
          `${process.env.VUE_APP_UPDATE_INCIDENTS}`,
          JSON.stringify(reqObj),
          { headers }
        );
        console.log('updated incidents res', res);
        logEvent('Update', `Updated Incident: ${reqObj.id}`, reqObj);
        this.loadData();
      } catch (error) {
        console.log('updated incidents error', error);
      }
    }
  }
})
