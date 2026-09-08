<template>
  <div
    class="modal fade incident-details-modal d-flex align-items-center justify-content-center"
    :class="{ 'd-block': showModal, 'show': showModal }"
    @mousedown.self="closeModal"
  >
    <div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
      <div class="modal-content position-relative">
        <!-- Modal Header -->
        <div class="d-flex justify-content-between align-items-center p-3 border-bottom">
          <div class="d-flex align-items-center gap-3">
            <h5 class="m-0" style="color: #475569; font-size: 18px; font-weight: 600;">{{ localIncidentData.incidentNumber || incidentData.incidentNumber || 'Incident Details' }}</h5>
            <!-- <span class="badge status-badge" :class="getStatusClass(localIncidentData.status || incidentData.status)">
              {{ localIncidentData.status || incidentData.status || 'Unknown' }}
            </span> -->
          </div>
          <a type="button" class="btn-close-icon" @click="closeModal">
            <img src="@/assets/newIcons/close-icon.png" />
          </a>
        </div>

        <!-- Modal Body -->
        <div class="modal-body p-0">
          <div class="row g-0">
            <!-- Left Column - Details -->
            <div class="col-md-7 border-end">
              <div class="p-3">
                <!-- Subject Title -->
                <div class="mb-3">
                  <!-- View mode -->
                  <div v-if="!isEditingSubject">
                    <h4 
                      class="subject-title" 
                      style="cursor: pointer;"
                      @click="startEditSubject"
                    >
                      {{ localIncidentData.subject || incidentData.subject || 'No subject' }}
                    </h4>
                  </div>
                  <!-- Edit mode -->
                  <div v-else>
                    <input
                      v-model="subjectDraft"
                      class="form-control subject-input"
                      type="text"
                      @keydown.enter="saveSubject"
                      @keydown.esc="cancelSubjectEdit"
                      ref="subjectInputRef"
                    />
                    <div class="mt-2 d-flex gap-2 justify-content-end">
                      <button
                        class="btn save-btn"
                        :disabled="isSavingSubject || !subjectDraft.trim()"
                        @click="saveSubject"
                      >
                        Save
                      </button>
                      <button
                        class="btn cancel-btn"
                        :disabled="isSavingSubject"
                        @click="cancelSubjectEdit"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
                
                <!-- Description Section -->
                <div class="mb-4">
                  <div class="d-flex align-items-center justify-content-between mb-2">
                    <h6 class="m-0 fw-bold">Description</h6>
                    <div class="d-flex align-items-center gap-2">
                      <button 
                        v-if="!isEditingDescription"
                        class="btn btn-sm btn-link p-0 me-2"
                        @click="startEditDescription"
                        style="color: #475569;"
                      >
                        Edit Description
                      </button>
                      <button 
                        class="btn btn-sm btn-link p-0 text-decoration-none"
                        @click="toggleDescription"
                      >
                        <img 
                          :src="descriptionExpanded ? require('@/assets/newIcons/top-arrow.png') : require('@/assets/newIcons/down-arrow.png')" 
                          style="width: 16px; height: 16px;"
                        />
                      </button>
                    </div>
                  </div>
                  <div v-if="descriptionExpanded">
                    <!-- View mode -->
                    <div v-if="!isEditingDescription" class="description-content-wrapper">
                      <p class="description-text-normal mb-0">
                        {{ parsedDescription.text }}
                      </p>
                      <p v-if="parsedDescription.markerText" class="description-text-normal mt-2 mb-0 fw-bold">
                        {{ parsedDescription.markerText }}
                      </p>
                      <p v-if="parsedDescription.textAfterCode" class="description-text-normal mt-3 mb-0">
                        {{ parsedDescription.textAfterCode }}
                      </p>
                    </div>
                    <!-- Edit mode -->
                    <div v-else>
                      <textarea
                        v-model="descriptionDraft"
                        class="form-control description-textarea"
                        rows="8"
                      ></textarea>
                      <div class="mt-2 d-flex gap-2 justify-content-end">
                        <button
                          class="btn save-btn"
                          :disabled="isSavingDescription || !descriptionDraft.trim()"
                          @click="saveDescription"
                        >
                          Save
                        </button>
                        <button
                          class="btn cancel-btn"
                          :disabled="isSavingDescription"
                          @click="cancelDescriptionEdit"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- XML Code Section -->
                <div v-if="parsedDescription.sourceCode" class="mb-4">
                  <div class="d-flex align-items-center justify-content-between xml-heading-wrapper">
                    <h6 class="m-0 fw-bold" style="color: #475569;">Xml Code</h6>
                    <!-- <button 
                      class="btn btn-sm btn-link p-0 text-decoration-none"
                      @click="startEditSourceCode"
                    >
                      Edit Source Code
                    </button> -->
                  </div>
                  <div v-if="!isEditingSourceCode" class="source-code-container">
                    <div class="source-code-wrapper">
                      <div class="line-numbers">
                        <span 
                          v-for="(lineNum, index) in editorLineNumbers" 
                          :key="index"
                          class="line-number"
                        >
                          {{ lineNum }}
                        </span>
                      </div>
                      <pre class="source-code-content"><code v-html="highlightedXmlCode"></code></pre>
                    </div>
                  </div>
                  <div v-else class="source-code-container">
                    <div class="source-code-wrapper">
                      <div class="line-numbers">
                        <span 
                          v-for="(lineNum, index) in editorLineNumbersEdit" 
                          :key="index"
                          class="line-number"
                        >
                          {{ lineNum }}
                        </span>
                      </div>
                      <div
                        ref="editableCodeRef"
                        contenteditable="true"
                        class="source-code-editable"
                        @input="handleCodeInput"
                        @paste="handleCodePaste"
                        @keydown="handleCodeKeydown"
                      ></div>
                    </div>
                    <div class="mt-2 d-flex gap-2 justify-content-end">
                      <button
                        class="btn save-btn"
                        :disabled="isSavingSourceCode"
                        @click="saveSourceCode"
                      >
                        Save
                      </button>
                      <button
                        class="btn cancel-btn"
                        :disabled="isSavingSourceCode"
                        @click="cancelSourceCodeEdit"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Attachments Section -->
                <div v-if="attachmentsList && attachmentsList.length > 0" class="mb-4">
                  <div class="d-flex align-items-center justify-content-between mb-2">
                    <h6 class="m-0 fw-bold" style="color: #475569;">Attachments</h6>
                  </div>
                  <div class="attachments-container">
                    <div 
                      v-for="(attachment, index) in attachmentsList" 
                      :key="attachment.id || index"
                      class="attachment-card"
                      @click="viewAttachment(attachment)"
                    >
                      <div class="attachment-preview">
                        <div class="attachment-placeholder">
                          <img 
                            v-if="isImageFile(attachment.mimeType)" 
                            :src="getAttachmentPreviewUrl(attachment)" 
                            :alt="attachment.filename"
                            class="attachment-image"
                            @error="handleImageError"
                          />
                          <div v-else class="attachment-icon">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                              <path d="M14 2V8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                          </div>
                        </div>
                      </div>
                      <div class="attachment-info">
                        <div class="attachment-name" :title="attachment.filename">
                          {{ truncateFilename(attachment.filename) }}
                        </div>
                        <div class="attachment-actions">
                          <button 
                            class="btn-download"
                            @click.stop="downloadAttachment(attachment)"
                            :title="`Download ${attachment.filename}`"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                              <path d="M7 10L12 15L17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                              <path d="M12 15V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Attachment Viewer Modal -->
                <div 
                  v-if="selectedAttachment" 
                  class="attachment-viewer-overlay"
                  @click.self="closeAttachmentViewer"
                >
                  <div class="attachment-viewer-modal">
                    <div class="attachment-viewer-header">
                      <h5 class="m-0">{{ selectedAttachment.filename }}</h5>
                      <div class="attachment-viewer-actions">
                        <button 
                          class="btn-download-header"
                          @click="downloadAttachment(selectedAttachment)"
                          :title="`Download ${selectedAttachment.filename}`"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M7 10L12 15L17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M12 15V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                        <button 
                          class="btn-close-viewer"
                          @click="closeAttachmentViewer"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div class="attachment-viewer-content">
                      <img 
                        v-if="isImageFile(selectedAttachment.mimeType)" 
                        :src="attachmentImageUrl" 
                        :alt="selectedAttachment.filename"
                        class="attachment-viewer-image"
                        @error="handleImageError"
                      />
                      <iframe 
                        v-else-if="isPdfFile(selectedAttachment.mimeType)"
                        :src="attachmentPdfUrl"
                        class="attachment-viewer-iframe"
                        frameborder="0"
                      ></iframe>
                      <div 
                        v-else-if="isTextFile(selectedAttachment.mimeType, selectedAttachment.filename)"
                        class="attachment-viewer-text-content"
                      >
                        <div v-if="isLoadingAttachmentContent" class="text-loading">
                          <p>Loading file content...</p>
                        </div>
                        <div v-else class="text-content-wrapper">
                          <pre class="text-content-display">{{ attachmentTextContent }}</pre>
                        </div>
                      </div>
                      <div v-else class="attachment-viewer-text">
                        <p>Preview not available for this file type.</p>
                        <p>Click the download button to view the file.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Comments Section -->
                <div class="comments-section">
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <h6 class="m-0 fw-bold">Activity</h6>
                   
                  </div>
                  <div class="comment-tabs">
                    <button 
                      v-for="(tab, index) in activityTabs" 
                      :key="index"
                      class="comment-tab"
                      :class="{ active: currentActivityTab === index }"
                      @click="currentActivityTab = index"
                    >
                      {{ tab }}
                    </button>
                  </div>
                  <!-- Comments Tab -->
                  <div v-if="currentActivityTab === 0" class="comments-container mt-4">
                    <!-- Add Comment Input -->
                    <div class="add-comment-section mb-4">
                      <div class="d-flex align-items-start gap-2">
                        <div class="user-avatar" :style="{ backgroundColor: getUserColor(currentUser) }">
                          <span class="user-initials">{{ getUserInitials(currentUser) }}</span>
                        </div>
                        <div class="flex-grow-1">
                          <textarea
                            v-model="newComment"
                            class="form-control comment-input"
                            rows="3"
                            placeholder="Add a comment..."
                            @keydown.ctrl.enter="addComment"
                            @keydown.meta.enter="addComment"
                          ></textarea>
                          <div class="d-flex justify-content-end mt-2">
                            <button 
                              class="btn save-btn"
                              :disabled="!newComment.trim()"
                              @click="addComment"
                            >
                              Comment
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Comments List -->
                    <div class="comments-list">
                      <div 
                        v-for="(comment, index) in comments" 
                        :key="index"
                        class="comment-item mb-3"
                      >
                        <div class="d-flex align-items-start gap-2">
                          <div class="user-avatar" :style="{ backgroundColor: getUserColor(comment.author) }">
                            <span class="user-initials">{{ getUserInitials(comment.author) }}</span>
                          </div>
                          <div class="flex-grow-1">
                            <div class="d-flex align-items-center gap-2 mb-1">
                              <span class="fw-bold comment-author">{{ comment.author }}</span>
                              <span class="text-muted comment-time">{{ formatTime(comment.timestamp) }}</span>
                            </div>
                            <div class="comment-text">{{ comment.text }}</div>
                          </div>
                        </div>
                      </div>
                      <div v-if="comments.length === 0" class="text-muted text-center py-4">
                        No comments yet. Be the first to comment!
                      </div>
                    </div>
                  </div>

                  <!-- History Tab -->
                  <!-- <div v-if="currentActivityTab === 1" class="history-container">
                    <div class="history-item" v-for="(history, index) in historyList" :key="index">
                      <div class="d-flex align-items-start gap-2">
                        <div class="history-icon">📝</div>
                        <div class="flex-grow-1">
                          <div class="history-text">
                            <span class="fw-bold">{{ history.user }}</span> {{ history.action }}
                            <span class="text-muted">{{ formatTime(history.timestamp) }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div v-if="historyList.length === 0" class="text-muted text-center py-4">
                      No history available
                    </div>
                  </div> -->
                </div>
              </div>
            </div>

            <!-- Right Column - Details & Assignee -->
            <div class="col-md-5">
              <div class="details-card">
                <h5 class="details-title">Details</h5>
                
                <div class="details-content">
                  <!-- Incident Number -->
                <div class="detail-row">
                  <span class="detail-key">Incident Number</span>
                  <div class="detail-value-wrapper">
                    <span class="detail-value-text">{{ localIncidentData.incidentNumber || incidentData.incidentNumber }}</span>
                  </div>
                </div>
                  <!-- Status -->
                  <div class="detail-row">
                    <span class="detail-key">Status</span>
                    <div class="detail-value-wrapper">
                      <div class="status-select-container">
                        <div 
                          class="status-display"
                          @click="toggleStatusDropdown"
                        >
                          <span v-if="localIncidentData.status || incidentData.status" class="label-pill status-label" :class="getStatusClass(localIncidentData.status || incidentData.status)">
                            {{ localIncidentData.status || incidentData.status }}
                          </span>
                          <span v-else class="text-muted">Select status</span>
                        </div>
                        
                        <!-- Status Dropdown -->
                        <div v-if="statusDropdownOpen" class="status-dropdown-modal" @click.stop>
                          <div 
                            v-for="status in statusOptions" 
                            :key="status"
                            class="status-dropdown-item"
                            :class="{ 'selected': (localIncidentData.status || incidentData.status) === status }"
                            @click="selectStatus(status)"
                          >
                            <span>{{ status }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Priority -->
                  <div class="detail-row">
                    <span class="detail-key">Priority</span>
                    <div class="detail-value-wrapper">
                      <div class="priority-select-container">
                        <div 
                          class="priority-display"
                          @click="togglePriorityDropdown"
                        >
                          <span v-if="localIncidentData.priority || incidentData.priority" class="label-pill priority-label" :class="getPriorityClass(localIncidentData.priority || incidentData.priority)">
                            {{ localIncidentData.priority || incidentData.priority }}
                          </span>
                          <span v-else class="text-muted">Select priority</span>
                        </div>
                        
                        <!-- Priority Dropdown -->
                        <div v-if="priorityDropdownOpen" class="priority-dropdown-modal" @click.stop>
                          <div 
                            v-for="priority in priorityOptions" 
                            :key="priority"
                            class="priority-dropdown-item"
                            :class="{ 'selected': (localIncidentData.priority || incidentData.priority) === priority }"
                            @click="selectPriority(priority)"
                          >
                            <span>{{ priority }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <!-- Assignee -->
                  <div class="detail-row">
                    <span class="detail-key">Assignee</span>
                    <div class="detail-value-wrapper">
                      <div class="assignee-select-container">
                        <div 
                          class="assignee-display"
                          @click="toggleAssigneeDropdown"
                        >
                          <div v-if="localIncidentData.assignee || incidentData.assignee" class="d-flex align-items-center gap-2">
                            <div class="assignee-avatar" :style="{ backgroundColor: getAssigneeColor(localIncidentData.assignee || incidentData.assignee) }">
                              <img 
                                v-if="(localIncidentData.assigneeAvatar || incidentData.assigneeAvatar) && !failedAvatars[localIncidentData.assigneeAvatar || incidentData.assigneeAvatar]"
                                :src="localIncidentData.assigneeAvatar || incidentData.assigneeAvatar"
                                alt="Avatar"
                                class="assignee-img"
                                @error="handleAvatarError(localIncidentData.assigneeAvatar || incidentData.assigneeAvatar)"
                              />
                              <span v-else class="assignee-initials">{{ getAssigneeInitials(localIncidentData.assignee || incidentData.assignee) }}</span>
                            </div>
                            <span class="detail-value-text">{{ localIncidentData.assignee || incidentData.assignee }}</span>
                          </div>
                          <span v-else class="text-muted detail-value-text">Unassigned</span>
                        </div>
                        
                        <!-- Assignee Dropdown -->
                        <div v-if="assigneeDropdownOpen" class="assignee-dropdown-modal" @click.stop>
                          <div 
                            class="assignee-dropdown-item"
                            :class="{ 'selected': !(localIncidentData.assignee || incidentData.assignee) }"
                            @click="selectAssignee(null)"
                          >
                            <img src="@/assets/integration-img-icons/profile.png" alt="Unassigned" class="assignee-option-icon" />
                            <span class="detail-value-text">Unassigned</span>
                          </div>
                          <div 
                            v-for="assignee in assigneesList" 
                            :key="assignee.accountId || assignee.id || assignee.emailAddress"
                            class="assignee-dropdown-item"
                            :class="{ 'selected': (localIncidentData.assignee || incidentData.assignee) === assignee.displayName || (localIncidentData.assignee || incidentData.assignee) === assignee.emailAddress }"
                            @click="selectAssignee(assignee)"
                          >
                            <div class="assignee-option-avatar" :style="{ backgroundColor: getAssigneeColor(assignee.displayName || assignee.emailAddress) }">
                              <img 
                                v-if="assignee.avatarUrls && assignee.avatarUrls['48x48'] && !failedAvatars[assignee.avatarUrls['48x48']]"
                                :src="assignee.avatarUrls['48x48']"
                                alt="Avatar"
                                class="assignee-option-avatar-img"
                                @error="handleAvatarError(assignee.avatarUrls['48x48'])"
                              />
                              <span v-else class="assignee-option-initials">{{ getAssigneeInitials(assignee.displayName || assignee.emailAddress) }}</span>
                            </div>
                            <div class="assignee-option-details">
                              <div class="assignee-option-name">{{ assignee.displayName || assignee.emailAddress || 'Unknown' }}</div>
                              <div v-if="assignee.emailAddress && assignee.emailAddress !== assignee.displayName" class="assignee-option-email">
                                {{ assignee.emailAddress }}
                              </div>
                            </div>
                          </div>
                          <div v-if="assigneesLoading" class="assignee-dropdown-loading">Loading assignees...</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Reporter -->
                  <div class="detail-row">
                    <span class="detail-key">Reporter</span>
                    <div class="detail-value-wrapper">
                      <div class="d-flex align-items-center gap-2">
                        <div class="reporter-avatar">
                          <span class="reporter-initials">{{ getReporterInitials(localIncidentData.reporter || incidentData.reporter || 'DEXA API') }}</span>
                        </div>
                        <span class="detail-value-text">{{ localIncidentData.reporter || incidentData.reporter || 'DEXA API' }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- Due date -->
                  <div class="detail-row">
                    <span class="detail-key">Due date</span>
                    <div class="detail-value-wrapper">
                      <!-- Show placeholder when no date and not editing -->
                      <span 
                        v-if="!dueDateValue && !isEditingDueDate" 
                        class="detail-value-placeholder date-placeholder"
                        @click="startEditingDate('due')"
                      >
                        Add date
                      </span>
                      <!-- Show date input when date exists or when editing -->
                      <div v-else class="date-input-container">
                        <input
                          type="date"
                          :id="'due-date-input'"
                          v-model="dueDateValue"
                          @change="updateDueDate"
                          @focus="setTodayIfEmpty('due')"
                          @blur="isEditingDueDate = false"
                          class="date-input"
                        />
                        <span class="calendar-icon" @click="openDatePicker('due', $event)">
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2H4C2.89543 2 2 2.89543 2 4V12C2 13.1046 2.89543 14 4 14H12C13.1046 14 14 13.1046 14 12V4C14 2.89543 13.1046 2 12 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M10 1V3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M6 1V3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M2 5H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- Time tracking -->
                  <div class="detail-row">
                    <span class="detail-key">Time tracking</span>
                    <div class="detail-value-wrapper">
                      <span class="detail-value-placeholder">No time logged</span>
                    </div>
                  </div>

                  <!-- Content type -->
                  <!-- <div class="detail-row">
                    <span class="detail-key">Content type</span>
                    <div class="detail-value-wrapper">
                      <span class="detail-value-text">{{ localIncidentData.contentType || incidentData.contentType || 'None' }}</span>
                    </div>
                  </div> -->

                  <!-- Publication date -->
                  <!-- <div class="detail-row">
                    <span class="detail-key">Publication date</span>
                    <div class="detail-value-wrapper">
                      <span v-if="localIncidentData.publicationDate || incidentData.publicationDate" class="detail-value-text">
                        {{ formatDateShort(localIncidentData.publicationDate || incidentData.publicationDate) }}
                      </span>
                      <span v-else class="detail-value-placeholder">Add date</span>
                    </div>
                  </div> -->

                  <!-- Start date -->
                  <div class="detail-row">
                    <span class="detail-key">Start date</span>
                    <div class="detail-value-wrapper">
                      <!-- Show placeholder when no date and not editing -->
                      <span 
                        v-if="!startDateValue && !isEditingStartDate" 
                        class="detail-value-placeholder date-placeholder"
                        @click="startEditingDate('start')"
                      >
                        Add date
                      </span>
                      <!-- Show date input when date exists or when editing -->
                      <div v-else class="date-input-container">
                        <input
                          type="date"
                          :id="'start-date-input'"
                          v-model="startDateValue"
                          @change="updateStartDate"
                          @focus="setTodayIfEmpty('start')"
                          @blur="isEditingStartDate = false"
                          class="date-input"
                        />
                        <span class="calendar-icon" @click="openDatePicker('start', $event)">
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2H4C2.89543 2 2 2.89543 2 4V12C2 13.1046 2.89543 14 4 14H12C13.1046 14 14 13.1046 14 12V4C14 2.89543 13.1046 2 12 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M10 1V3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M6 1V3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M2 5H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- Category -->
                  <!-- <div class="detail-row">
                    <span class="detail-key">Category</span>
                    <div class="detail-value-wrapper">
                      <span class="detail-value-text">{{ localIncidentData.category || incidentData.category || 'None' }}</span>
                    </div>
                  </div> -->

                  <!-- Team -->
                  <!-- <div class="detail-row">
                    <span class="detail-key">Team</span>
                    <div class="detail-value-wrapper">
                      <span v-if="localIncidentData.team || incidentData.team" class="detail-value-text">
                        {{ localIncidentData.team || incidentData.team }}
                      </span>
                      <span v-else class="detail-value-placeholder">Add team</span>
                    </div>
                  </div> -->
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, ref, nextTick, watch, computed, onMounted, onBeforeUnmount } from 'vue';
import axios from 'axios';
import { toast } from 'vue3-toastify';
import { useIncidentsStore } from '@/store/incidents/IncidentsStore';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import xml from 'highlight.js/lib/languages/xml';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('xml', xml);

const props = defineProps({
  showModal: {
    type: Boolean,
    required: true
  },
  incidentData: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['close', 'update']);

const incidentsStore = useIncidentsStore();
const descriptionExpanded = ref(true);
const currentActivityTab = ref(0);
const activityTabs = ['Comments'];
const newComment = ref('');
const comments = ref([]);
// const historyList = ref([]);
const assigneeDropdownOpen = ref(false);
const assigneesList = ref([]);
const assigneesLoading = ref(false);
const failedAvatars = ref({});
const statusDropdownOpen = ref(false);
const priorityDropdownOpen = ref(false);

// Options for status & priority
const statusOptions = ['To Do', 'In Progress', 'Done'];
const priorityOptions = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];

const userInfoString = JSON.parse(localStorage.getItem('user_info') || '{}');
const currentUser = userInfoString.username || userInfoString.displayName || 'User';

// Local state for incident data (can be updated with full details)
const localIncidentData = ref({ ...props.incidentData });

// Date inputs
const dueDateValue = ref('');
const startDateValue = ref('');
const isEditingDueDate = ref(false);
const isEditingStartDate = ref(false);

// Flag to track if assignee was just updated locally
const isUpdatingAssignee = ref(false);

// Editing state for description
const isEditingDescription = ref(false);
const descriptionDraft = ref('');
const isSavingDescription = ref(false);

// Editing state for subject
const isEditingSubject = ref(false);
const subjectDraft = ref('');
const isSavingSubject = ref(false);
const subjectInputRef = ref(null);

// Attachments state
const selectedAttachment = ref(null);
const attachmentTextContent = ref('');
const isLoadingAttachmentContent = ref(false);
const blobToken = ref(null);
const attachmentImageUrl = ref('');
const attachmentPdfUrl = ref('');

// Computed property for attachments list
const attachmentsList = computed(() => {
  const attachments = localIncidentData.value.attachments || props.incidentData.attachments || [];
  return Array.isArray(attachments) ? attachments : [];
});

// Computed property to parse description and separate text from source code
const parsedDescription = computed(() => {
  const fullDescription = localIncidentData.value.description || props.incidentData.description || '';
  if (!fullDescription) {
    return { text: '', sourceCode: '', sourceCodeLineNumbers: [], textAfterCode: '', markerText: '' };
  }

  // Look for "script source" or "source code" markers (case insensitive)
  const scriptSourceRegex = /(script\s+source|source\s+code)/i;
  const match = fullDescription.match(scriptSourceRegex);
  
  if (!match) {
    // No source code marker found, return all as description
    return { 
      text: fullDescription.trim(), 
      sourceCode: '', 
      sourceCodeLineNumbers: [],
      textAfterCode: '',
      markerText: ''
    };
  }

  const markerIndex = match.index;
  const markerLength = match[0].length;
  const markerText = match[0]; // Store the marker text
  const startIndex = markerIndex + markerLength;
  
  // Extract text before the marker
  const textBefore = fullDescription.substring(0, markerIndex).trim();
  
  // Extract everything after the marker (excluding the marker itself from code)
  const remainingText = fullDescription.substring(startIndex);
  
  // Find where the source code ends
  // First, look for "LINE NUMBER" (case insensitive)
  const lineNumberRegex = /LINE\s+NUMBER/i;
  const lineNumberMatch = remainingText.match(lineNumberRegex);
  
  let codeEndIndex = -1;
  let textAfterCode = '';
  
  if (lineNumberMatch) {
    // Source code ends at "LINE NUMBER"
    codeEndIndex = lineNumberMatch.index;
    textAfterCode = remainingText.substring(codeEndIndex).trim();
  } else {
    // If "LINE NUMBER" not found, look for where line number patterns end
    // Line numbers typically look like "103:" or "1:" at the start of lines
    const lines = remainingText.split('\n');
    let codeEndLineIndex = -1;
    
    // Find where consecutive line number patterns end
    // A line number pattern is: digits followed by colon at the start (with optional whitespace)
    let foundLineNumbers = false;
    
    for (let i = 0; i < lines.length; i++) {
      const trimmedLine = lines[i].trim();
      
      // Check if this line starts with a number followed by colon (line number pattern)
      if (/^\d+:\s*/.test(trimmedLine)) {
        foundLineNumbers = true;
        codeEndLineIndex = i; // Keep updating to the last line with number pattern
      } else if (trimmedLine && foundLineNumbers) {
        // Found a non-empty line that doesn't match line number pattern
        // and we've already seen line numbers - this is where code ends
        break;
      }
    }
    
    if (codeEndLineIndex >= 0) {
      // Calculate the index where code ends (after the last line number line)
      let charCount = 0;
      for (let i = 0; i <= codeEndLineIndex; i++) {
        charCount += lines[i].length;
        if (i < codeEndLineIndex) {
          charCount += 1; // +1 for newline (except for last line)
        }
      }
      // Include the newline after the last line number line
      if (codeEndLineIndex < lines.length - 1) {
        codeEndIndex = charCount + 1;
      } else {
        codeEndIndex = charCount;
      }
      textAfterCode = remainingText.substring(codeEndIndex).trim();
    }
  }
  
  // Extract source code (everything from start to codeEndIndex, or all if no end found)
  // Exclude the marker text from the source code
  let rawSourceCode = codeEndIndex >= 0 
    ? remainingText.substring(0, codeEndIndex).trim()
    : remainingText.trim();
  
  // Extract line numbers and clean the code
  const lines = rawSourceCode.split('\n');
  const cleanedLines = [];
  const extractedLineNumbers = [];
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const trimmedLine = line.trim();
    
    // Try to find line number pattern - be very permissive
    // Look for pattern: digits followed by colon, anywhere near the start of the line
    let lineNum = null;
    let codeContent = line;
    
    // Pattern 1: Standard - "94:", "103: ", " 95: code" at the start
    let match = line.match(/^\s*(\d+):\s*(.*)$/);
    if (match) {
      lineNum = parseInt(match[1], 10);
      codeContent = match[2] || '';
    } else {
      // Pattern 2: Without space after colon - "94:code"
      match = line.match(/^\s*(\d+):(.*)$/);
      if (match) {
        lineNum = parseInt(match[1], 10);
        codeContent = match[2] || '';
      } else {
        // Pattern 3: With special chars before - " : 94: code"
        match = line.match(/^[:\s]*(\d+):\s*(.*)$/);
        if (match) {
          lineNum = parseInt(match[1], 10);
          codeContent = match[2] || '';
        } else {
          // Pattern 4: Just number and colon - "103:"
          match = trimmedLine.match(/^(\d+):\s*$/);
          if (match) {
            lineNum = parseInt(match[1], 10);
            codeContent = '';
          } else {
            // Pattern 5: Very permissive - find number: anywhere in first 10 chars
            match = line.match(/(\d+):/);
            if (match && match.index !== undefined && match.index <= 10) {
              lineNum = parseInt(match[1], 10);
              // Extract everything after the number: pattern
              codeContent = line.substring(match.index + match[0].length).trim();
            }
          }
        }
      }
    }
    
    if (lineNum !== null) {
      // Found a line number - clean the code content
      codeContent = codeContent.trim();
      // Remove any additional line number patterns that might be in the content
      codeContent = codeContent.replace(/^\s*\d+:\s*/, '');
      extractedLineNumbers.push(lineNum);
      cleanedLines.push(codeContent);
    } else {
      // No line number found on this line
      // Check if previous line had a number - if so, this might be a continuation
      // But for now, just remove any patterns and keep the line
      const cleanedLine = line.replace(/^\s*\d+:\s*/, '');
      extractedLineNumbers.push(null);
      cleanedLines.push(cleanedLine);
    }
  }
  
  let cleanedSourceCode = cleanedLines.join('\n');
  
  // Final cleanup: remove any remaining line number patterns that might have been missed
  // This ensures no line numbers appear in the code content
  cleanedSourceCode = cleanedSourceCode.replace(/^\s*\d+:\s*/gm, '');
  
  return {
    text: textBefore || 'No description available',
    sourceCode: cleanedSourceCode || '',
    sourceCodeLineNumbers: extractedLineNumbers, // Store extracted line numbers
    textAfterCode: textAfterCode || '',
    markerText: markerText || ''
  };
});


// Computed property for highlighted code in edit mode
// const highlightedEditCode = computed(() => {
//   if (!isEditingSourceCode.value) {
//     return '';
//   }
  
//   const code = sourceCodeDraft.value || '';
//   if (!code) return '';

//   // Very simple detection: if it has angle brackets -> likely XML, else JS
//   const looksLikeXml = /<\s*[\w:.-]+[^>]*>/.test(code);
//   const language = looksLikeXml ? 'xml' : 'javascript';

//   try {
//     // highlight.js returns HTML we can inject with v-html
//     return hljs.highlight(code, { language }).value;
//   } catch (e) {
//     // Fallback to plain text if highlighting fails
//     return escapeHtml(code);
//   }
// });

// Date helper functions
const formatDateForInput = (dateString) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch (e) {
    return '';
  }
};
// Watch for prop changes and update local data
watch(() => props.incidentData, (newData) => {
  // If we're updating assignee, preserve the local assignee changes
  if (isUpdatingAssignee.value) {
    const preservedAssignee = localIncidentData.value.assignee;
    const preservedAssigneeAvatar = localIncidentData.value.assigneeAvatar;
    const preservedAssigneeAccountId = localIncidentData.value.assigneeAccountId;
    
    // Merge new data but preserve assignee fields from local state
    localIncidentData.value = { 
      ...localIncidentData.value,
      ...newData,
      assignee: preservedAssignee !== undefined ? preservedAssignee : newData.assignee,
      assigneeAvatar: preservedAssigneeAvatar !== undefined ? preservedAssigneeAvatar : newData.assigneeAvatar,
      assigneeAccountId: preservedAssigneeAccountId !== undefined ? preservedAssigneeAccountId : newData.assigneeAccountId
    };
  } else {
    // Normal update - merge all data
    localIncidentData.value = { ...localIncidentData.value, ...newData };
  }
  
  // Initialize date values
  if (newData.due_by) {
    dueDateValue.value = formatDateForInput(newData.due_by);
  }
  if (newData.created_at || newData.startDate) {
    startDateValue.value = formatDateForInput(newData.created_at || newData.startDate);
  }
}, { immediate: true, deep: true });

onMounted(async () => {
  fetchAssignees();
  document.addEventListener('click', handleClickOutside);
  
  // Initialize date values
  if (localIncidentData.value.due_by) {
    dueDateValue.value = formatDateForInput(localIncidentData.value.due_by);
  }
  if (localIncidentData.value.created_at || localIncidentData.value.startDate) {
    startDateValue.value = formatDateForInput(localIncidentData.value.created_at || localIncidentData.value.startDate);
  }
  
  // Load full incident details when modal opens
  if (props.incidentData && props.incidentData.incidentNumber) {
    await loadFullIncidentDetails();
    // Re-initialize dates after loading full details
    if (localIncidentData.value.due_by) {
      dueDateValue.value = formatDateForInput(localIncidentData.value.due_by);
    }
    if (localIncidentData.value.created_at || localIncidentData.value.startDate) {
      startDateValue.value = formatDateForInput(localIncidentData.value.created_at || localIncidentData.value.startDate);
    }
  }
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
});

const closeModal = () => {
  emit('close');
};

const toggleDescription = () => {
  descriptionExpanded.value = !descriptionExpanded.value;
};

const toggleAssigneeDropdown = () => {
  assigneeDropdownOpen.value = !assigneeDropdownOpen.value;
  // Close other dropdowns when opening this one
  if (assigneeDropdownOpen.value) {
    statusDropdownOpen.value = false;
    priorityDropdownOpen.value = false;
  }
};

const toggleStatusDropdown = () => {
  statusDropdownOpen.value = !statusDropdownOpen.value;
  // Close other dropdowns when opening this one
  if (statusDropdownOpen.value) {
    assigneeDropdownOpen.value = false;
    priorityDropdownOpen.value = false;
  }
};

const togglePriorityDropdown = () => {
  priorityDropdownOpen.value = !priorityDropdownOpen.value;
  // Close other dropdowns when opening this one
  if (priorityDropdownOpen.value) {
    assigneeDropdownOpen.value = false;
    statusDropdownOpen.value = false;
  }
};

const handleClickOutside = (event) => {
  if (assigneeDropdownOpen.value && !event.target.closest('.assignee-select-container')) {
    assigneeDropdownOpen.value = false;
  }
  if (statusDropdownOpen.value && !event.target.closest('.status-select-container')) {
    statusDropdownOpen.value = false;
  }
  if (priorityDropdownOpen.value && !event.target.closest('.priority-select-container')) {
    priorityDropdownOpen.value = false;
  }
};

const fetchAssignees = async () => {
  assigneesLoading.value = true;
  try {
    const headers = { 'Content-Type': 'text/plain' };
    const res = await axios.post(
      `${process.env.VUE_APP_UPDATE_INCIDENTS}`,
      JSON.stringify({}),
      { headers }
    );
    
    if (res.data && Array.isArray(res.data)) {
      assigneesList.value = res.data;
    } else if (res.data && res.data.users && Array.isArray(res.data.users)) {
      assigneesList.value = res.data.users;
    } else if (res.data && res.data.assignees && Array.isArray(res.data.assignees)) {
      assigneesList.value = res.data.assignees;
    } else {
      assigneesList.value = [];
    }
  } catch (error) {
    console.log('fetch assignees error', error);
    assigneesList.value = [];
  } finally {
    assigneesLoading.value = false;
  }
};

const selectAssignee = async (assignee) => {
  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  
  // Update local data immediately for instant UI feedback
  const newAssigneeName = assignee ? (assignee.displayName || assignee.emailAddress) : null;
  const newAssigneeAvatar = assignee ? (assignee.avatarUrls?.['48x48'] || null) : null;
  const newAssigneeAccountId = assignee ? (assignee.accountId ?? null) : null;
  
  // Set flag to preserve assignee changes during watch updates
  isUpdatingAssignee.value = true;
  
  // Update local state immediately
  localIncidentData.value.assignee = newAssigneeName;
  localIncidentData.value.assigneeAvatar = newAssigneeAvatar;
  localIncidentData.value.assigneeAccountId = newAssigneeAccountId;
  
  // Close dropdown immediately
  assigneeDropdownOpen.value = false;
  
  // Only send assignee-related fields for assignee-only update
  // Don't include description, status, priority, subject to ensure assignee-only path is taken
  const updatedData = {
    incidentNumber: issueKey,
    assigneeAccountId: newAssigneeAccountId,
    // Include original assigneeAccountId to detect change properly
    originalAssigneeAccountId: props.incidentData.assigneeAccountId || localIncidentData.value.assigneeAccountId
  };

  try {
    await incidentsStore.updatedData(updatedData);
    
    // Ensure local data is still correct after API call
    localIncidentData.value.assignee = newAssigneeName;
    localIncidentData.value.assigneeAvatar = newAssigneeAvatar;
    localIncidentData.value.assigneeAccountId = newAssigneeAccountId;
    
    emit('update', updatedData);
    
    // Wait a bit for the parent to update props, then check if assignee matches
    // If it matches, we can safely clear the flag
    setTimeout(() => {
      // Check if props now have the correct assignee
      const propsAssignee = props.incidentData.assignee || props.incidentData.assigneeAccountId;
      const currentAssignee = newAssigneeName || newAssigneeAccountId;
      
      // If props match our update, or if enough time has passed, clear the flag
      if (propsAssignee === currentAssignee || props.incidentData.assigneeAccountId === newAssigneeAccountId) {
        isUpdatingAssignee.value = false;
      } else {
        // Keep flag set a bit longer if props haven't updated yet
        setTimeout(() => {
          isUpdatingAssignee.value = false;
        }, 500);
      }
    }, 500);
    
    toast.success('Assignee updated successfully', { autoClose: 2000 });
  } catch (error) {
    // Clear flag on error
    isUpdatingAssignee.value = false;
    
    // Revert on error
    localIncidentData.value.assignee = props.incidentData.assignee || localIncidentData.value.assignee;
    localIncidentData.value.assigneeAvatar = props.incidentData.assigneeAvatar || localIncidentData.value.assigneeAvatar;
    localIncidentData.value.assigneeAccountId = props.incidentData.assigneeAccountId || localIncidentData.value.assigneeAccountId;
    toast.error('Failed to update assignee', { autoClose: 2000 });
  }
};

const selectStatus = async (status) => {
  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  
  // Preserve existing values for form display
  const existingPriority = localIncidentData.value.priority || props.incidentData.priority;
  const existingSubject = localIncidentData.value.subject || props.incidentData.subject;
  
  const updatedData = {
    incidentNumber: issueKey,
    status: status,
    // Include existing priority and subject values to preserve them
    priority: existingPriority || '',
    subject: existingSubject || '',
    // Include original values to detect changes properly
    originalStatus: props.incidentData.status || localIncidentData.value.originalStatus || localIncidentData.value.status,
    originalPriority: props.incidentData.priority || localIncidentData.value.originalPriority || localIncidentData.value.priority,
    originalSubject: props.incidentData.subject || localIncidentData.value.originalSubject || localIncidentData.value.subject
  };

  try {
    await incidentsStore.updatedData(updatedData);
    
    // Update local data after successful update - preserve priority and subject in form
    localIncidentData.value = { 
      ...localIncidentData.value, 
      status: updatedData.status,
      priority: existingPriority,  // Preserve existing priority in form
      subject: existingSubject  // Preserve existing subject in form
    };
    
    emit('update', updatedData);
    statusDropdownOpen.value = false;
    toast.success('Status updated successfully', { autoClose: 2000 });
  } catch (error) {
    console.log('Error updating status:', error);
    toast.error('Failed to update status', { autoClose: 2000 });
  }
};

const selectPriority = async (priority) => {
  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  
  // Ensure priority value is actually set
  if (!priority) {
    console.error('Priority value is missing');
    return;
  }
  
  // Preserve existing values for form display
  const existingStatus = localIncidentData.value.status || props.incidentData.status;
  const existingSubject = localIncidentData.value.subject || props.incidentData.subject;
  
  const updatedData = {
    incidentNumber: issueKey,
    priority: priority,
    // Include existing subject value to preserve it
    subject: existingSubject || '',
    // Include original values to detect changes properly
    originalStatus: props.incidentData.status || localIncidentData.value.originalStatus || localIncidentData.value.status,
    originalPriority: props.incidentData.priority || localIncidentData.value.originalPriority || localIncidentData.value.priority,
    originalSubject: props.incidentData.subject || localIncidentData.value.originalSubject || localIncidentData.value.subject
  };

  try {
    await incidentsStore.updatedData(updatedData);
    
    // Update local data after successful update - preserve status and subject in form
    localIncidentData.value = { 
      ...localIncidentData.value, 
      priority: updatedData.priority,
      status: existingStatus,  // Preserve existing status in form
      subject: existingSubject  // Preserve existing subject in form
    };
    
    emit('update', updatedData);
    priorityDropdownOpen.value = false;
    toast.success('Priority updated successfully', { autoClose: 2000 });
  } catch (error) {
    console.log('Error updating priority:', error);
    toast.error('Failed to update priority', { autoClose: 2000 });
  }
};

// ===== Subject edit handlers =====
const startEditSubject = () => {
  subjectDraft.value = localIncidentData.value.subject || props.incidentData.subject || '';
  isEditingSubject.value = true;
  // Focus the input after it's rendered
  nextTick(() => {
    if (subjectInputRef.value) {
      subjectInputRef.value.focus();
      subjectInputRef.value.select();
    }
  });
};

const cancelSubjectEdit = () => {
  isEditingSubject.value = false;
  subjectDraft.value = '';
};

const saveSubject = async () => {
  if (!subjectDraft.value.trim()) return;

  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  
  // Preserve existing values for form display
  const existingStatus = localIncidentData.value.status || props.incidentData.status;
  const existingPriority = localIncidentData.value.priority || props.incidentData.priority;
  
  const updatedData = {
    incidentNumber: issueKey,
    subject: subjectDraft.value.trim(),
    // Include existing status and priority values to preserve them
    status: existingStatus || '',
    priority: existingPriority || '',
    // Include original values to detect changes properly
    originalStatus: props.incidentData.status || localIncidentData.value.originalStatus || localIncidentData.value.status,
    originalPriority: props.incidentData.priority || localIncidentData.value.originalPriority || localIncidentData.value.priority,
    originalSubject: props.incidentData.subject || localIncidentData.value.originalSubject || localIncidentData.value.subject
  };

  try {
    isSavingSubject.value = true;
    await incidentsStore.updatedData(updatedData);
    // Update local data after successful update
    localIncidentData.value = { 
      ...localIncidentData.value, 
      subject: updatedData.subject,
      status: existingStatus,  // Preserve existing status in form
      priority: existingPriority  // Preserve existing priority in form
    };
    emit('update', updatedData);
    isEditingSubject.value = false;
    toast.success('Subject updated successfully', { autoClose: 2000 });
  } catch (error) {
    console.log('Error updating subject:', error);
    toast.error('Failed to update subject', { autoClose: 2000 });
  } finally {
    isSavingSubject.value = false;
  }
};

// ===== Description edit handlers =====
const startEditDescription = () => {
  descriptionDraft.value = localIncidentData.value.description || props.incidentData.description || '';
  isEditingDescription.value = true;
};

const cancelDescriptionEdit = () => {
  isEditingDescription.value = false;
};

const saveDescription = async () => {
  if (!descriptionDraft.value.trim()) return;

  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  const updatedData = {
    incidentNumber: issueKey,
    description: descriptionDraft.value
    // Note: description updates don't need original values for change detection
    // as description is handled separately from status/priority/subject
  };

  try {
    isSavingDescription.value = true;
    await incidentsStore.updatedData(updatedData);
    // Update local data after successful update
    localIncidentData.value = { ...localIncidentData.value, description: updatedData.description };
    emit('update', updatedData);
    isEditingDescription.value = false;
    toast.success('Description updated successfully', { autoClose: 2000 });
  } catch (error) {
    console.log('Error updating description:', error);
    toast.error('Failed to update description', { autoClose: 2000 });
  } finally {
    isSavingDescription.value = false;
  }
};


const addComment = async () => {
  if (!newComment.value.trim()) return;

  try {
    const issueKey =
      localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
    if (!issueKey) {
      toast.error('Missing incident key, cannot add comment', { autoClose: 2000 });
      return;
    }

    // Use store updatedData to add comment (ISSUE_KEY + comment)
    await incidentsStore.updatedData({
      incidentNumber: issueKey,
      comment: newComment.value.trim()
    });

    // Optimistically update local UI
    const comment = {
      id: `temp-${Date.now()}`,
      text: newComment.value.trim(),
      author: currentUser,
      timestamp: new Date().toISOString(),
      updated: null
    };

    comments.value.unshift(comment);
    newComment.value = '';
    toast.success('Comment added', { autoClose: 2000 });
    
    // Emit update to refresh data
    emit('update', { ...props.incidentData, comments: comments.value });
  } catch (error) {
    console.log('Error adding comment:', error);
    toast.error('Failed to add comment', { autoClose: 2000 });
  }
};

const loadFullIncidentDetails = async () => {
  if (!props.incidentData || !props.incidentData.incidentNumber) {
    return;
  }

  try {
    // Fetch full incident details including comments
    const fullDetails = await incidentsStore.fetchIncidentDetails(props.incidentData.incidentNumber);
    if (fullDetails) {
      // Update local incident data with full details
      localIncidentData.value = { ...localIncidentData.value, ...fullDetails };
      
      // Load comments
      if (Array.isArray(fullDetails.comments)) {
        comments.value = fullDetails.comments.map(comment => ({
          id: comment.id,
          text: comment.text,
          author: comment.author,
          authorAvatar: comment.authorAvatar,
          timestamp: comment.timestamp,
          updated: comment.updated
        }));
      } else {
        comments.value = [];
      }
    }
  } catch (error) {
    console.log('Error loading full incident details:', error);
  }
};

// const loadComments = async () => {
//   // Comments are loaded as part of loadFullIncidentDetails
//   // This function is kept for backward compatibility
//   await loadFullIncidentDetails();
// };


// Helper functions
const getStatusClass = (status) => {
  if (!status) return 'status-default';
  const statusLower = (status || '').toLowerCase();
  if (statusLower.includes('done') || statusLower.includes('resolved')) return 'status-done';
  if (statusLower.includes('in progress') || statusLower.includes('progress')) return 'status-progress';
  if (statusLower.includes('todo') || statusLower.includes('to do')) return 'status-todo';
  return 'status-default';
};

const getPriorityClass = (priority) => {
  if (!priority) return 'priority-default';
  const priorityLower = (priority || '').toLowerCase();
  if (priorityLower.includes('highest')) return 'priority-highest';
  if (priorityLower.includes('high')) return 'priority-high';
  if (priorityLower.includes('medium')) return 'priority-medium';
  if (priorityLower.includes('low')) return 'priority-low';
  if (priorityLower.includes('lowest')) return 'priority-lowest';
  return 'priority-default';
};

const getAssigneeInitials = (name) => {
  if (!name || typeof name !== 'string') return '';
  const parts = name.trim().split(/\s+/).filter(part => part.length > 0);
  if (parts.length === 0) return '';
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }
  if (name.length >= 2) {
    return name.substring(0, 2).toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

const getAssigneeColor = (name) => {
  if (!name) return '#f0f0f0';
  const hash = name.split('').reduce((hash, char) => hash + char.charCodeAt(0), 0);
  const hue = hash % 360;
  return `hsl(${hue}, 60%, 85%)`;
};

const getUserInitials = (name) => {
  return getAssigneeInitials(name);
};

const getUserColor = (name) => {
  return getAssigneeColor(name);
};

const handleAvatarError = (avatarUrl) => {
  if (avatarUrl) {
    failedAvatars.value[avatarUrl] = true;
  }
};

const formatTime = (timestamp) => {
  if (!timestamp) return '';
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  } catch (e) {
    return timestamp;
  }
};

const getReporterInitials = (name) => {
  if (!name || typeof name !== 'string') return 'DA';
  if (name.includes('DEXA')) return 'DA';
  return getAssigneeInitials(name);
};


const startEditingDate = (type) => {
  if (type === 'due') {
    isEditingDueDate.value = true;
    // Focus the input after it's rendered
    setTimeout(() => {
      const input = document.getElementById('due-date-input');
      if (input) {
        input.focus();
        setTodayIfEmpty('due');
      }
    }, 0);
  } else if (type === 'start') {
    isEditingStartDate.value = true;
    // Focus the input after it's rendered
    setTimeout(() => {
      const input = document.getElementById('start-date-input');
      if (input) {
        input.focus();
        setTodayIfEmpty('start');
      }
    }, 0);
  }
};

const setTodayIfEmpty = (type) => {
  // Only set today's date in the input field if empty, without calling API
  const today = new Date();
  const todayStr = formatDateForInput(today.toISOString());
  
  if (type === 'due') {
    if (!dueDateValue.value) {
      dueDateValue.value = todayStr;
      // Don't call updateDueDate here - only update on @change event
    }
  } else if (type === 'start') {
    if (!startDateValue.value) {
      startDateValue.value = todayStr;
      // Don't call updateStartDate here - only update on @change event
    }
  }
};

const openDatePicker = (type, event) => {
  // Prevent default and stop propagation
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  
  // Use setTimeout to ensure DOM is updated
  setTimeout(() => {
    let targetInput = null;
    
    if (type === 'due') {
      targetInput = document.getElementById('due-date-input');
    } else if (type === 'start') {
      targetInput = document.getElementById('start-date-input');
    }
    
    if (targetInput) {
      // Set today's date if empty before opening picker
      if (!targetInput.value) {
        setTodayIfEmpty(type);
      }
      
      // Focus the input first
      targetInput.focus();
      
      // Small delay to ensure focus, then trigger the date picker
      setTimeout(() => {
        // Try to open the native date picker
        if (targetInput.showPicker && typeof targetInput.showPicker === 'function') {
          try {
            targetInput.showPicker();
          } catch (e) {
            // Fallback to click if showPicker fails
            targetInput.click();
          }
        } else {
          // Direct click as fallback
          targetInput.click();
        }
      }, 50);
    }
  }, 0);
};

const updateDueDate = async () => {
  if (!dueDateValue.value) return;
  
  // Check if the value actually changed
  const newDate = new Date(dueDateValue.value).toISOString();
  const existingDate = localIncidentData.value.due_by || props.incidentData.due_by;
  if (existingDate && formatDateForInput(existingDate) === dueDateValue.value) {
    return; // No change, don't update
  }
  
  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  const updatedData = {
    incidentNumber: issueKey,
    due_by: newDate
  };

  try {
    await incidentsStore.updatedData(updatedData);
    localIncidentData.value = { 
      ...localIncidentData.value, 
      due_by: updatedData.due_by
    };
    emit('update', updatedData);
    toast.success('Due date updated successfully', { autoClose: 2000 });
  } catch (error) {
    console.log('Error updating due date:', error);
    toast.error('Failed to update due date', { autoClose: 2000 });
  }
};

const updateStartDate = async () => {
  if (!startDateValue.value) return;
  
  // Check if the value actually changed
  const newDate = new Date(startDateValue.value).toISOString();
  const existingDate = localIncidentData.value.startDate || localIncidentData.value.created_at || props.incidentData.startDate || props.incidentData.created_at;
  if (existingDate && formatDateForInput(existingDate) === startDateValue.value) {
    return; // No change, don't update
  }
  
  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  const updatedData = {
    incidentNumber: issueKey,
    startDate: newDate
  };

  try {
    await incidentsStore.updatedData(updatedData);
    localIncidentData.value = { 
      ...localIncidentData.value, 
      startDate: updatedData.startDate
    };
    emit('update', updatedData);
    toast.success('Start date updated successfully', { autoClose: 2000 });
  } catch (error) {
    console.log('Error updating start date:', error);
    toast.error('Failed to update start date', { autoClose: 2000 });
  }
};


// Editing state for source code
const isEditingSourceCode = ref(false);
const sourceCodeDraft = ref('');
const isSavingSourceCode = ref(false);
const isUpdatingCode = ref(false);
const editableCodeRef = ref(null);
//Computed property for source code lines
const sourceCodeLines = computed(() => {
  if (!parsedDescription.value.sourceCode) return [];
  return parsedDescription.value.sourceCode.split('\n');
});

// Save and restore cursor position
const saveCursorPosition = () => {
  const selection = window.getSelection();
  if (selection.rangeCount === 0) return null;
  
  const range = selection.getRangeAt(0);
  const preCaretRange = range.cloneRange();
  preCaretRange.selectNodeContents(editableCodeRef.value);
  preCaretRange.setEnd(range.endContainer, range.endOffset);
  
  return {
    start: preCaretRange.toString().length,
    end: preCaretRange.toString().length
  };
};
// Helper function to escape HTML
const escapeHtml = (text) => {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
};

const restoreCursorPosition = (position) => {
  if (!position || !editableCodeRef.value) return;
  
  const selection = window.getSelection();
  const range = document.createRange();
  
  let charCount = 0;
  const nodeStack = [editableCodeRef.value];
  let node;
  let foundStart = false;
  let foundEnd = false;
  
  while ((!foundStart || !foundEnd) && (node = nodeStack.pop())) {
    if (node.nodeType === 3) { // Text node
      const nextCharCount = charCount + node.textContent.length;
      if (!foundStart && position.start <= nextCharCount) {
        range.setStart(node, position.start - charCount);
        foundStart = true;
      }
      if (!foundEnd && position.end <= nextCharCount) {
        range.setEnd(node, position.end - charCount);
        foundEnd = true;
      }
      charCount = nextCharCount;
    } else {
      let i = node.childNodes.length;
      while (i--) {
        nodeStack.push(node.childNodes[i]);
      }
    }
  }
  
  if (foundStart && foundEnd) {
    selection.removeAllRanges();
    selection.addRange(range);
  }
};

// Computed property for editor line numbers (use extracted line numbers if available)
const editorLineNumbers = computed(() => {
  const lines = sourceCodeLines.value;
  const extractedNumbers = parsedDescription.value.sourceCodeLineNumbers || [];
  
  // Use extracted numbers if we have them and the length matches
  if (extractedNumbers.length === lines.length) {
    return extractedNumbers.map(num => {
      // Return the number if it exists, otherwise return empty string
      if (num !== null && num !== undefined) {
        return num;
      }
      return '';
    });
  }
  
  // If we have some extracted numbers but length doesn't match, try to use what we have
  if (extractedNumbers.length > 0 && extractedNumbers.length < lines.length) {
    const result = [];
    for (let i = 0; i < lines.length; i++) {
      if (i < extractedNumbers.length && extractedNumbers[i] !== null && extractedNumbers[i] !== undefined) {
        result.push(extractedNumbers[i]);
      } else {
        result.push('');
      }
    }
    return result;
  }
  
  // Fallback to sequential numbers if no extracted numbers
  return lines.map((_, index) => index + 1);
});

// Computed property for editor line numbers when editing (extract from sourceCodeDraft)
const editorLineNumbersEdit = computed(() => {
  if (!sourceCodeDraft.value) return [];
  
  const lines = sourceCodeDraft.value.split('\n');
  const extractedNumbers = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Try to match line number pattern: "94:", "103: ", etc.
    const match = line.match(/^\s*(\d+):\s*(.*)$/);
    if (match) {
      const lineNum = parseInt(match[1], 10);
      extractedNumbers.push(lineNum);
    } else {
      // Check if line is just a number with colon
      const colonOnlyMatch = line.match(/^\s*(\d+):\s*$/);
      if (colonOnlyMatch) {
        const lineNum = parseInt(colonOnlyMatch[1], 10);
        extractedNumbers.push(lineNum);
      } else {
        // Try permissive pattern - find number: in first 10 chars
        const permissiveMatch = line.match(/(\d+):/);
        if (permissiveMatch && permissiveMatch.index !== undefined && permissiveMatch.index <= 10) {
          const lineNum = parseInt(permissiveMatch[1], 10);
          extractedNumbers.push(lineNum);
        } else {
          extractedNumbers.push(null);
        }
      }
    }
  }
  
  // Return extracted numbers, or empty string if null
  return extractedNumbers.map(num => num !== null && num !== undefined ? num : '');
});

// Computed property for highlighted code (XML or JS)
const highlightedXmlCode = computed(() => {
  const code = parsedDescription.value.sourceCode || '';
  if (!code) return '';

  // Very simple detection: if it has angle brackets -> likely XML, else JS
  const looksLikeXml = /<\s*[\w:.-]+[^>]*>/.test(code);
  const language = looksLikeXml ? 'xml' : 'javascript';

  // highlight.js returns HTML we can inject with v-html
  return hljs.highlight(code, { language }).value;
});

// Handle input in contenteditable div
const handleCodeInput = (event) => {
  if (isUpdatingCode.value) return;
  
  const text = event.target.innerText || event.target.textContent || '';
  sourceCodeDraft.value = text;
  
  // Save cursor position
  const cursorPos = saveCursorPosition();
  
  // Update highlighted content
  isUpdatingCode.value = true;
  nextTick(() => {
    if (editableCodeRef.value) {
      const code = sourceCodeDraft.value || '';
      if (code) {
        const looksLikeXml = /<\s*[\w:.-]+[^>]*>/.test(code);
        const language = looksLikeXml ? 'xml' : 'javascript';
        
        try {
          editableCodeRef.value.innerHTML = hljs.highlight(code, { language }).value;
        } catch (e) {
          editableCodeRef.value.innerHTML = escapeHtml(code);
        }
      } else {
        editableCodeRef.value.innerHTML = '';
      }
      
      // Restore cursor position
      if (cursorPos) {
        setTimeout(() => {
          restoreCursorPosition(cursorPos);
          isUpdatingCode.value = false;
        }, 10);
      } else {
        isUpdatingCode.value = false;
      }
    }
  });
};

// Handle paste in contenteditable div
const handleCodePaste = (event) => {
  event.preventDefault();
  const text = (event.clipboardData || window.clipboardData).getData('text/plain');
  const selection = window.getSelection();
  
  if (selection.rangeCount) {
    selection.deleteContents();
    selection.getRangeAt(0).insertNode(document.createTextNode(text));
  }
  
  // Update sourceCodeDraft and apply highlighting
  const updatedText = editableCodeRef.value?.innerText || editableCodeRef.value?.textContent || '';
  sourceCodeDraft.value = updatedText;
  
  // Save cursor position
  const cursorPos = saveCursorPosition();
  
  // Update highlighted content
  isUpdatingCode.value = true;
  nextTick(() => {
    if (editableCodeRef.value && updatedText) {
      const looksLikeXml = /<\s*[\w:.-]+[^>]*>/.test(updatedText);
      const language = looksLikeXml ? 'xml' : 'javascript';
      
      try {
        editableCodeRef.value.innerHTML = hljs.highlight(updatedText, { language }).value;
      } catch (e) {
        editableCodeRef.value.innerHTML = escapeHtml(updatedText);
      }
      
      // Restore cursor position
      if (cursorPos) {
        setTimeout(() => {
          restoreCursorPosition(cursorPos);
          isUpdatingCode.value = false;
        }, 10);
      } else {
        isUpdatingCode.value = false;
      }
    }
  });
};

// Handle keydown to prevent issues with certain keys
const handleCodeKeydown = (event) => {
  // Allow Tab key to insert tab character
  if (event.key === 'Tab') {
    event.preventDefault();
    const selection = window.getSelection();
    if (selection.rangeCount) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode('  ')); // Insert 2 spaces for tab
      range.collapse(false);
    }
  }
};
// ===== Source Code edit handlers =====
// const startEditSourceCode = () => {
//   // Reconstruct source code with line numbers for editing
//   const cleanedLines = parsedDescription.value.sourceCode ? parsedDescription.value.sourceCode.split('\n') : [];
//   const lineNumbers = parsedDescription.value.sourceCodeLineNumbers || [];
  
//   // Combine line numbers with code content
//   const linesWithNumbers = cleanedLines.map((line, index) => {
//     if (index < lineNumbers.length && lineNumbers[index] !== null && lineNumbers[index] !== undefined) {
//       // Add line number prefix
//       return `${lineNumbers[index]}: ${line}`;
//     }
//     // If no line number for this line, return as is
//     return line;
//   });
  
//   sourceCodeDraft.value = linesWithNumbers.join('\n');
//   isEditingSourceCode.value = true;
  
//   // Set initial highlighted content
//   nextTick(() => {
//     if (editableCodeRef.value && sourceCodeDraft.value) {
//       const code = sourceCodeDraft.value;
//       const looksLikeXml = /<\s*[\w:.-]+[^>]*>/.test(code);
//       const language = looksLikeXml ? 'xml' : 'javascript';
      
//       try {
//         editableCodeRef.value.innerHTML = hljs.highlight(code, { language }).value;
//       } catch (e) {
//         editableCodeRef.value.innerHTML = escapeHtml(code);
//       }
//     }
//   });
// };

const cancelSourceCodeEdit = () => {
  isEditingSourceCode.value = false;
  sourceCodeDraft.value = '';
};

// ===== Attachment handlers =====
const getBlobToken = async (filename = null) => {
  try {
    // Get token from blob storage endpoint
    // If filename is provided, send it to the endpoint
    let url = process.env.VUE_APP_RETRIEVE_MICROSOFT_BLOB_TOKEN || 'https://dexa.archents.com/api/commonChannel/retrieveToken';
    
    let response;
    if (filename) {
      // If endpoint accepts filename, send it as query parameter or in body
      // Adjust based on your backend API requirements
      response = await axios.get(url, {
        params: { filename: filename }
      });
    } else {
      response = await axios.get(url);
    }
    
    blobToken.value = response.data?.token || response.data;
    return blobToken.value;
  } catch (error) {
    console.log('Error getting blob token:', error);
    toast.error('Failed to get blob storage token', { autoClose: 2000 });
    return null;
  }
};

const getBlobUrl = (filename) => {
  const baseUrl = 'https://archentsstoragedev.blob.core.windows.net/mirth-output/Typing_Error/';
  return `${baseUrl}${filename}`;
};

const getAttachmentPreviewUrl = (attachment) => {
  if (!attachment || !attachment.filename) return '';
  // For preview, we'll use the blob URL directly (images might work without token)
  return getBlobUrl(attachment.filename);
};

// const getAttachmentViewerUrl = (attachment) => {
//   if (!attachment || !attachment.filename) return '';
//   // Return blob URL - we'll fetch with token when needed
//   return getBlobUrl(attachment.filename);
// };

const getAttachmentViewerUrlWithToken = async (attachment) => {
  if (!attachment || !attachment.filename) return '';
  
  try {
    // Get token with filename
    const token = await getBlobToken(attachment.filename);
    if (!token) return '';
    
    const url = getBlobUrl(attachment.filename);
    
    // For images and PDFs, fetch and create blob URL
    const response = await axios.get(url, {
      responseType: 'blob',
      headers: {
        'Authorization': token,
        'x-ms-version': '2023-01-03'
      }
    });
    
    if (response.data) {
      return window.URL.createObjectURL(response.data);
    }
  } catch (error) {
    console.log('Error getting attachment viewer URL:', error);
  }
  return '';
};

const viewAttachment = async (attachment) => {
  selectedAttachment.value = attachment;
  attachmentTextContent.value = '';
  attachmentImageUrl.value = '';
  attachmentPdfUrl.value = '';
  
  // Load content based on file type
  if (isImageFile(attachment.mimeType)) {
    const url = await getAttachmentViewerUrlWithToken(attachment);
    attachmentImageUrl.value = url;
  } else if (isPdfFile(attachment.mimeType)) {
    const url = await getAttachmentViewerUrlWithToken(attachment);
    attachmentPdfUrl.value = url;
  } else if (isTextFile(attachment.mimeType, attachment.filename)) {
    await loadTextFileContent(attachment);
  }
};

const closeAttachmentViewer = () => {
  // Revoke blob URLs to free memory
  if (attachmentImageUrl.value) {
    window.URL.revokeObjectURL(attachmentImageUrl.value);
  }
  if (attachmentPdfUrl.value) {
    window.URL.revokeObjectURL(attachmentPdfUrl.value);
  }
  
  selectedAttachment.value = null;
  attachmentTextContent.value = '';
  isLoadingAttachmentContent.value = false;
  attachmentImageUrl.value = '';
  attachmentPdfUrl.value = '';
};

const loadTextFileContent = async (attachment) => {
  if (!attachment || !attachment.filename) {
    attachmentTextContent.value = 'Unable to load file content.';
    return;
  }

  isLoadingAttachmentContent.value = true;
  attachmentTextContent.value = '';

  try {
    // Get blob token with filename
    const token = await getBlobToken(attachment.filename);
    if (!token) {
      throw new Error('Failed to get blob token');
    }

    const url = getBlobUrl(attachment.filename);
    
    // Fetch file content with token
    const response = await axios.get(url, {
      responseType: 'text',
      headers: {
        'Authorization': token,
        'x-ms-version': '2023-01-03'
      }
    });
    
    if (response.data) {
      attachmentTextContent.value = response.data;
    } else {
      attachmentTextContent.value = 'File content is empty.';
    }
  } catch (error) {
    console.log('Error loading text file:', error);
    attachmentTextContent.value = 'Error loading file content. Please try downloading the file.';
    toast.error('Failed to load file content', { autoClose: 2000 });
  } finally {
    isLoadingAttachmentContent.value = false;
  }
};

const downloadAttachment = async (attachment) => {
  if (!attachment || !attachment.filename) {
    toast.error('Attachment filename not available', { autoClose: 2000 });
    return;
  }

  try {
    // Get blob token with filename
    const token = await getBlobToken(attachment.filename);
    if (!token) {
      throw new Error('Failed to get blob token');
    }

    const url = getBlobUrl(attachment.filename);
    const filename = attachment.filename;
    
    // Fetch file as blob with token
    const response = await axios.get(url, {
      responseType: 'blob',
      headers: {
        'Authorization': token,
        'x-ms-version': '2023-01-03'
      }
    });
    
    if (response.data) {
      // Create blob URL and trigger download
      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      toast.success('Attachment downloaded successfully', { autoClose: 2000 });
    } else {
      toast.error('File content is empty', { autoClose: 2000 });
    }
  } catch (error) {
    console.log('Error downloading attachment:', error);
    toast.error('Failed to download attachment', { autoClose: 2000 });
  }
};

const isImageFile = (mimeType) => {
  if (!mimeType) return false;
  return mimeType.startsWith('image/');
};

const isPdfFile = (mimeType) => {
  if (!mimeType) return false;
  return mimeType === 'application/pdf';
};

const isTextFile = (mimeType, filename) => {
  if (!mimeType && !filename) return false;
  // Check by MIME type
  if (mimeType && (
    mimeType.startsWith('text/') ||
    mimeType === 'application/json' ||
    mimeType === 'application/xml' ||
    mimeType === 'application/javascript' ||
    mimeType === 'application/x-sh' ||
    mimeType === 'application/x-bat'
  )) {
    return true;
  }
  // Check by file extension
  if (filename) {
    const ext = filename.toLowerCase().split('.').pop();
    const textExtensions = ['txt', 'log', 'json', 'xml', 'csv', 'js', 'ts', 'jsx', 'tsx', 'html', 'css', 'scss', 'less', 'md', 'yml', 'yaml', 'ini', 'conf', 'config', 'sh', 'bat', 'cmd', 'ps1'];
    return textExtensions.includes(ext);
  }
  return false;
};

const truncateFilename = (filename) => {
  if (!filename) return 'Unknown';
  if (filename.length <= 30) return filename;
  return filename.substring(0, 27) + '...';
};

const handleImageError = (event) => {
  // Hide broken image and show placeholder
  event.target.style.display = 'none';
};

const saveSourceCode = async () => {
  const issueKey = localIncidentData.value.incidentNumber || props.incidentData.incidentNumber;
  
  // Remove line numbers from sourceCodeDraft before saving
  const lines = sourceCodeDraft.value.split('\n');
  const cleanedLines = lines.map(line => {
    // Remove line number pattern at the start: "94:", "103: ", etc.
    return line.replace(/^\s*\d+:\s*/, '');
  });
  const cleanedSourceCode = cleanedLines.join('\n');
  
  // Reconstruct the full description by combining text + marker + source code + textAfterCode
  const textBefore = parsedDescription.value.text || '';
  const markerText = parsedDescription.value.markerText || 'source code';
  const textAfter = parsedDescription.value.textAfterCode || '';
  
  // Reconstruct: textBefore + marker + newSourceCode + textAfter
  let newDescription = textBefore;
  if (textBefore) {
    newDescription += '\n';
  }
  newDescription += markerText + '\n' + cleanedSourceCode.trim();
  if (textAfter) {
    newDescription += '\n' + textAfter;
  }
  
  const updatedData = {
    incidentNumber: issueKey,
    description: newDescription.trim()
  };

  try {
    isSavingSourceCode.value = true;
    await incidentsStore.updatedData(updatedData);
    // Update local data after successful update
    localIncidentData.value = { ...localIncidentData.value, description: updatedData.description };
    emit('update', updatedData);
    isEditingSourceCode.value = false;
    toast.success('Source code updated successfully', { autoClose: 2000 });
  } catch (error) {
    console.log('Error updating source code:', error);
    toast.error('Failed to update source code', { autoClose: 2000 });
  } finally {
    isSavingSourceCode.value = false;
  }
};
</script>

<style scoped>
.incident-details-modal {
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1050;
}

.modal-xl {
  max-width: 1000px;
  width: 80%;
}


.modal-content {
  min-height: 500px;
  display: flex;
  flex-direction: column;
  height: 80%;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  min-height: 400px;
}

.description-textarea {
  resize: vertical;
  min-height: 150px;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.status-done {
  background-color: #d4edda;
  color: #155724;
}

.status-progress {
  background-color: #cce5ff;
  color: #004085;
}

.status-todo {
  background-color: #fff3cd;
  color: #856404;
}

.status-default {
  background-color: #e9ecef;
  color: #495057;
}

.priority-badge {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.priority-high {
  background-color: #f8d7da;
  color: #721c24;
}

.priority-medium {
  background-color: #fff3cd;
  color: #856404;
}

.priority-low {
  background-color: #d1ecf1;
  color: #0c5460;
}

.priority-default {
  background-color: #e9ecef;
  color: #495057;
}

.subject-title {
  font-size: 16px;
  font-weight: 600;
  color: #1A4F7A;
  margin: 0;
  /* line-height: 1.4; */
  /* word-wrap: break-word; */
}

.subject-title:hover {
  color: #1A4F7A;
  text-decoration: underline;
}

.subject-input {
  font-size: 18px;
  font-weight: 600;
  color: #1A4F7A;
  /* border: 2px solid #3b82f6; */
  border-radius: 4px;
  padding: 8px 12px;
}

.description-text-normal {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
}

.description-content-wrapper {
  max-height: 200px;
  overflow-y: auto;
  padding: 8px 8px;
  /* Custom scrollbar styling */
  scrollbar-width: thin;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  /* scrollbar-color: #cbd5e0 #f1f5f9; */
}

/* .description-content-wrapper::-webkit-scrollbar {
  width: 8px;
}

.description-content-wrapper::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.description-content-wrapper::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 4px;
}

.description-content-wrapper::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
} */

.description-content {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  padding: 12px;
  min-height: 200px;
  max-height: 400px;
  overflow-y: auto;
}

.description-text {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
}

.description-textarea {
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
}

/* Source Code Section Styles */
.source-code-container {
  background-color: #1e1e1e;
  border-radius: 0px 0px 20px 20px;
  overflow: hidden;
  border: 1px solid #333;
}

.source-code-wrapper {
  display: flex;
  position: relative;
  overflow-x: auto;
}

.line-numbers {
  background-color: #252526;
  color: #858585;
  padding: 12px 8px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  text-align: right;
  user-select: none;
  min-width: 50px;
  border-right: 1px solid #333;
  flex-shrink: 0;
}

.line-number {
  display: block;
  padding-right: 8px;
  line-height: 1.5;
  height: 1.5em;
}

.source-code-content {
  flex: 1;
  margin: 0;
  padding: 12px;
  background-color: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  white-space: pre;
  overflow-x: auto;
}

.source-code-content code {
  color: #d4d4d4;
  background: transparent;
  padding: 0;
  font-size: inherit;
  font-family: inherit;
}

/* XML Syntax Highlighting Colors (VS Code theme) */
.source-code-content .xml-tag {
  color: #569CD6; /* Blue for tags */
}

.source-code-content .xml-attr-name {
  color: #9CDCFE; /* Light blue for attribute names */
}

.source-code-content .xml-attr-value {
  color: #CE9178; /* Orange/brown for attribute values */
}

.source-code-content .xml-comment {
  color: #6A9955; /* Green for comments */
  font-style: italic;
}

.source-code-content .xml-cdata {
  color: #6A9955; /* Green for CDATA */
  font-style: italic;
}

.source-code-textarea {
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  background-color: #1e1e1e;
  color: #d4d4d4;
  border: 1px solid #333;
  border-radius: 4px;
  padding: 12px;
  resize: vertical;
  min-height: 300px;
}

.source-code-editable {
  flex: 1;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  background-color: #1e1e1e;
  color: #d4d4d4;
  border: none;
  border-radius: 0;
  padding: 12px;
  resize: none;
  min-height: 300px;
  margin: 0;
  outline: none;
  white-space: pre;
  overflow-wrap: normal;
  overflow-x: auto;
  overflow-y: auto;
}

.source-code-editable:focus {
  outline: none;
}

.comment-tabs {
  /* display: flex;
  gap: 8px; */
  padding-bottom: 10px;
  border-bottom: 1px solid #e5e7eb;
}

.comment-tab {
  padding: 6px 12px;
  border: none;
  background: none;
  /* border-bottom: 2px solid transparent; */
  cursor: pointer;
  font-size: 14px;
  color: #3A506B;
  /* border-radius: 50px; */
}

.comment-tab.active {
  /* color: #3b82f6;
  border-bottom-color: #3b82f6; */
  border: 1px solid #e5e7eb;
  border-radius: 50px;
  font-weight: 600;
}

.add-comment-section {
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 12px;
  background-color: #f9fafb;
}

.comment-input {
  border: 1px solid #d1d5db;
  border-radius: 4px;
  resize: vertical;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-weight: 600;
  font-size: 12px;
  color: #3C678C;
  overflow: hidden;
}

.user-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-initials {
  color: #3C678C;
}

.comments-list {
  max-height: 400px;
  overflow-y: auto;
}

.comment-item {
  padding: 12px;
  border-bottom: 1px solid #f3f4f6;
}

.comment-author {
  font-size: 14px;
  color: #1f2937;
}

.comment-time {
  font-size: 12px;
}

.comment-text {
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
}

.history-container {
  max-height: 400px;
  overflow-y: auto;
}

.history-item {
  padding: 12px;
  border-bottom: 1px solid #f3f4f6;
}

.history-icon {
  font-size: 16px;
}

.history-text {
  font-size: 14px;
  color: #374151;
}

/* Details Card Styles */
.details-card {
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 30px;
  /* padding: 20px; */
  margin: 7px;
}

.details-title {
  font-size: 18px;
  font-weight: 400;
  color: #64748B;
  /* margin-bottom: 20px; */
  padding: 13px;
  border-bottom: 1px solid #e5e7eb;
}

.details-content {
  display: flex;
  flex-direction: column;
  padding: 13px;
}

.detail-row {
  display: flex;
  align-items: center;
  padding: 8px 0;
  /* gap: 16px; */
  /* border-bottom: 1px solid #e5e7eb; */
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-key {
  font-size: 14px;
  font-weight: 400;
  color: #64748B;
  flex: 0 0 140px;
  min-width: 140px;
}

.detail-value-wrapper {
  flex: 1;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  min-width: 0;
}

.detail-value-text {
  font-size: 14px;
  color: #1A4F7A;
  font-weight: 500;
}

.detail-value-placeholder {
  font-size: 14px;
  color: #9ca3af;
}

/* Date Input Styles */
.date-input-container {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 200px;
}

.date-input {
  width: 100%;
  /* padding: 8px 32px 8px 12px;
  border: 2px solid #3b82f6; */
  border-radius: 4px;
  font-size: 14px;
  /* color: #1f2937;
  background-color: white; */
  cursor: pointer;
  outline: none;
}

.date-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.date-input::-webkit-calendar-picker-indicator {
  opacity: 0;
  position: absolute;
  right: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.calendar-icon {
  position: absolute;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  cursor: pointer;
  z-index: 2;
  pointer-events: auto;
}

.date-input-container:hover .calendar-icon {
  color: #374151;
}

.date-placeholder {
  cursor: pointer;
  user-select: none;
}

.date-placeholder:hover {
  color: #6b7280;
}

/* Labels Styles */
.labels-container {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.label-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  background-color: #e5e7eb;
  color: #374151;
}

.label-pill.label-critical {
  background-color: #fee2e2;
  color: #991b1b;
}

.label-pill.status-label {
  background-color: #dbeafe;
  color: #1e40af;
}

/* Status color classes */
.status-label.status-done {
  background-color: #d4edda;
  color: #155724;
}

.status-label.status-progress {
  background-color: #cce5ff;
  color: #004085;
}

.status-label.status-todo {
  background-color: #FEF3C7;
  color: #D97706;
}

.status-label.status-default {
  background-color: #e9ecef;
  color: #495057;
}

/* Priority color classes */
.priority-label.priority-highest {
  background-color: #FEE2E2;
  color: #DC2626;
}

.priority-label.priority-high {
  background-color: #FEE2E2;
  color: #DC2626;
}

.priority-label.priority-medium {
  background-color: #FEF3C7;
  color: #D97706;
}

.priority-label.priority-low {
  background: #DCFCE7;
  color: #16A34A;
}

.priority-label.priority-lowest {
  background: #DCFCE7;
  color: #16A34A;
}

.priority-label.priority-default {
  background-color: #e9ecef;
  color: #495057;
}

.label-add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1px solid #d1d5db;
  border-radius: 50%;
  background-color: white;
  color: #6b7280;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  padding: 0;
  transition: all 0.2s;
}

.label-add-btn:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
  color: #374151;
}

/* Assignee Styles */
.assignee-display {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.assignee-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.assignee-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assignee-initials {
  font-size: 12px;
  font-weight: 600;
  color: #3C678C;
}

/* Reporter Styles */
.reporter-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fed7aa;
  flex-shrink: 0;
}

.reporter-initials {
  font-size: 12px;
  font-weight: 600;
  color: #ea580c;
}

.detail-item {
  padding-bottom: 12px;
}

.detail-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 4px;
}

.detail-value {
  font-size: 14px;
  color: #1f2937;
}

.assignee-select-container {
  position: relative;
  display: inline-block;
}

.assignee-dropdown-modal {
  position: absolute;
  top: calc(100% + 4px);
  left: -285px;
  top: 5px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  max-height: 300px;
  overflow-y: auto;
  z-index: 1000;
  width: 281px;
}

.assignee-dropdown-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
  transition: background-color 0.2s;
  gap: 10px;
}

.assignee-dropdown-item:last-child {
  border-bottom: none;
}

.assignee-dropdown-item:hover {
  background-color: #f9fafb;
}

.assignee-dropdown-item.selected {
  background-color: #eff6ff;
  border-left: 3px solid #3b82f6;
}

.assignee-option-icon {
  width: 20px;
  height: 20px;
  opacity: 0.6;
}

.assignee-option-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.assignee-option-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assignee-option-initials {
  color: #3C678C;
  font-weight: 600;
  font-size: 12px;
}

.assignee-option-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.assignee-option-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.assignee-option-email {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.assignee-dropdown-loading {
  padding: 12px;
  text-align: center;
  color: #6b7280;
  font-size: 14px;
}

/* Status & Priority Dropdown Styles */
.status-select-container,
.priority-select-container {
  position: relative;
  display: inline-block;
}

.status-display,
.priority-display {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.status-dropdown-modal,
.priority-dropdown-modal {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  min-width: 150px;
  max-height: 300px;
  overflow-y: auto;
  z-index: 1000;
}

.status-dropdown-item,
.priority-dropdown-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  cursor: pointer;
  /* border-bottom: 1px solid #f3f4f6; */
  transition: background-color 0.2s;
}

.status-dropdown-item:last-child,
.priority-dropdown-item:last-child {
  border-bottom: none;
}

.status-dropdown-item:hover,
.priority-dropdown-item:hover {
  background-color: #f9fafb;
}

.status-dropdown-item.selected,
.priority-dropdown-item.selected {
  background-color: #eff6ff;
  border-left: 3px solid #3b82f6;
}
.source-code-container {
  background: #1e1e1e;
  border-radius: 6px;
  padding: 8px 0;
  overflow: auto;
  font-family: "Fira Code", Consolas, "Courier New", monospace;
  font-size: 13px;
}

.source-code-wrapper {
  display: flex;
}

.line-numbers {
  padding: 4px 8px;
  text-align: right;
  user-select: none;
  border-right: 1px solid #3a3a3a;
  min-width: 40px;
}

.line-number {
  display: block;
  line-height: 1.4;
  color: #858585;
}

.source-code-content {
  margin: 0;
  padding: 4px 8px;
  white-space: pre;
  overflow-x: auto;
}
.xml-heading-wrapper{
  background: #F9F9F9;
  padding: 10px;
  border-radius: 20px 20px 0px 0px;
}
 .save-btn,.save-btn:hover{
   width: 90px; 
   height: 30px;
   border-radius: 7px;
   font-size: 12px !important;
   text-transform: uppercase;
   background-color: #3A506B !important;
   color: #FFFFFF;
     
 }
 .cancel-btn,
 .cancel-btn:hover {
   height: 30px;
   background: var(--white-color) !important;
   border: 1px solid #455A64;
   border-radius: 5px;
   color: #455A64;
   font-size: 12px;
   text-transform: uppercase;
 }

/* Attachments Section Styles */
.attachments-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 12px;
}

.attachment-card {
  width: 200px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.attachment-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
  /* border-color: #3b82f6; */
}

.attachment-preview {
  width: 100%;
  height: 120px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.attachment-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fafb;
}

.attachment-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.attachment-icon {
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
}

.attachment-info {
  padding: 12px;
  background: white;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.attachment-name {
  font-size: 13px;
  font-weight: 500;
  color: #1f2937;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
  flex: 1;
  min-width: 0;
}

.attachment-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.btn-download {
  background: transparent;
  border: none;
  padding: 4px 8px;
  cursor: pointer;
  color: #6b7280;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-download:hover {
  background: #f3f4f6;
  color: #3b82f6;
}

/* Attachment Viewer Modal Styles */
.attachment-viewer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.attachment-viewer-modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 1200px;
  height: 90vh;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.attachment-viewer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
  min-height: 60px;
}

.attachment-viewer-header h5 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.attachment-viewer-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: 16px;
}

.btn-download-header,
.btn-close-viewer {
  background: transparent;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: #6b7280;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-download-header:hover {
  background: #f3f4f6;
  color: #3b82f6;
}

.btn-close-viewer:hover {
  background: #f3f4f6;
  /* color: #ef4444; */
}

.attachment-viewer-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: auto;
  margin-bottom: 20px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  background: #f9fafb;
  min-height: 0;
  height: 100%;
}

.attachment-viewer-image {
  max-width: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.attachment-viewer-iframe {
  width: 100%;
  min-height: 500px;
  border: none;
  border-radius: 4px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.attachment-viewer-text {
  text-align: center;
  color: #6b7280;
  padding: 40px;
}

.attachment-viewer-text p {
  margin: 8px 0;
  font-size: 14px;
}

.attachment-viewer-text-content {
  width: 100%;
  max-width: 100%;
  overflow-y: auto;
  overflow-x: auto;
  padding: 0;
  background: white;
  min-height: 0;
  height: 100%;
}

.text-loading {
  text-align: center;
  color: #6b7280;
  padding: 40px;
  font-size: 14px;
}

.text-content-wrapper {
  width: 100%;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
  background: #ffffff;
}

.text-content-wrapper {
  position: relative;
  background: #ffffff;
}

.text-content-display {
  font-family: 'Courier New', Consolas, 'Liberation Mono', Menlo, 'Fira Code', monospace;
  font-size: 14px;
  line-height: 1.8;
  color: #1f2937;
  background: #ffffff;
  padding: 24px;
  border-radius: 8px;
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow-wrap: break-word;
  overflow-x: auto;
  overflow-y: visible;
  max-width: 100%;
  width: 100%;
  margin: 0;
  border: 1px solid #e5e7eb;
  box-sizing: border-box;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  tab-size: 4;
  -moz-tab-size: 4;
  letter-spacing: 0.01em;
  /* Better text rendering */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* Improve scrollbar styling */
/* .attachment-viewer-text-content::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.attachment-viewer-text-content::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.attachment-viewer-text-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.attachment-viewer-text-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
} */
 </style>

