<template lang="">
  <!-- <div> -->
    <!-- Overlay -->
    <div class="offcanvas offcanvas-end" :class="{ 'd-block': showEditModal,'show':showEditModal  }">
    <!-- <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable" role="document" :class="{'modal-add-width': $route.path === REGISTER_USER_PATH}">
      <div class="modal-content"> -->
        <div class="offcanvas-header">
          <!-- <img src="@/assets/newIcons/backicon.png" class="backIcon" @click="closeModal"/> -->
          <h5 class="offcanvas-title">{{getTitleName}}</h5>
          <!-- <a type="button" class="btn-close-icon" @click="closeModal">
            <img src="@/assets/integration-img-icons/close-icon.png"/>
          </a> -->
        </div>
        <div class="offcanvas-body p-0 pt-2">
          <form class="g-3">
            
            <!-- Edit Receive Process Create Connection Form Fields -->
            <div class="" v-if="$route.path=== RECEIVE_PROCESS_PATH">
              <div class="input-container">
                <select v-model="editedItem.linkedPartnerKey" @change="errors.linkedPartnerKey = false">
                  <option value="">Select partner</option>
                  <option v-for="partner in partnerOptions" :key="partnerOptionKey(partner)" :value="partnerOptionKey(partner)">
                    {{ partner.PartnerName }}<template v-if="partner.partner_GSId"> — {{ partner.partner_GSId }}</template>
                  </option>
                </select>
                <label>Partner</label>
              </div>
              <div v-if="errors.linkedPartnerKey" class="error-message">Select the partner this connection belongs to</div>
              <div class="input-container">
                <!-- <input type="text" placeholder=" "  v-model="editedItem.PartnerName" @input="errors.PartnerName = false"> -->
                  <!-- <input type="text" placeholder=" "  v-model="editedItem.connection_Name" @input="onPartnerInput" @blur="validatePartnerName"/> -->
                <input
                  type="text"
                  placeholder=" "
                  v-model="editedItem.connection_Name"
                  @input="errors.PartnerName = false"
                />
                <label>Connection Name</label>
                <!-- <ul v-if="showDropdown && filteredPartners.length" class="dropdown-menu show">
                  <li class="dropdown-item" v-for="(partner, index) in filteredPartners" :key="index" @click="selectPartner(partner)">
                    {{ partner }}
                  </li>
                </ul> -->
              </div>
                      <div v-if="localFieldErrors.PartnerName" class="error-message">
    {{ localFieldErrors.PartnerName }}
  </div>      
                <div v-if="errors.PartnerName" class="error-message">Please enter connection name</div>
              <div class="input-container">
                <input type="text" placeholder=" "  v-model="editedItem.filePattern" @input="errors.filePattern = false">
                <label >File Pattern</label>
              </div>
                <div v-if="errors.filePattern" class="error-message">Please enter file pattern</div>
              <!-- <div class="input-container">
                <label >Post Receive Channel</label>
                <input type="text" placeholder=" "  v-model="editedItem.postReceiveChannel" @input="errors.postReceiveChannel = false">
                <div v-if="errors.postReceiveChannel" class="error-message">Please Enter Post Receive Channel</div>
              </div> -->
              <!-- <div class="input-container">
                  <div class="form-group">
                        <select class="form-control form-select" v-model="editedItem.protocolType" @change="errors.protocolType = false" disabled>
                            <option value="" selected>Select</option>
                            <option  :value="item.value" v-for="item in protocolItems" :key="item.name">
                                {{item.name}}
                            </option>
                        </select>
                        <label >Select Protocol</label>
                        <div v-if="errors.protocolType" class="error-message">Please Select Protocol Type</div>
                    </div>
              </div> -->
                <div class="section-title">Protocol</div>
               <div class="input-container protocol-container">
                <div class="protocol-chips">
                  <!-- <div class="chip" v-for="item in protocolItems" :key="item.value" :class="{ active: editedItem.protocolType === item.value,disabled: true  }" >
                    {{ item.name }}
                  </div> -->
                  <div class="chip" :class="{ active: editedItem.protocolType === getProtocolName(editedItem.protocolType), disabled: true }">
                    {{ getProtocolName(editedItem.protocolType) }}
                  </div>

                </div>

              </div>
              <div v-if="errors.protocolType" class="error-message">
                Please select protocol type
              </div>
              <div class="col-md-12 my-2" v-if="editedItem.protocolType">
                <!-- <fieldset> -->
                    <div class="section-title">Protocol Settings:</div>
                    <!-- <legend>Protocol Settings</legend> -->
                    <div class="asLevel" v-if="editedItem.protocolType === 'AS2'"> 
                      <label class="form-label d-block ps-3">AS2 Level</label>
                      <div class="d-flex">
                        <div class="mb-3 col-md-6 d-flex align-items-center ps-2">
                          <input class="form-check-input me-2 mt-0" type="radio" id="partnerLevel" value="partner" v-model="editedItem.AS2_level" @change="errors.AS2_level = false"/> 
                          <label class="form-check-label" for="partnerLevel">Partner Level</label>
                        </div>
                        <div class="mb-3 col-md-6 d-flex align-items-center" v-if="isSuperAdmin">
                          <input class="form-check-input me-2 mt-0" type="radio" id="orgLevel" value="organisation" v-model="editedItem.AS2_level" @change="errors.AS2_level = false"/>
                          <label class="form-check-label" for="orgLevel">Organization Level</label>
                        </div>
                      </div>
                      <div v-if="errors.AS2_level" class="error-message">
                        Please select AS2 level
                      </div>
                      <div v-if="editedItem.AS2_level === 'partner'" class="p-0">
                          <div class="input-container">
                            <input type="text" placeholder=" "  v-model="editedItem.as2Url" @input="handleNoSpaces('as2Url', $event)">
                            <label >AS2 Server URL</label>
                          </div>  
                          <div v-if="errors.as2Url" class="error-message">
                            {{ errors.as2Url === true ? "Please enter AS2 server URL" : errors.as2Url }}
                          </div>
                          <div class="input-container">
                            <input type="text" placeholder=" "  v-model="editedItem.AS2Identifier" @input="handleNoSpaces('as2Identifier', $event)">
                            <label >AS2 Identifier</label>
                          </div>
                          <div v-if="errors.as2Identifier" class="error-message">
                            {{ errors.as2Identifier === true ? "Please enter AS2 identifier" : errors.as2Identifier }}
                          </div>
                          <label class="top-label">Partner Certificate</label>
                          <div class="custom-upload">
                            <label for="partnerCert" class="upload-label">{{ displayFileName('partnerCertPath') || 'Upload Partner Certificate'}}</label>
                            <input id="partnerCert" type="file" @change="handleCertFileUpload($event, 'partnerCertPath')" hidden/>
                          </div>
                          <div class="supported-formatstxt">Supported formats: .cer, .pem</div>
                          <div v-if="errors.partnerCertPath" class="error-message">Please upload partner certificate</div>
                          <!-- <div class="mb-3 input-container">
                            <select class="form-control form-select" v-model="editedItem.encryptionAlgorithm" @change="errors.encryptionAlgorithm = false" >
                              <option value="" selected>--Select Encryption Algorithm--</option>
                              <option  :value="item.value" v-for="item in encryptionAlgorithmItems" :key="item.name">
                                {{item.name}}
                              </option>
                            </select>
                            <label >Encryption Algorithm</label>
                          </div> -->
                          <div class="section-title">Encryption Algorithms</div>
                            <div class="input-container protocol-container">
                              <div class="protocol-chips">
                                <div
                                  class="chip"
                                  v-for="item in encryptionAlgorithmItems"
                                  :key="item.value" 
                                  @click="editedItem.encryptionAlgorithm = item.value; errors.encryptionAlgorithm = false"
                                  :class="{ active: editedItem.encryptionAlgorithm === item.value }">
                                  {{ item.name }}
                                </div>
                              </div>
                            </div>
                            <div v-if="errors.encryptionAlgorithm" class="error-message">
                              Please select encryption algorithm
                            </div>
                            <div v-if="errors.encryptionAlgorithm" class="error-message">Please select encryption algorithm</div>
                            <div class="section-title">Sign Algorithms</div>
                            <div class="input-container protocol-container">
                              <div class="protocol-chips">
                                <div class="chip"
                                  v-for="item in signAlgorithmItems"
                                  :key="item.value"
                                  @click="editedItem.sign_Algorithm = item.value; errors.sign_Algorithm = false"
                                  :class="{ active: editedItem.sign_Algorithm === item.value }">
                                  {{ item.name }}
                                </div>
                              </div>
                            </div>
                            <div v-if="errors.encryptionAlgorithm" class="error-message">
                              Please select sign algorithm
                            </div>
                            <div class="section-title">MDN Required</div>
                            <div class="input-container protocol-container">
                              <div class="protocol-chips">
                                <div
                                  class="chip"
                                  v-for="item in partnerMDNItems"
                                  :key="item.value"
                                  @click="editedItem.mdn_Required = item.value; errors.mdn_Required = false"
                                  :class="{ active: editedItem.mdn_Required === item.value }">
                                  {{ item.name }}
                                </div>
                              </div>
                            </div>
                            <div v-if="errors.mdnRequired" class="error-message">
                              Please select MDN required
                            </div>
                      </div>
                      <div v-if="editedItem.AS2_level === 'organisation'">
                          <div class="input-container">
                            <input type="text" placeholder=" "  v-model="editedItem.as2Url" @input="handleNoSpaces('as2Url', $event)">
                            <label class="form-label">AS2 URL</label>
                          </div>  
                          <div v-if="errors.as2Url" class="error-message">
                            {{ errors.as2Url === true ? "Please enter AS2 URL" : errors.as2Url }}
                          </div>
                          <div class="input-container">
                            <input type="text" placeholder=" "  v-model="editedItem.AS2Identifier" @input="handleNoSpaces('as2Identifier', $event)">
                            <label> AS2 Identifier</label>
                          </div>
                          <div v-if="errors.as2Identifier" class="error-message">
                            {{ errors.as2Identifier === true ? "Please enter AS2 identifier" : errors.as2Identifier }}
                          </div>
                          <div class="input-container">
                            <input type="text" placeholder=" "  v-model="editedItem.as2_PORT" @input="handleNoSpaces('as2_PORT', $event)">
                            <label > AS2 Port</label>
                          </div>
                          <div v-if="errors.as2_PORT" class="error-message">
                            {{ errors.as2_PORT === true ? "Please enter AS2 port" : errors.as2_PORT }}
                          </div>
                          <label class="top-label">Organization Private Certificate</label>
                          <div class="custom-upload p-0">
                            <label for="privateCert" class="upload-label">
                              {{ displayFileName('Private_Cert') || "Upload Organization Private Certificate" }}
                            </label>
                            <input id="privateCert" type="file" @change="(e) => handleCertFileUpload(e, 'Private_Cert')" hidden/>
                          </div>
                          <div class="supported-formatstxt">Supported formats: .pfx</div>
                          <div v-if="errors.Private_Cert" class="error-message">Please upload organization private certificate</div>
                          <label class="top-label mt-3">Organization Public Certificate</label>
                          <div class="custom-upload p-0">
                            <label for="publicCert" class="upload-label">
                              {{ displayFileName('Public_Cert') || "Upload Organization Public Certificate" }}
                            </label>
                            <input id="publicCert" type="file" @change="(e) => handleCertFileUpload(e, 'Public_Cert')" hidden/>
                          </div>
                          <div class="supported-formatstxt">Supported formats: .cer, .pem, .crt</div>
                          <div v-if="errors.Public_Cert" class="error-message">Please add organization certificate</div>
                          <div class="input-container">
                            <div class="input-wrapper">
                            <input :type="showPassword ? 'text' : 'password'" placeholder=" " v-model="editedItem.password"
                              @input="errors.password = false;">
                              <label >Password</label>
                            <FontAwesomeIcon v-if="editedItem.password && editedItem.password.length > 0"
                              :icon="showPassword ? ['fas', 'eye-slash'] : ['fas', 'eye'] "
                              class="password-eye" :class="{ 'fas fa-eye-slash': showPassword, 'fas fa-eye': !showPassword }"
                              @click="showPassword = !showPassword;"
                            />
                            </div>
                          </div>
                          <div v-if="errors.password" class="error-message">
                            {{ errors.password === true ? 'Please enter password' : errors.password }}
                          </div>
                          <div class="section-title">Encryption Algorithms</div>
                          <div class="input-container protocol-container">
                            <div class="protocol-chips">
                              <div
                                class="chip"
                                v-for="item in encryptionAlgorithmItems"
                                :key="item.value"
                                @click="editedItem.encryptionAlgorithm = item.value; errors.encryptionAlgorithm = false"
                                :class="{ active: editedItem.encryptionAlgorithm === item.value }">
                                {{ item.name }}
                              </div>
                            </div>
                          </div>
                          <div v-if="errors.encryptionAlgorithm" class="error-message">Please select encryption algorithm</div>
                          <div class="section-title">Sign Algorithms</div>
                          <div class="input-container protocol-container">
                            <div class="protocol-chips">
                              <div
                                class="chip"
                                v-for="item in signAlgorithmItems"
                                :key="item.value"
                                @click="editedItem.sign_Algorithm = item.value; errors.signAlgorithm = false"
                                :class="{ active: editedItem.sign_Algorithm === item.value }">
                                {{ item.name }}
                              </div>
                            </div>
                          </div>
                          <div v-if="errors.signAlgorithm" class="error-message">Please select sign algorithm</div>
                          <div class="section-title">MDN Required</div>
                          <div class="input-container protocol-container">
                            <div class="protocol-chips">
                              <div
                                class="chip"
                                v-for="item in orgMDNItems"
                                :key="item.value"
                                @click="editedItem.mdn_Required = item.value; errors.mdnRequired = false"
                                :class="{ active: editedItem.mdn_Required === item.value }">
                                {{ item.name }}
                              </div>
                            </div>
                          </div>
                          <div v-if="errors.mdnRequired" class="error-message">Please select MDN required</div>
                      </div>
                    </div>
                    <!-- <div class="row"> -->
                        <div class="input-container" v-if="editedItem.protocolType !== 'FILE' && editedItem.protocolType !== 'AS2' 
                        && editedItem.protocolType !== 'HTTP'" >
                            <input type="text" placeholder=" "  v-model="editedItem.url" @input="handleNoSpaces('url', $event)">
                            <label > URL</label>
                        </div>
                         <div v-if="errors.url && editedItem.protocolType !== 'HTTP' && editedItem.protocolType !== 'FILE' && editedItem.protocolType !== 'AS2' " class="error-message">
  {{ errors.url === true ? "Please enter URL" : errors.url }}
</div>
                        <div class="input-container" v-if="editedItem.protocolType === 'HTTP'">
                            <input type="text" placeholder=" "  v-model="editedItem.url" @input="handleNoSpaces('url', $event)">
                            <label > Host</label>
                        </div>
                        <div v-if="errors.url && editedItem.protocolType === 'HTTP'" class="error-message">
                          {{ errors.url === true ? "Please enter host" : errors.url }}
                        </div>
                        <div class="mb-3 input-container" v-if="editedItem.protocolType !== 'FILE' && editedItem.protocolType !== 'AS2'">
                            <input type="text" placeholder=" "  v-model="editedItem.port" @input="handleNoSpaces('port', $event), validatePort()">
                            <label >Port</label>
                        </div>
                        <div v-if="errors.port" class="error-message">
                          {{ errors.port === true ? 'Please enter port number' : errors.port }}
                        </div>
                        <div class="mb-3 input-container" v-if="editedItem.protocolType === 'HTTP'">
                            <input type="text" placeholder=" "  v-model="editedItem.inboundDirectory" @input="handleNoSpaces('inboundDirectory', $event)">
                            <label > Base Path</label>
                        </div>
                        <div v-if="errors.inboundDirectory" class="error-message">
                          {{ errors.inboundDirectory === true ? "Please enter base path" : errors.inboundDirectory }}
                        </div>
                        <div class="mb-3 input-container" v-if="editedItem.protocolType !== 'FILE' && editedItem.protocolType !== 'AS2'">
                            <input type="text" placeholder=" "  v-model="editedItem.userName" @input="handleNoSpaces('userName', $event)">
                            <label >User Name</label>
                        </div>
                        <div v-if="errors.userName" class="error-message">{{ errors.userName === true ? "Please enter user name": errors.userName }}</div>
                        <div class="mb-3 input-container" v-if="editedItem.protocolType !== 'FILE' && editedItem.protocolType !== 'AS2'">
                          <div class="input-wrapper">
                            <input :type="showPassword ? 'text' : 'password'"  v-model="editedItem.password" @input="errors.password = false">
                            <label >Password</label>
                            <!-- <i v-if = "editedItem.password.length > 0" :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }" class="password-eye"
                              @click="showPassword = !showPassword;">
                            </i> -->
                            <FontAwesomeIcon v-if="editedItem.password.length > 0"
                              :icon="showPassword ? ['fas', 'eye-slash'] : ['fas', 'eye'] "
                              class="password-eye" :class="{ 'fas fa-eye-slash': showPassword, 'fas fa-eye': !showPassword }"
                              @click="showPassword = !showPassword;"
                            />
                          </div>
                        </div>
                        <!-- <div v-if="errors.password === true" class="error-message">Please Enter Password</div> -->
                        <div v-if="errors.password" class="error-message">
                          {{ errors.password === true ? 'Please enter password' : errors.password }}
                        </div>
                        <!-- <div class="mb-3 input-container" v-if="editedItem.protocolType === 'HTTP'">
                            <label > Base Path</label>
                            <input type="text" placeholder=" "  v-model="editedItem.basePath" @input="errors.basePath = false">
                            <div v-if="errors.basePath" class="error-message">Please enter base path</div>
                        </div> -->
                    <!-- </div> -->
                    <div class="" v-if="editedItem.protocolType !== 'HTTP' && editedItem.protocolType !== 'AS2'">
                        <div class="input-container" >
                            <input type="text" placeholder=" "  v-model="editedItem.inboundDirectory" @input="handleNoSpaces('inboundDirectory', $event)">
                            <label >Inbound Directory</label>
                        </div>
                        <div v-if="errors.inboundDirectory" class="error-message">
                          {{ errors.inboundDirectory === true ? "Please enter inbound directory" : errors.inboundDirectory }}
                        </div>
                        <div class="input-container" >
                            <input type="text" placeholder=" "  v-model="editedItem.outboundDirectory" @input="handleNoSpaces('outboundDirectory', $event)">
                            <label >Outbound Directory</label>
                        </div>
                           <div v-if="errors.outboundDirectory" class="error-message">{{ errors.outboundDirectory === true ? "Please enter outbound directory" : errors.outboundDirectory }}</div>
                    </div>
                    <div class="" v-if="editedItem.protocolType === 'AS2'">
                      <!-- <label class="form-label d-block">AS2 Level</label>
                      <div class="mb-3 input-container">
                        <input class="form-check-input me-3" type="radio" id="orgLevel" value="organization" v-model="editedItem.as2Level" @change="errors.as2Level = false"/>
                        <label class="form-check-label" for="orgLevel">Organization Level</label>
                      </div>
                      <div class=" mb-3 input-container">
                        <input class="form-check-input me-3" type="radio" id="partnerLevel" value="partner" v-model="editedItem.as2Level" @change="errors.as2Level = false"/>
                        <label class="form-check-label" for="partnerLevel">Partner Level</label>
                      </div>-->
                      <!-- <div class="mb-3 input-container">
                          <label >AS2 Server Url</label>
                          <input type="text" placeholder=" "  v-model="editedItem.as2Url" @input="errors.as2Url = false">
                          <div v-if="errors.as2Url" class="error-message">Please Enter AS2 Server Url</div>
                      </div>                        -->
                      <!-- <div class="mb-3 input-container">
                            !-- <label > AS2 Server ID</label>
                            <input type="text" placeholder=" "  v-model="editedItem.as2Id" @input="errors.as2Id = false">
                            <div v-if="errors.as2Id" class="error-message">Please Enter AS2 Server ID</div> --
                            <label >AS2 Identifier</label>
                            <input type="text" placeholder=" "  v-model="editedItem.AS2Identifier" @input="errors.as2Identifier = false">
                            <div v-if="errors.as2Identifier" class="error-message">Please Enter AS2 Identifier</div>
                        </div> -->
                        <!-- <div class="mb-3 input-container">
                            -- <label > AS2 Server Host</label>
                            <input type="text" placeholder=" "  v-model="editedItem.as2Host" @input="errors.as2Host = false">
                            <div v-if="errors.as2Host" class="error-message">Please Enter AS2 Server Host</div> --
                            <label >Partner Cert Path</label>
                            <input type="text" placeholder=" "  v-model="editedItem.partnerCertPath" @input="errors.partnerCertPath = false">
                              !-- <input type="file"  @change="handlePartnerCertFile" /> --
                            <div v-if="errors.partnerCertPath" class="error-message">Please Enter Partner Cert Path</div>
                        </div> -->
                        <!-- <div class="mb-3 input-container">
                            <label > AS2 Server Port</label>
                            <input type="text" placeholder=" "  v-model="editedItem.as2_PORT" @input="errors.as2Port = false">
                            <div v-if="errors.as2Port" class="error-message">Please Enter AS2 Server Port</div>
                        </div> -->
                        <!-- <div class="mb-3 input-container">
                            <label > Private Key</label>
                            <input type="text" placeholder=" "  v-model="editedItem.as2PrivateKey" @input="errors.as2PrivateKey = false">
                            <div v-if="errors.as2PrivateKey" class="error-message">Please Enter AS2 Private Key</div>
                        </div> -->
                        <!-- <div class="input-container">
                            <label >Password</label>
                            <div class="input-wrapper">
                              <input :type="showPassword ? 'text' : 'password'"  v-model="editedItem.password" @input="errors.password = false; validatePassword() ">
                              <i v-if = "editedItem.password.length > 0" :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }" class="password-eye"
                                @click="showPassword = !showPassword;">
                              </i>
                            </div>
                            <div v-if="errors.password" class="error-message">
                              {{ errors.password === true ? 'Please enter password' : errors.password }}
                            </div>

                        </div> -->
                        <!-- <div class="mb-3 input-container"> ####
                            <label >Encryption Algorithm</label>
                            <select class="form-control form-select" v-model="editedItem.encryptionAlgorithm" @change="errors.encryptionAlgorithm = false" >
                            <option value="" selected>--Select Encryption Algorithm--</option>
                            <option  :value="item.value" v-for="item in encryptionAlgorithmItems" :key="item.name">
                                {{item.name}}
                            </option>
                        </select>
                            <div v-if="errors.encryptionAlgorithm" class="error-message">Please select encryption algorithm</div>
                        </div>
                        <div class="mb-3 input-container">
                            <label >Sign Algorithm</label>
                            <select class="form-control form-select" v-model="editedItem.sign_Algorithm" @change="errors.signAlgorithm = false" >
                            <option value="" selected>--Select Sign Algorithm--</option>
                            <option  :value="item.value" v-for="item in signAlgorithmItems" :key="item.name">
                                {{item.name}}
                            </option>
                        </select>
                            <div v-if="errors.signAlgorithm" class="error-message">Please select sign algorithm</div>
                        </div> -->
                        <!-- <div class="mb-3 input-container">
                          <label class="form-label me-5" for="mdnCheckbox">MDN Required</label>
                          <input type="checkbox" id="mdnCheckbox" v-model="editedItem.mdn_Required">
                        </div> -->
                    </div>
                    <!-- </fieldset> -->
              </div>
            </div>
             <!-- Split Rule Form Fileds -->
             <div class="" v-else-if="$route.path=== SPLIT_PROCESS_PATH">
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.sender" @input="errors.sender = false">
                  <label >Sender</label>
              </div>
              <div v-if="errors.sender" class="error-message">Please enter sender</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.receiver" @input="errors.receiver = false">
                  <label >Receiver</label>
              </div>
              <div v-if="errors.receiver" class="error-message">Please enter receiver</div>
              <!-- <div class="input-container">
                  <select class="form-control form-select" v-model="editedItem.messageType" @change="errors.messageType = false" >
                      <option value="" selected>--Select Meassage Type--</option>
                      <option  :value="item.value" v-for="item in messageTypes" :key="item.name">
                          {{item.name}}
                      </option>
                  </select>
                  <label >Message Type</label>
                  <div v-if="errors.messageType" class="error-message">Please Enter Message Type</div>
              </div> -->
              <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Message Type</p>
              </div>
              <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in messageTypes" :class="{ active: editedItem.messageType === item.value }" :key="item.value"
                  @click="editedItem.messageType = item.value; errors.messageType = false; console.log('MessageType selected:', item.value)" >
                    {{ item.name }}
                  </div>
                </div>
              </div>
              <div v-if="errors.messageType" class="error-message">Please select message type</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.transactionType" @input="errors.transactionType = false">
                  <label >Transaction Type</label>
              </div>
              <div v-if="errors.transactionType" class="error-message">Please enter transaction type</div>
              <!-- <div class="input-container">
                  <select class="form-control form-select" v-model="editedItem.splitRequired" @change="errors.splitRequired = false" >
                      <option value="" selected>--Select--</option>
                      <option  value="True" >True</option>
                      <option  value="False" >False</option>
                    </select>
                  <label >Split Required</label>
                  <div v-if="errors.splitRequired" class="error-message">Please select split required</div>
              </div> -->
              <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Split Required</p>
              </div>
              <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in splitRequiredItems" :class="{ active: editedItem.splitRequired === item.value }" :key="item.value"
                    @click="editedItem.splitRequired = item.value; errors.splitRequired = false; console.log('splitRequired selected:', item.value)">
                    {{ item.name }}
                  </div>
                </div>
              </div>
              <div v-if="errors.splitRequired" class="error-message">Please select split required</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.preSplit" @input="errors.preSplit = false">
                  <label >Pre Split Process</label>
              </div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.postSplit" @input="errors.postSplit = false">
                  <label >Post Split Process</label>
              </div>
            </div>
             <!-- Route Rule Form Fileds -->
            <div class="" v-else-if="$route.path=== ROUTE_PROCESS_PATH">
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.sender" @input="errors.sender = false">
                  <label >Sender</label>
              </div>
              <div v-if="errors.sender" class="error-message">Please enter sender</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.receiver" @input="errors.receiver = false">
                  <label >Receiver</label>
              </div>
              <div v-if="errors.receiver" class="error-message">Please enter receiver</div>
             <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Message Type</p>
              </div>
              <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in messageTypes" :class="{ active: editedItem.messageType === item.value }" :key="item.value"
                    @click="editedItem.messageType = item.value; errors.messageType = false; console.log('MessageType selected:', item.value)">
                    {{ item.name }}
                  </div>
                </div>
              </div>
              <div v-if="errors.messageType" class="error-message">Please select message type</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.transactionType" @input="errors.transactionType = false">
                  <label >Transaction Type</label>
              </div>
              <div v-if="errors.transactionType" class="error-message">Please enter transaction type</div>
              <!-- <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.mapName" @input="errors.mapName = false">
                  <label >Map Name</label>
              </div>
              <div v-if="errors.mapName" class="error-message">Please Enter Map Name</div> -->
              <div class="input-container" :class="{ 'no-margin': errors.mapName }">
                  <select v-model="editedItem.mapName" @change="errors.mapName = false">
                    <option value="">Select Map Name</option>
                    <option v-for="file in fileList" :key="file.mrsFileName" :value="file.mrsFileName">
                      {{ file.mrsFileName }}
                    </option>
                  </select>
                  <label>Map Name</label>
                </div>
                <div v-if="errors.mapName" class="error-message">Please select map name</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.preRoute" @input="errors.preRoute = false">
                  <label >Pre Route Process</label>
              </div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.postRoute" @input="errors.postRoute = false">
                  <label >Post Route Process</label>
              </div>
            </div>
             <!-- Send Process Form Fields -->
             <div class="" v-else-if="$route.path=== SEND_PROCESS_PATH">
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.sender" @input="errors.sender = false">
                  <label >Sender</label>
              </div>
              <div v-if="errors.sender" class="error-message">Please enter sender</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.receiver" @input="errors.receiver = false">
                  <label >Receiver</label>
              </div>
              <div v-if="errors.receiver" class="error-message">Please enter receiver</div>
              <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Message Type</p>
              </div>
              <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in messageTypes" :class="{ active: editedItem.messageType === item.value }" :key="item.value"
                    @click="editedItem.messageType = item.value; errors.messageType = false; console.log('MessageType selected:', item.value)">
                    {{ item.name }}
                  </div>
                </div>
              </div>
              <div v-if="errors.messageType" class="error-message">Please select message type</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.transactionType" @input="errors.transactionType = false">
                  <label >Transaction Type</label>
              </div>
              <div v-if="errors.transactionType" class="error-message">Please enter transaction type</div>
              <!-- <div class="input-container">
                  <select class="form-control form-select" v-model="editedItem.EightyBitRequired" @change="errors.EightyBitRequired = false" >
                      <option value="" selected>--Select--</option>
                      <option  value="True" >True</option>
                      <option  value="False" >False</option>
                    </select>
                  <label >80Bit Required</label>
                  <div v-if="errors.EightyBitRequired" class="error-message">Please Enter 80Bit Required</div>
              </div> -->
              <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">80Bit Required</p>
              </div>
              <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in EightyBitRequiredItems" :class="{ active: editedItem.EightyBitRequired === item.value }" :key="item.value"
                    @click="selectedEightyBitrequired(item.value); errors.EightyBitRequired = false; console.log('80BitRequired selected:', item.value)">
                    {{ item.name }}
                  </div>
                </div>
              </div>
              <div v-if="errors.EightyBitRequired" class="error-message">Please select 80Bit required</div>
              <div class="input-container">
                  <!-- <input type="text" placeholder=" "  v-model="editedItem.connection_Name" @input="errors.connection_Name = false"> -->
                    <select class="" v-model="editedItem.connection_Name" @change="errors.connection_Name = false">
                    <option value="">Select Connection Name</option>
                    <option v-for="(connection,index) in connectionChoices" :key="index" :value="connection.name">
                       {{ connection.label }}
                    </option>
                  </select>
                  <label >Connection Name</label>
              </div>
              <div v-if="errors.connection_Name" class="error-message">Please enter connection name</div>
              <!-- <div class="input-container">
                  <select class="form-control form-select" v-model="editedItem.batchOutputFlag" @change="errors.batchOutputFlag = false" >
                      <option value="" selected>--Select--</option>
                      <option  value="True" >True</option>
                      <option  value="False" >False</option>
                    </select>
                  <label >Batch OutputFiles Required</label>
              </div> -->
              <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Batch OutputFiles Required</p>
              </div>
               <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in BatchOutputFilesRequiredItems" :class="{ active: editedItem.batchOutputFlag === item.value }" :key="item.value"
                    @click="selectedBatchOutputFlag(item.value); errors.batchOutputFlag = false; console.log('batchOutputFlag selected:', item.value)">
                    {{ item.name }}
                  </div>
                </div>
              </div>
              <div v-if="errors.batchOutputFlag" class="error-message">Please select batch output files required</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.protocolChannel" @input="errors.protocolChannel = false" readonly>
                   <!-- <select v-model="editedItem.protocolChannel" @change="errors.protocolChannel = false">
                    <option value="">Select Send Channel</option>
                    <option v-for="item in sendChannelNamesList" :key="item.name" :value="item.value">
                      {{ item.name }}
                    </option>
                  </select> -->
                  <label >Send Channel Name</label>
              </div>
              <div v-if="errors.protocolChannel" class="error-message">Please enter send channel name</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.preSend" @input="errors.preSend = false">
                  <label >Pre Send Process</label>
              </div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.postSend" @input="errors.postSend = false">
                  <label >Post Send Process</label>
              </div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.filePattern" @input="errors.filePattern = false">
                  <label >Output File Name Pattern</label>
              </div>
            </div>
            <!-- Edit Partner Details -->
            <div v-else-if="$route.path=== PARTNERS_PATH" @click.capture="!$event.target.closest('.country-select-wrapper') && (showDropdown = false)">
              <div class="input-container ">
                <input type="text" class="input-protocol" placeholder="" v-model="editedItem.PartnerName" @input="errors.PartnerName = false">
                <label for="Partner Name">Partner</label>
              </div>
              <div v-if="errors.PartnerName" class="error-message">Please enter partner</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.email" @input="errors.email = false; validateEmail()">
                  <label >Email</label>
              </div>
              <!-- <div v-if="errors.email" class="error-message">Please Enter Email</div> -->
                  <div v-if="localFieldErrors.email" class="error-message">
    {{ localFieldErrors.email }}
  </div>
          
              <div v-if="errors.email" class="error-message">
                {{ errors.email === true ? 'Please enter email' : errors.email }}
              </div>
         <div class="row">
                <!-- Country Code Column -->
                <div class="col-md-5">
                  <div class="input-container float-top-label">
                    <div class="country-select-wrapper">
                      <!-- Selected -->
                      <!-- <div class="selected-flag" @click="showDropdown = !showDropdown">
                        <img :src="selectedCountryCodeObj.flag" class="flag-icon" />
                        <span>{{selectedCountryCode.name}}</span>
                        <-- <span>{{ selectedCountryCode.code }} </span> ->
                      </div> -->
                      <div class="selected-flag" @click="showDropdown = !showDropdown">
                        <template v-if="selectedCountryCodeObj">
                          <img :src="selectedCountryCodeObj.flag" class="flag-icon mt-1" />
                          <span class="mt-2">{{ selectedCountryCodeObj.name }}</span>
                          <img  src="@/assets/newIcons/down-arrow.png"  alt="Dropdown"  class="down-arrow-icon mt-2"/>
                        </template>
                        <template v-else>
                          <span>Select Country</span>
                        </template>
                      </div>
                      <!-- Dropdown -->
                      <div class="dropdown-list" v-if="showDropdown">
                        <div class="dropdown-item"  v-for="country in countryCodes" :key="country.iso"  @click="onSelectCountry(country)">
                          <div class="left-section">
                            <img :src="country.flag" class="flag-icon" />
                            <span class="country-name">{{ country.name }}</span>
                          </div>

                          <span class="country-code">{{ country.code }}</span>
                        </div>
                      </div>
                    </div>
                    <label>Select Country Code</label>
                  </div>
                </div>

                <!-- Phone Number Column -->
                <div class="col-md-7">
                  <div class="input-container float-top-label phone-field" :class="{ 'no-margin': errors.phoneNumber }">
                    <div class="phone-input-container">
                      <input  type="text"  :placeholder="phonePlaceholder"  v-model="editedItem.phoneNumber" @keypress="handleKeyPress" @keydown="preventPrefixDelete" @input="updatePhoneNumber"/>
                      <!-- 👇 Fake placeholder: shows only when phone number digits are empty -->
                      <span
                        v-if="isPhoneNumberEmpty"
                        class="fake-phone-placeholder"
                        :style="{ left: fakePlaceholderLeft }"
                      >
                        {{ phonePlaceholder }}
                      </span>
                    </div>
                    <label>Contact Number</label>
                  </div>
                </div>

              </div>

              <!-- <div v-if="errors.phoneNumber" class="error-message">Please Enter Phone Number</div> -->
            <div v-if="errors.phoneNumber" class="error-message">
              {{ errors.phoneNumber === true ? 'Please enter contact number' : errors.phoneNumber }}
            </div>
              <!-- <div class="section-title">
                <p class="m-0 px-2">GS ID</p>
              </div> -->
              <div class="input-container">
                  <input type="text" class="input-protocol" placeholder=" "  v-model="editedItem.partner_GSId" @input="errors.partner_GSId = false;emit('clearFieldError', 'partner_GSId');" readonly>
                  <label >GS ID</label>
              </div>
              <div v-if="localFieldErrors.partner_GSId" class="error-message">{{ localFieldErrors.partner_GSId }}</div>
              <div v-if="errors.partner_GSId" class="error-message">Please enter GS ID</div>
              <div class="section-title">
                <p class="m-0 px-2">Address</p>
              </div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.address.Street" @input=" validateAddress">
                  <label >Street Address</label>
              </div>
              <p v-if="errors.address" class="error-message"> Address cannot start or end with quotes.</p>
    
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.address.Landmark" @input="errors.address = false">
                  <label >Landmark</label>
              </div>
              <div v-if="errors.landmark" class="error-message">Please enter landmark</div>
              <!-- <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.address" @input="errors.address = false">
                  <label >State</label>
              </div>
              <div v-if="errors.state" class="error-message">Please select state</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.address" @input="errors.address = false">
                  <label >City</label>
              </div> -->
              <div class="">
                  <div class="row m-0 p-0 align-items-end">
                    <div class="col-md-6 p-0">
                      <div class="input-container ">
                        <!-- <select id="city" :value="selectedCountryCode" :v-bind = "newDataRow.country"
                          @change="selectCountryCode($event.target.value),validatePhoneNumber()">
                            <-- <option value="">Select</option>
                            <option v-for="(code, index) in countryCodes" :key="index" :value="code">{{ code }}</option> --
                        </select> -->
                        <select v-model="editedItem.address.Country" class="" placeholder=" ">
                          <option value="">Select Country</option>
                          <option v-for="country in countriesList" :key="country.code" :value="country.name">
                            {{ country.name }} ({{ country.code }} )
                          </option>
                        </select>
                        <label for="city">Country</label>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="input-container">
                        <!-- <select  class="" v-model="newDataRow.state" placeholder=" " @input="errors.address = false"> -->
                            <!-- <option value="" style="padding: 30px;">Select</option>
                            <option v-for="country in countries" :key="country.code" :value="country.code">
                                {{ country.name }}
                            </option> -->
                        <!-- </select> -->
                        <select v-model="editedItem.address.State" :disabled="(!statesList.length && !showNAState) && !loadingStates === false ? false : (!statesList.length && !showNAState) /* keep disabled only when truly empty AND not loading */"
                        :aria-busy="loadingStates">
                          <template v-if="loadingStates">
                            <option value="" disabled selected>Loading…</option>
                          </template>
                          <template v-else>
                          <option value="">Select State</option>
                          <!-- Show "N/A" if no states exist -->
                          <option v-if="!loadingStates && showNAState" value="N/A">N/A</option>
                          <option v-for="state in statesList" :key="state.code" :value="state.state">
                            {{ state.state }}
                          </option>
                        </template>
                        </select>
                        <label for="country">State/Province</label>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="row m-0 p-0 align-items-start">
                  <div class="col-md-6 ps-0">
                    <div class="input-container">
                      <!-- <select  :value="selectedCountryCode" :v-bind = "newDataRow.city"
                        @change="selectCountryCode($event.target.value),validatePhoneNumber()"> -->
                          <!-- <option value="">Select</option>
                            <option v-for="(code, index) in countryCodes" :key="index" :value="code">{{ code }}</option> -->
                      <!-- </select> -->
                        <select v-model="editedItem.address.City"  :key="loadingCities ? 'cities-loading' : editedItem.state"
                          :disabled="false" :aria-busy="loadingCities">
                            <template v-if="loadingCities">
                              <option value="" disabled selected>Loading…</option>
                            </template>

                            <template v-else>
                              <option value="" disabled>Select City</option>
                              <option v-if="!loadingCities && showNACity" value="N/A">N/A</option>
                              <option v-for="city in citiesList" :key="city.name" :value="city">
                                {{ city }}
                              </option>
                            </template>
                        </select>
                      <label for="city">City</label>
                    </div>
                  </div>
                  <div class="col-md-6 p-0">
                    <div class="input-container float-top-label  phone-field">
                      <input type="text" :placeholder="pincodePlaceholder"  v-model="editedItem.address.Postal" @input="handlePincodeInput($event); errors.address = false">
                      <label >ZIP Code</label>
                    </div>
                    <div v-if="errors.pincode" class="error-message">{{errors.pincode}}</div>
                  </div>
                </div>
              <!-- <div v-if="errors.city" class="error-message">Please select City</div> -->
              <!-- <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.address" @input="errors.address = false">
                  <label >Postal Code</label>
              </div>
              <div v-if="errors.pincode" class="error-message">Please Enter Postal Code</div> -->
            </div>
            
            <!--Edit incidents details-->
            <div class="" v-else-if ="$route.path=== INCIDENTS_PATH">
              <div class="input-container">
                <input type="text" placeholder=" "  v-model="editedItem.incidentNumber" @input="errors.incidentNumber = false" readonly>
                <label >Incident Number</label>
              </div>
              <div v-if="errors.incidentNumber" class="error-message">Please enter incident number</div>    
              <div class="input-container">
                <select class="form-control form-select" v-model="editedItem.status" @change="errors.status = false" >
                  <option value="" selected>--Select Meassage Type--</option>
                  <option  :value="item.value" v-for="item in statusType" :key="item.name">
                      {{item.name}}
                  </option>
                </select>
                <label >Status</label>
              </div>
              <div v-if="errors.status" class="error-message">Please enter status</div>
              <div class="input-container">
                <select class="form-control form-select" v-model="editedItem.priority" @change="errors.priority = false" >
                  <option value="" selected>--Select Meassage Type--</option>
                  <option  :value="item.value" v-for="item in priorityType" :key="item.name">
                      {{item.name}}
                  </option>
                </select>
                <label >Priority</label>
              </div>
              <div v-if="errors.priority" class="error-message">Please enter priority</div>
              <div class="input-container">
                <input type="text" placeholder=" "  v-model="editedItem.subject" @input="errors.subject = false">
                <label >Subject</label>
              </div>
              <div v-if="errors.subject" class="error-message">Please enter subject</div>

            </div>
            <div class="row" v-else-if="$route.path=== PROFILE_PATH">
              <div class="input-container">
                  <input type="text" placeholder=" "  >
                  <label >First Name</label>
              </div>
              <div class="error-message">Please enter first name</div>
              <div class="input-container">
                <input type="text" placeholder=" "  >
                <label >Last Name</label>
              </div>
              <div v-if="errors.filePattern" class="error-message">Please Last Name</div>
            </div>
            <!-- Edit Partner Details end -->
            <!-- Edit User Details -->
            <div class="" v-else @click.capture="!$event.target.closest('.country-select-wrapper') && (showDropdown = false)">
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.FirstName" @input="errors.FirstName = false">
                  <label >First Name</label>
              </div>
              <div v-if="errors.FirstName" class="error-message">Please enter first name</div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.LastName" @input="errors.LastName = false">
                  <label >Last Name</label>
              </div>
              <div v-if="errors.LastName" class="error-message">Please enter last name</div>
              <!-- <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.userId" @input="errors.userId = false" readonly>
                  <label >User ID</label>
              </div>
              <div v-if="errors.userId" class="error-message">Please Enter User ID</div> -->
             <!-- <div class="row">
                <div class="col-md-5">
                  <div class="input-container float-top-label">
                    <div class="country-select-wrapper">

                      <div class="selected-flag" @click="showDropdown = !showDropdown">
                        <img  v-if="selectedCountryCodeObj" :src="selectedCountryCodeObj.flag" class="flag-icon" >
                        <span>
                          {{ selectedCountryCodeObj?.code }} ({{ selectedCountryCodeObj?.name }})
                        </span>
                      </div>
                      <div class="dropdown-list" v-if="showDropdown">
                        <div class="dropdown-item" v-for="country in countryCodes" :key="country.iso" @click="onSelectCountry(country)" >
                          <img :src="country.flag" class="flag-icon" />
                          <span>{{ country.code }} ({{ country.name }})</span>
                        </div>
                      </div>
                    </div>
                    <label>Select Country Code</label>
                  </div>
                </div>
                <div class="col-md-7">
                  <div class="input-container float-top-label  phone-field" :class="{ 'no-margin': errors.phoneNumber }">
                    <input type="text" :placeholder="phonePlaceholder" v-model="searchText" @keypress="handleKeyPress" @input="updatePhoneNumber"  />
                    <label>Contact Number</label>
                  </div>
                </div>
              </div> -->
              <div class="row">
                <!-- Country Code Column -->
                <div class="col-md-5">
                  <div class="input-container float-top-label">
                    <div class="country-select-wrapper">
                      <!-- Selected -->
                      <!-- <div class="selected-flag" @click="showDropdown = !showDropdown">
                        <img :src="selectedCountryCodeObj.flag" class="flag-icon" />
                        <span>{{selectedCountryCode.name}}</span>
                        <-- <span>{{ selectedCountryCode.code }} </span> ->
                      </div> -->
                      <div class="selected-flag" @click="showDropdown = !showDropdown">
                        <template v-if="selectedCountryCodeObj">
                          <img :src="selectedCountryCodeObj.flag" class="flag-icon mt-1" />
                          <span class="mt-2">{{ selectedCountryCodeObj.name }}</span>
                          <img  src="@/assets/newIcons/down-arrow.png"  alt="Dropdown"  class="down-arrow-icon mt-2"/>
                        </template>
                        <template v-else>
                          <span>Select Country</span>
                        </template>
                      </div>
                      <!-- Dropdown -->
                      <div class="dropdown-list" v-if="showDropdown">
                        <div class="dropdown-item"  v-for="country in countryCodes" :key="country.iso"  @click="onSelectCountry(country)">
                          <div class="left-section">
                            <img :src="country.flag" class="flag-icon" />
                            <span class="country-name">{{ country.name }}</span>
                          </div>

                          <span class="country-code">{{ country.code }}</span>
                        </div>
                      </div>
                    </div>
                    <label>Select Country Code</label>
                  </div>
                </div>

                <!-- Phone Number Column -->
                <div class="col-md-7">
                  <div class="input-container float-top-label phone-field" :class="{ 'no-margin': errors.phoneNumber }">
                    <div class="phone-input-container">
                      <input  type="text"  :placeholder="phonePlaceholder"  v-model="editedItem.phoneNumber" @keypress="handleKeyPress"   @keydown="preventPrefixDelete" @input="updatePhoneNumber"/>
                      <!-- 👇 Fake placeholder: shows only when phone number digits are empty -->
                      <span
                        v-if="isPhoneNumberEmpty"
                        class="fake-phone-placeholder"
                        :style="{ left: fakePlaceholderLeft }"
                      >
                        {{ phonePlaceholder }}
                      </span>
                    </div>
                    <label>Contact Number</label>
                  </div>
                </div>

              </div>
              <!-- <div v-if="errors.phoneNumber" class="error-message">Please Enter Phone Number</div> -->
              <div v-if="errors.phoneNumber" class="error-message">
                {{ errors.phoneNumber === true ? 'Please enter contact number' : errors.phoneNumber }}
              </div>
              <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.email" @input="errors.email = false; validateEmail()">
                  <label >Email</label>
              </div>
              <!-- <div v-if="errors.email" class="error-message">Please Enter Email</div> -->
                     <div v-if="localFieldErrors.email" class="error-message">
    {{ localFieldErrors.email }}
  </div>
              <div v-if="errors.email" class="error-message">
                {{ errors.email === true ? 'Please enter email' : errors.email }}
              </div>
              <!-- <div class="input-container" v-if="$route.path === REGISTER_USER_PATH">
                  <div class="input-wrapper">
                    <input :type="showPassword ? 'text' : 'password'"  v-model="editedItem.password" @input="errors.password = false; validatePassword()">
                    <-- <i  :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }" class="password-eye"
                      @click="showPassword = !showPassword;">
                    </i> ->
                    <FontAwesomeIcon
                      :icon="showPassword ? ['fas', 'eye'] : ['fas', 'eye-slash'] "
                      class="password-eye" :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }"
                      @click="showPassword = !showPassword;"
                    />
                  <label >Password (Please Enter current/new password)</label>
                  </div>
              </div> 
              <-- <div v-if="errors.password" class="error-message">Please Enter Password</div> ->
              <div v-if="errors.password" class="error-message">
                {{ errors.password === true ? 'Please enter password' : errors.password }}
              </div> -->
              
              <!-- <div class="input-container" >
                <input type="text" placeholder=" "  v-model="editedItem.createdBy" @input="errors.createdBy = false" readonly>
                <label >Creating By</label>
              </div> -->
              <!-- <div v-if="errors.email" class="error-message">Please Enter Email</div> -->
              <!-- <div v-if="errors.createdBy" class="error-message">
                {{ errors.createdBy === true ? 'Please createdBy' : errors.createdBy }}
              </div> -->
              <div class="input-container" >
                <input type="text" placeholder=" "  v-model="userInfoString.username" @input="errors.modifiedBy = false" readonly>
                <label >Modified By</label>
              </div>
              <!-- <div v-if="errors.email" class="error-message">Please Enter Email</div> -->
              <div v-if="errors.modifiedBy" class="error-message">
                {{ errors.modifiedBy === true ? 'Please modifiedBy' : errors.modifiedBy }}
              </div>
              
              
                <!-- <select class="form-control form-select" v-model="editedItem.organizationName" @change="errors.OrganizationName = false" >
                    <option value="" selected>Select</option>
                    <option  :value="role.name" v-for="role in OrganizationNames" :key="role.name">
                        {{role.name}}
                    </option>
                </select>
                <div v-if="errors.OrganizationName" class="error-message">Please organization name</div> -->
                <!-- <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.organizationName" @input="errors.organizationName = false" readonly>
                  <label >Organization Name</label>
                    <div v-if="errors.organizationName" class="error-message">
                      {{ errors.organizationName === true ? 'Please organizationName' : errors.organizationName }}
                    </div>
                </div> -->
                <!-- <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Organization Name</p>
              </div> -->
              <!-- <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in OrganizationNames" :class="{ active: editedItem.organizationName === item.name }" :key="item.value"
                  @click="editedItem.organizationName = item.name;
                    editedItem.organizationId = item.value;  // auto-link ID
                    errors.organizationName = false;
                    console.log('organizationName selected:', item.value.organizationName)" >
                    {{ item.name }}
                  </div>        
                </div>
              </div> -->
               <div class="input-container">
                    <select class="form-control form-select" v-model="editedItem.organizationName"
                      @change="errors.OrganizationName = false" disabled>
                      <option value="" selected>Select</option>
                      <option  :value="role.name" v-for="role in OrganizationNames" :key="role.name">
                          {{role.name}}
                      </option>
                  </select>
                  <label class="form-label">Organization Name</label>
                </div>
              <div v-if="errors.organizationName" class="error-message">
                {{ errors.organizationName === true ? 'Please select organization name' : errors.organizationName }}
              </div>        
              <!-- <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Organization Id</p>
              </div>
              <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in OrganizationNames" :class="{ active: editedItem.organizationId === item.value, disabled: true }" :key="item.value"
                  @click="editedItem.organizationId = item.value; errors.organizationId = false; console.log('MessageType selected:', item.value)" >
                    {{ item.value }}
                  </div>
                </div>
              </div>
              <div v-if="errors.organizationId" class="error-message">Please Select Organization Id</div> -->
              <!-- <div class="input-container">
                  <input type="text" placeholder=" "  v-model="editedItem.organizationId" @input="errors.organizationId = false" readonly>
                <label >Organization Id</label>
                  <div v-if="errors.organizationId" class="error-message">
                    {{ errors.organizationId === true ? 'Please organizationId' : errors.organizationId }}
                  </div>
              </div> -->

              <!-- <div class="input-container">
                <select class="form-control form-select" v-model="editedItem.roleType">
                  <option value="" selected>Select</option>
                  <option  :value="role.value" v-for="role in roleTypes" :key="role.name">
                    {{role.name}}
                  </option>
                </select>
                <label >Select Role</label>
                <div v-if="errors.roleType" class="error-message">Please select role type</div>
              </div> -->
              <div class="py-2 mb-2 section-title">
                <p class="m-0 px-2">Role Type</p>
              </div>
              <div class=" protocol-container">
                <div class="protocol-chips">
                    
                  <div class="chip" v-for="item in roleTypes" :class="{ active: editedItem.roleType === item.value, }" :key="item.value"
                  @click="editedItem.roleType = item.value; errors.roleType = false; console.log('roleType selected:', item.value)" >
                    {{ item.name }}
                  </div>
                </div>
              </div>
              <div v-if="errors.roleType" class="error-message">Please select role type</div>
              <!-- Screens Section with Pencil Icon -->
              <div class="py-2 mb-2 section-title d-flex align-items-center">
                <p class="m-0 px-2 flex-grow-1">Edit Screens Access</p>
                <img src="@/assets/newIcons/edit-icon.png" alt="Edit" class="edit-icon" @click="openRoleModal">
              </div>
              <!-- <div v-if="editedItem.roleType">
                <h3>Select the access for screens</h3>
                <div v-for="screen in roles[editedItem.roleType].screens" :key="screen.value" class="screen-section">
                   For Screens without subscreens, display the checkboxes directly 
                  <table v-if="!screen.subScreens" class="table table-light-custom table-hover ">
                    <tbody>
                      <tr>
                        <td style="width: 50%">
                          <span class="screen-name">{{ screen.name }}</span>
                        </td>
                        <td style="width: 100%" class="access-checkboxes">
                          <label v-for="accessType in screen.screenAccesibility" :key="accessType" class="me-2">
                            <input type="checkbox" :value="accessType"  v-model="accessValues[screen.value]" @change="handleCheckboxChange($event, screen.value, null, accessType)"/>
                            {{ accessType }}
                          </label>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                   For Screens with subscreens, display the subscreens and checkboxes 
                  <div v-else class="sub-screens mt-3">
                    <h4 class="screen-name">{{ screen.name }}</h4>
                    <div class="sub-screen-container">
                      <table class="table table-light-custom table-hover">
                        <tbody>
                          <tr v-for="subScreen in screen.subScreens" :key="subScreen.value">
                            <td style="width: 50%">
                              <span class="sub-screen-name">{{ subScreen.name }}</span>
                            </td>
                            <td style="width: 100%" class="access-checkboxes">
                              <label v-for="accessType in subScreen.screenAccesibility" :key="accessType" class="me-2">
                                <input type="checkbox" :value="accessType"  v-model="accessValues[`${screen.value}.${subScreen.value}`]"  @change="handleCheckboxChange($event, screen.value, subScreen.value, accessType)"/>
                                {{ accessType }}
                              </label>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div> -->
            </div>
            <!-- </div> -->
            <!-- Edit User Details end -->

          </form>
        </div>
        <div class="d-flex align-items-center justify-content-end px-4 py-2 popup-footer">
          <button type="button" class="btn clear-btn clear-btn-w me-2" @click="closeModal" :disabled="isSubmitting || isSaving">Cancel</button>
          <button type="button" class="btn  search-btn " :disabled="!isFormDirty || isSubmitting || isSaving" form="newDataForm" @click="saveUpdateItem">{{ (isSubmitting || isSaving) ? 'Updating...' : 'Update' }}</button>
          <!-- <button type="button" v-if="$route.path=== REGISTER_USER_PATH" class ="btn btn-secondary w-25" :disabled="!isFormDirty" form="newDataForm" @click="validateFormAndRedirect">confirm Details</button> -->

      </div>
      
      <!-- </div> -->
    <!-- </div>
  </div> -->
  <!-- <div class="offcanvas-backdrop fade show" v-if="props.showEditModal"></div> -->
  </div>
   <userRoles v-if="showRoleModal" :showModal="showRoleModal" :roleType="editedItem.roleType" :screens="editedItem.screens" @updateScreens="updateScreens"
 @close="closeRoleModal"/>
</template>
<script setup>
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { defineProps, defineEmits, ref,computed,reactive,onMounted,watch,nextTick } from 'vue'
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
  PARTNERS_PATH,REGISTER_USER_PATH,INCIDENTS_PATH,PROFILE_PATH} from '@/routepaths.js';
import {useRoute} from 'vue-router'
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import axios from 'axios';
import userRoles from '../../userRoles.vue'
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { postcodeValidator } from "postcode-validator";
// import { useUsersStore } from '@/store/users/UsersStore';
import { faEye, faEyeSlash,faPencilAlt  } from '@fortawesome/free-solid-svg-icons'
library.add(faEye, faEyeSlash,faPencilAlt )


const route = ref(useRoute()) 
const showPassword = ref(false);
const userInfoString = JSON.parse(localStorage.getItem('user_info'));
const isSuperAdmin = ref(false);
onMounted(() => {
  if (userInfoString) {
      if (userInfoString.roleType === 'SuperAdmin') {
       
        // ✅ Show dropdown for Super Admin
        isSuperAdmin.value = true
      } else {
        // ✅ Auto-bind org details for non-Super Admin
        editedItem.value.OrganizationName = userInfoString.organizationName
        editedItem.value.organizationId = userInfoString.organizationId
      }
    } 
  }
)

const props = defineProps({
showEditModal: {
  type: Boolean,
  required: true
},
selectedItem: {
  type: Object,
  default: null
},
 fieldErrors: {
    type: Object,
    default: () => ({})
  },
  isSaving: {
    type: Boolean,
    default: false
  }
})
const localFieldErrors = reactive({ ...props.fieldErrors });

// Watch for prop changes to keep local copy updated
watch(
  () => props.fieldErrors,
  (newVal) => {
    // Clear all existing keys first by setting them to empty string
    Object.keys(localFieldErrors).forEach((key) => {
      localFieldErrors[key] = '';
    });
    // Then assign new values (this will overwrite with new errors if any)
    if (newVal && typeof newVal === 'object') {
      Object.keys(newVal).forEach((key) => {
        localFieldErrors[key] = newVal[key] || '';
      });
    }
  },
  { deep: true, immediate: true }
);

// Watch for modal opening to clear errors
watch(
  () => props.showEditModal,
  (isOpen) => {
    if (isOpen) {
      // Clear localFieldErrors when modal opens
      Object.keys(localFieldErrors).forEach((key) => {
        localFieldErrors[key] = '';
      });
    }
  }
);
const emit = defineEmits(['update', 'close'])

// Local flag to prevent multiple submissions
const isSubmitting = ref(false);

const editedItem = ref(JSON.parse(JSON.stringify(props.selectedItem)));
editedItem.value.originalConnectionName = props.selectedItem?.connection_Name || '';
if (route.value.path === RECEIVE_PROCESS_PATH) {
  editedItem.value.linkedPartnerKey = editedItem.value.linkedPartnerKey || '';
}

if (typeof editedItem.value.address !== 'object' || editedItem.value.address === null) {
  const oldAddress = editedItem.value.address || '';
  editedItem.value.address = {
    Street: typeof oldAddress === 'string' ? oldAddress : '',
    Landmark: '',
    Country: '',
    State: '',
    City: '',
    Postal: ''
  };
}
console.log('editedItem',editedItem.value)

// route.value.path === RECEIVE_PROCESS_PATH || route.value.path === REGISTER_USER_PATH ? 
//                       editedItem.value['password'] = '' : null
const getTitleName = computed(()=>{
  let { path,name } = route.value;
  path == PARTNERS_PATH ? name = 'Edit Partner' : ''
  path == RECEIVE_PROCESS_PATH ? name = 'Edit Connections' : ''
  path == SPLIT_PROCESS_PATH ? name = 'Edit Data Handling' : ''
  path == SEND_PROCESS_PATH ? name =  'Edit End Point' : ''
  path == ROUTE_PROCESS_PATH ? name = 'Edit Transformation' : ''
  path == REGISTER_USER_PATH ? name = 'Edit User' : ''
  return name
 })
//  const errors = ref(null);
 const errors = ref({ phoneNumber: '', countryCode: '' }); // Initialize error object

// Receive Process - Create Connection
 if (route.value.path === RECEIVE_PROCESS_PATH) {
  errors.value = reactive({
    filePattern: false,
    PartnerName: false,
    // postReceiveChannel:'',
    protocolType: false,
    url: false,
    port: false,
    inboundDirectory: false,
    outboundDirectory: false,
    userName: false,
    password: false,
    basePath: false,
    httpHost: false,
    as2Url: false,
    as2_PORT: false,
    as2Identifier: false,
    partnerCertPath: false,
    as2PrivateKey: false,
    encryptionAlgorithm: false,
    signAlgorithm: false,
    Private_Cert: false,
    Public_Cert: false,
    mdnRequired: false,
  })
 }
// Split Rule
if (route.value.path === SPLIT_PROCESS_PATH) {
  errors.value = reactive({
    sender:'',
    receiver:'',
    messageType:'',
    transactionType:'',
    splitRequired:'',
    preSplit:'',
    postSplit:''
  })
 }

// Route Rule
if (route.value.path === ROUTE_PROCESS_PATH) {
  errors.value = reactive({
    sender:'',
    receiver:'',
    messageType:'',
    transactionType:'',
    mapName:'',
    preRoute:'',
    postRoute:''
  })
 }

//  console.log(editedItem.value.status,'statusname')
//  console.log(editedItem.value.id,'id')
//  console.log(editedItem.value.priority,'priority')
// Send Rule
if (route.value.path === SEND_PROCESS_PATH) {
  errors.value = reactive({
    sender:'',
    receiver:'',
    messageType:'',
    transactionType:'',
    protocolChannel:'',
    EightyBitRequired:'',
    connection_Name:'',
    batchOutputFlag:'',
    preSend:'',
    postSend:'',
    filePattern:''
  })
 }
 // Edit Partner
 if (route.value.path === PARTNERS_PATH) {
  errors.value = reactive({
    PartnerName:'',
    partner_GSId:'',
    address:'',
    phoneNumber:'',
    email:'',
    country:'',
    state:'',
    city:'',
    pincode:'',
    landmark:'',
  })
 }
 // Edit Incidents
 if (route.value.path === INCIDENTS_PATH) {
  errors.value = reactive({
    incidentNumber:'',
    status:'',
    priority:'',
    subject:'',
    created_at:'',
    due_by:'',
  })
 }
//Edit User
if (route.value.path === REGISTER_USER_PATH) {
  errors.value = reactive({
    FirstName:'',
    LastName:'',
    // userId:'',
    phoneNumber:'',
    email:'',
    password:'',
    roleType:'',
    // modifiedOn:false,
    modifiedBy:'',
    createdBy:'',
    // createdOn:'',
    organizationName:'',
    organizationId:'',
    screens: false,
  })
 }
 // Edit Profile
 if (route.value.path === PROFILE_PATH) {
  errors.value = reactive({
    FirstName:'',
    LastName:'',
    // phoneNumber:'',

  })
 }
 const showRoleModal = ref(false);

 const openRoleModal = () => {
  // Ensure re-render even if already open before
  showRoleModal.value = false;
  nextTick(() => {
    showRoleModal.value = true;
  });
};

const closeRoleModal = () => {
  showRoleModal.value = false;
};
// When country changes, update states
watch(
  () => editedItem.value.address.Country,
  async (countryObj) => {
    // eslint-disable-next-line no-debugger
debugger;
    // Don't call API if country is empty, null, undefined or just whitespace
    if (!countryObj || (typeof countryObj === 'string' && countryObj.trim() === '')) {
      statesList.value = [];
      citiesList.value = [];
      editedItem.value.address.State = "";
      editedItem.value.address.City = "";
      editedItem.value.address.Postal = "";
      return;
    }
    // editedItem.value.address.Postal = "";
    loadingStates.value = true;
    try {
      // const countryName = typeof countryObj === 'string' ? countryObj : countryObj.name;
      const headers = { 'Content-Type': 'application/json' };
      const reqObj = { CountryName: countryObj };
      const res = await axios.post(`${process.env.VUE_APP_STATE_URI}`, JSON.stringify(reqObj), { headers });

      statesList.value = res.data || [];

      // If the previous state doesn't exist in the new list, clear it
      const stillValid = statesList.value.some(s =>
        s.state === editedItem.value.address.State || s.name === editedItem.value.address.State
      );
      if (!stillValid) {
        editedItem.value.address.State = "";
        editedItem.value.address.City = "";
         editedItem.value.address.Postal = "";
        citiesList.value = [];
      }
    } catch (e) {
      console.error('Error fetching states:', e);
      statesList.value = [];
      citiesList.value = [];
      editedItem.value.address.State = "";
      editedItem.value.address.City = "";
       editedItem.value.address.Postal = "";
    } finally {
      loadingStates.value = false;
    }
  }
);

// When state changes, update cities from the selected state
watch(() => editedItem.value.address.State, (stateName) => {
  if (!stateName || stateName === "N/A") {
    citiesList.value = [];
    editedItem.value.address.city =stateName === "N/A" ? "N/A" : "";
    return;
  }
loadingCities.value = true;
 try {
  const selectedState = statesList.value.find(s => s.state === stateName);
  citiesList.value = selectedState ? selectedState.cities : [];
}finally {
    loadingCities.value = false;
  }
  // Reset city
   editedItem.value.address.city = "";
});
const loadingStates = ref(false);
const loadingCities = ref(false);
// Computed flags for "N/A"
const showNAState = computed(
  () => editedItem.value.address?.Country && !loadingStates.value && statesList.value.length === 0
);
const showNACity = computed(
  () => editedItem.value.address?.State && !loadingCities.value && citiesList.value.length === 0
);
onMounted(async () => {
  if (!editedItem.value?.address) return;
if(route.value.path === PARTNERS_PATH){
  // Normalize Country if it’s stored as code/string
  // const c = editedItem.value.address.Country;
  // if (c && typeof c !== 'object' && countriesList.value?.length) {
  //   editedItem.value.address.Country =
  //     countriesList.value.find(x => x.name === c || x.code === c) || c;
  // }

  // // If we have a country, fetch states, then rebuild cities and keep City if valid
  // const countryName = editedItem.value.address.Country
  //   ? (typeof editedItem.value.address.Country === 'string'
  //       ? editedItem.value.address.Country
  //       : editedItem.value.address.Country.name)
  //   : "";

  // if (!countryName) return;

  try {
    const headers = { 'Content-Type': 'application/json' };
    const reqObj = { CountryName: editedItem.value.address.Country };
    const res = await axios.post(`${process.env.VUE_APP_STATE_URI}`, JSON.stringify(reqObj), { headers });
    statesList.value = res.data || [];

    const savedState = editedItem.value.address.State;
    const selectedState =
      statesList.value.find(s => s.state === savedState || s.name === savedState);

    citiesList.value = selectedState ? (selectedState.cities || []) : [];

    // Only keep saved city if it exists in the new list
    const savedCity = editedItem.value.address.City;
    // if (savedCity && !citiesList.value.includes(savedCity)) {
    //   editedItem.value.address.City = "";
    // }
          // 1) Preserve explicit "N/A" or empty savedCity
      if (savedCity === "N/A" || !savedCity) {
        editedItem.value.address.City = savedCity || "";
        await nextTick();
        return;
      }

      // 2) If citiesList is empty we cannot validate — preserve savedCity to avoid blink
      if (citiesList.value.length === 0) {
        await nextTick();
        return;
      }

      // 3) citiesList is non-empty: clear only if savedCity isn't present there
      if (!citiesList.value.includes(savedCity)) {
        editedItem.value.address.City = "";
      }

    // wait for DOM to reflect lists before binding
    await nextTick();
  } catch (e) {
    console.error('❌ Error during onMounted state/city fetch:', e);
  }
}
});


const countries =[
  {
    "name" : "Andorra",
    "code" : "AD"
  },
  {
    "name" : "United Arab Emirates",
    "code" : "AE"
  },
  {
    "name" : "Afghanistan",
    "code" : "AF"
  },
  {
    "name" : "Antigua and Barbuda",
    "code" : "AG"
  },
  {
    "name" : "Anguilla",
    "code" : "AI"
  },
  {
    "name" : "Albania",
    "code" : "AL"
  },
  {
    "name" : "Armenia",
    "code" : "AM"
  },
  {
    "name" : "Angola",
    "code" : "AO"
  },
  {
    "name" : "Antarctica",
    "code" : "AQ"
  },
  {
    "name" : "Argentina",
    "code" : "AR"
  },
  {
    "name" : "American Samoa",
    "code" : "AS"
  },
  {
    "name" : "Austria",
    "code" : "AT"
  },
  {
    "name" : "Australia",
    "code" : "AU"
  },
  {
    "name" : "Aruba",
    "code" : "AW"
  },
  {
    "name" : "Aland",
    "code" : "AX"
  },
  {
    "name" : "Azerbaijan",
    "code" : "AZ"
  },
  {
    "name" : "Bosnia and Herzegovina",
    "code" : "BA"
  },
  {
    "name" : "Barbados",
    "code" : "BB"
  },
  {
    "name" : "Bangladesh",
    "code" : "BD"
  },
  {
    "name" : "Belgium",
    "code" : "BE"
  },
  {
    "name" : "Burkina Faso",
    "code" : "BF"
  },
  {
    "name" : "Bulgaria",
    "code" : "BG"
  },
  {
    "name" : "Bahrain",
    "code" : "BH"
  },
  {
    "name" : "Burundi",
    "code" : "BI"
  },
  {
    "name" : "Benin",
    "code" : "BJ"
  },
  {
    "name" : "Saint Barthélemy",
    "code" : "BL"
  },
  {
    "name" : "Bermuda",
    "code" : "BM"
  },
  {
    "name" : "Brunei",
    "code" : "BN"
  },
  {
    "name" : "Bolivia",
    "code" : "BO"
  },
  {
    "name" : "Bonaire, Sint Eustatius, and Saba",
    "code" : "BQ"
  },
  {
    "name" : "Brazil",
    "code" : "BR"
  },
  {
    "name" : "Bahamas",
    "code" : "BS"
  },
  {
    "name" : "Bhutan",
    "code" : "BT"
  },
  {
    "name" : "Bouvet Island",
    "code" : "BV"
  },
  {
    "name" : "Botswana",
    "code" : "BW"
  },
  {
    "name" : "Belarus",
    "code" : "BY"
  },
  {
    "name" : "Belize",
    "code" : "BZ"
  },
  {
    "name" : "Canada",
    "code" : "CA"
  },
  {
    "name" : "Cocos (Keeling) Islands",
    "code" : "CC"
  },
  {
    "name" : "DR Congo",
    "code" : "CD"
  },
  {
    "name" : "Central African Republic",
    "code" : "CF"
  },
  {
    "name" : "Congo Republic",
    "code" : "CG"
  },
  {
    "name" : "Switzerland",
    "code" : "CH"
  },
  {
    "name" : "Ivory Coast",
    "code" : "CI"
  },
  {
    "name" : "Cook Islands",
    "code" : "CK"
  },
  {
    "name" : "Chile",
    "code" : "CL"
  },
  {
    "name" : "Cameroon",
    "code" : "CM"
  },
  {
    "name" : "China",
    "code" : "CN"
  },
  {
    "name" : "Colombia",
    "code" : "CO"
  },
  {
    "name" : "Costa Rica",
    "code" : "CR"
  },
  {
    "name" : "Cuba",
    "code" : "CU"
  },
  {
    "name" : "Cabo Verde",
    "code" : "CV"
  },
  {
    "name" : "Curaçao",
    "code" : "CW"
  },
  {
    "name" : "Christmas Island",
    "code" : "CX"
  },
  {
    "name" : "Cyprus",
    "code" : "CY"
  },
  {
    "name" : "Czechia",
    "code" : "CZ"
  },
  {
    "name" : "Germany",
    "code" : "DE"
  },
  {
    "name" : "Djibouti",
    "code" : "DJ"
  },
  {
    "name" : "Denmark",
    "code" : "DK"
  },
  {
    "name" : "Dominica",
    "code" : "DM"
  },
  {
    "name" : "Dominican Republic",
    "code" : "DO"
  },
  {
    "name" : "Algeria",
    "code" : "DZ"
  },
  {
    "name" : "Ecuador",
    "code" : "EC"
  },
  {
    "name" : "Estonia",
    "code" : "EE"
  },
  {
    "name" : "Egypt",
    "code" : "EG"
  },
  {
    "name" : "Western Sahara",
    "code" : "EH"
  },
  {
    "name" : "Eritrea",
    "code" : "ER"
  },
  {
    "name" : "Spain",
    "code" : "ES"
  },
  {
    "name" : "Ethiopia",
    "code" : "ET"
  },
  {
    "name" : "Finland",
    "code" : "FI"
  },
  {
    "name" : "Fiji",
    "code" : "FJ"
  },
  {
    "name" : "Falkland Islands",
    "code" : "FK"
  },
  {
    "name" : "Micronesia",
    "code" : "FM"
  },
  {
    "name" : "Faroe Islands",
    "code" : "FO"
  },
  {
    "name" : "France",
    "code" : "FR"
  },
  {
    "name" : "Gabon",
    "code" : "GA"
  },
  {
    "name" : "United Kingdom",
    "code" : "GB"
  },
  {
    "name" : "Grenada",
    "code" : "GD"
  },
  {
    "name" : "Georgia",
    "code" : "GE"
  },
  {
    "name" : "French Guiana",
    "code" : "GF"
  },
  {
    "name" : "Guernsey",
    "code" : "GG"
  },
  {
    "name" : "Ghana",
    "code" : "GH"
  },
  {
    "name" : "Gibraltar",
    "code" : "GI"
  },
  {
    "name" : "Greenland",
    "code" : "GL"
  },
  {
    "name" : "The Gambia",
    "code" : "GM"
  },
  {
    "name" : "Guinea",
    "code" : "GN"
  },
  {
    "name" : "Guadeloupe",
    "code" : "GP"
  },
  {
    "name" : "Equatorial Guinea",
    "code" : "GQ"
  },
  {
    "name" : "Greece",
    "code" : "GR"
  },
  {
    "name" : "South Georgia and South Sandwich Islands",
    "code" : "GS"
  },
  {
    "name" : "Guatemala",
    "code" : "GT"
  },
  {
    "name" : "Guam",
    "code" : "GU"
  },
  {
    "name" : "Guinea-Bissau",
    "code" : "GW"
  },
  {
    "name" : "Guyana",
    "code" : "GY"
  },
  {
    "name" : "Hong Kong",
    "code" : "HK"
  },
  {
    "name" : "Heard and McDonald Islands",
    "code" : "HM"
  },
  {
    "name" : "Honduras",
    "code" : "HN"
  },
  {
    "name" : "Croatia",
    "code" : "HR"
  },
  {
    "name" : "Haiti",
    "code" : "HT"
  },
  {
    "name" : "Hungary",
    "code" : "HU"
  },
  {
    "name" : "Indonesia",
    "code" : "ID"
  },
  {
    "name" : "Ireland",
    "code" : "IE"
  },
  {
    "name" : "Israel",
    "code" : "IL"
  },
  {
    "name" : "Isle of Man",
    "code" : "IM"
  },
  {
    "name" : "India",
    "code" : "IN"
  },
  {
    "name" : "British Indian Ocean Territory",
    "code" : "IO"
  },
  {
    "name" : "Iraq",
    "code" : "IQ"
  },
  {
    "name" : "Iran",
    "code" : "IR"
  },
  {
    "name" : "Iceland",
    "code" : "IS"
  },
  {
    "name" : "Italy",
    "code" : "IT"
  },
  {
    "name" : "Jersey",
    "code" : "JE"
  },
  {
    "name" : "Jamaica",
    "code" : "JM"
  },
  {
    "name" : "Jordan",
    "code" : "JO"
  },
  {
    "name" : "Japan",
    "code" : "JP"
  },
  {
    "name" : "Kenya",
    "code" : "KE"
  },
  {
    "name" : "Kyrgyzstan",
    "code" : "KG"
  },
  {
    "name" : "Cambodia",
    "code" : "KH"
  },
  {
    "name" : "Kiribati",
    "code" : "KI"
  },
  {
    "name" : "Comoros",
    "code" : "KM"
  },
  {
    "name" : "St Kitts and Nevis",
    "code" : "KN"
  },
  {
    "name" : "North Korea",
    "code" : "KP"
  },
  {
    "name" : "South Korea",
    "code" : "KR"
  },
  {
    "name" : "Kuwait",
    "code" : "KW"
  },
  {
    "name" : "Cayman Islands",
    "code" : "KY"
  },
  {
    "name" : "Kazakhstan",
    "code" : "KZ"
  },
  {
    "name" : "Laos",
    "code" : "LA"
  },
  {
    "name" : "Lebanon",
    "code" : "LB"
  },
  {
    "name" : "Saint Lucia",
    "code" : "LC"
  },
  {
    "name" : "Liechtenstein",
    "code" : "LI"
  },
  {
    "name" : "Sri Lanka",
    "code" : "LK"
  },
  {
    "name" : "Liberia",
    "code" : "LR"
  },
  {
    "name" : "Lesotho",
    "code" : "LS"
  },
  {
    "name" : "Lithuania",
    "code" : "LT"
  },
  {
    "name" : "Luxembourg",
    "code" : "LU"
  },
  {
    "name" : "Latvia",
    "code" : "LV"
  },
  {
    "name" : "Libya",
    "code" : "LY"
  },
  {
    "name" : "Morocco",
    "code" : "MA"
  },
  {
    "name" : "Monaco",
    "code" : "MC"
  },
  {
    "name" : "Moldova",
    "code" : "MD"
  },
  {
    "name" : "Montenegro",
    "code" : "ME"
  },
  {
    "name" : "Saint Martin",
    "code" : "MF"
  },
  {
    "name" : "Madagascar",
    "code" : "MG"
  },
  {
    "name" : "Marshall Islands",
    "code" : "MH"
  },
  {
    "name" : "North Macedonia",
    "code" : "MK"
  },
  {
    "name" : "Mali",
    "code" : "ML"
  },
  {
    "name" : "Myanmar",
    "code" : "MM"
  },
  {
    "name" : "Mongolia",
    "code" : "MN"
  },
  {
    "name" : "Macao",
    "code" : "MO"
  },
  {
    "name" : "Northern Mariana Islands",
    "code" : "MP"
  },
  {
    "name" : "Martinique",
    "code" : "MQ"
  },
  {
    "name" : "Mauritania",
    "code" : "MR"
  },
  {
    "name" : "Montserrat",
    "code" : "MS"
  },
  {
    "name" : "Malta",
    "code" : "MT"
  },
  {
    "name" : "Mauritius",
    "code" : "MU"
  },
  {
    "name" : "Maldives",
    "code" : "MV"
  },
  {
    "name" : "Malawi",
    "code" : "MW"
  },
  {
    "name" : "Mexico",
    "code" : "MX"
  },
  {
    "name" : "Malaysia",
    "code" : "MY"
  },
  {
    "name" : "Mozambique",
    "code" : "MZ"
  },
  {
    "name" : "Namibia",
    "code" : "NA"
  },
  {
    "name" : "New Caledonia",
    "code" : "NC"
  },
  {
    "name" : "Niger",
    "code" : "NE"
  },
  {
    "name" : "Norfolk Island",
    "code" : "NF"
  },
  {
    "name" : "Nigeria",
    "code" : "NG"
  },
  {
    "name" : "Nicaragua",
    "code" : "NI"
  },
  {
    "name" : "The Netherlands",
    "code" : "NL"
  },
  {
    "name" : "Norway",
    "code" : "NO"
  },
  {
    "name" : "Nepal",
    "code" : "NP"
  },
  {
    "name" : "Nauru",
    "code" : "NR"
  },
  {
    "name" : "Niue",
    "code" : "NU"
  },
  {
    "name" : "New Zealand",
    "code" : "NZ"
  },
  {
    "name" : "Oman",
    "code" : "OM"
  },
  {
    "name" : "Panama",
    "code" : "PA"
  },
  {
    "name" : "Peru",
    "code" : "PE"
  },
  {
    "name" : "French Polynesia",
    "code" : "PF"
  },
  {
    "name" : "Papua New Guinea",
    "code" : "PG"
  },
  {
    "name" : "Philippines",
    "code" : "PH"
  },
  {
    "name" : "Pakistan",
    "code" : "PK"
  },
  {
    "name" : "Poland",
    "code" : "PL"
  },
  {
    "name" : "Saint Pierre and Miquelon",
    "code" : "PM"
  },
  {
    "name" : "Pitcairn Islands",
    "code" : "PN"
  },
  {
    "name" : "Puerto Rico",
    "code" : "PR"
  },
  {
    "name" : "Palestine",
    "code" : "PS"
  },
  {
    "name" : "Portugal",
    "code" : "PT"
  },
  {
    "name" : "Palau",
    "code" : "PW"
  },
  {
    "name" : "Paraguay",
    "code" : "PY"
  },
  {
    "name" : "Qatar",
    "code" : "QA"
  },
  {
    "name" : "Réunion",
    "code" : "RE"
  },
  {
    "name" : "Romania",
    "code" : "RO"
  },
  {
    "name" : "Serbia",
    "code" : "RS"
  },
  {
    "name" : "Russia",
    "code" : "RU"
  },
  {
    "name" : "Rwanda",
    "code" : "RW"
  },
  {
    "name" : "Saudi Arabia",
    "code" : "SA"
  },
  {
    "name" : "Solomon Islands",
    "code" : "SB"
  },
  {
    "name" : "Seychelles",
    "code" : "SC"
  },
  {
    "name" : "Sudan",
    "code" : "SD"
  },
  {
    "name" : "Sweden",
    "code" : "SE"
  },
  {
    "name" : "Singapore",
    "code" : "SG"
  },
  {
    "name" : "Saint Helena",
    "code" : "SH"
  },
  {
    "name" : "Slovenia",
    "code" : "SI"
  },
  {
    "name" : "Svalbard and Jan Mayen",
    "code" : "SJ"
  },
  {
    "name" : "Slovakia",
    "code" : "SK"
  },
  {
    "name" : "Sierra Leone",
    "code" : "SL"
  },
  {
    "name" : "San Marino",
    "code" : "SM"
  },
  {
    "name" : "Senegal",
    "code" : "SN"
  },
  {
    "name" : "Somalia",
    "code" : "SO"
  },
  {
    "name" : "Suriname",
    "code" : "SR"
  },
  {
    "name" : "South Sudan",
    "code" : "SS"
  },
  {
    "name" : "São Tomé and Príncipe",
    "code" : "ST"
  },
  {
    "name" : "El Salvador",
    "code" : "SV"
  },
  {
    "name" : "Sint Maarten",
    "code" : "SX"
  },
  {
    "name" : "Syria",
    "code" : "SY"
  },
  {
    "name" : "Eswatini",
    "code" : "SZ"
  },
  {
    "name" : "Turks and Caicos Islands",
    "code" : "TC"
  },
  {
    "name" : "Chad",
    "code" : "TD"
  },
  {
    "name" : "French Southern Territories",
    "code" : "TF"
  },
  {
    "name" : "Togo",
    "code" : "TG"
  },
  {
    "name" : "Thailand",
    "code" : "TH"
  },
  {
    "name" : "Tajikistan",
    "code" : "TJ"
  },
  {
    "name" : "Tokelau",
    "code" : "TK"
  },
  {
    "name" : "Timor-Leste",
    "code" : "TL"
  },
  {
    "name" : "Turkmenistan",
    "code" : "TM"
  },
  {
    "name" : "Tunisia",
    "code" : "TN"
  },
  {
    "name" : "Tonga",
    "code" : "TO"
  },
  {
    "name" : "Türkiye",
    "code" : "TR"
  },
  {
    "name" : "Trinidad and Tobago",
    "code" : "TT"
  },
  {
    "name" : "Tuvalu",
    "code" : "TV"
  },
  {
    "name" : "Taiwan",
    "code" : "TW"
  },
  {
    "name" : "Tanzania",
    "code" : "TZ"
  },
  {
    "name" : "Ukraine",
    "code" : "UA"
  },
  {
    "name" : "Uganda",
    "code" : "UG"
  },
  {
    "name" : "U.S. Outlying Islands",
    "code" : "UM"
  },
  {
    "name" : "United States",
    "code" : "US"
  },
  {
    "name" : "Uruguay",
    "code" : "UY"
  },
  {
    "name" : "Uzbekistan",
    "code" : "UZ"
  },
  {
    "name" : "Vatican City",
    "code" : "VA"
  },
  {
    "name" : "St Vincent and Grenadines",
    "code" : "VC"
  },
  {
    "name" : "Venezuela",
    "code" : "VE"
  },
  {
    "name" : "British Virgin Islands",
    "code" : "VG"
  },
  {
    "name" : "U.S. Virgin Islands",
    "code" : "VI"
  },
  {
    "name" : "Vietnam",
    "code" : "VN"
  },
  {
    "name" : "Vanuatu",
    "code" : "VU"
  },
  {
    "name" : "Wallis and Futuna",
    "code" : "WF"
  },
  {
    "name" : "Samoa",
    "code" : "WS"
  },
  {
    "name" : "Kosovo",
    "code" : "XK"
  },
  {
    "name" : "Yemen",
    "code" : "YE"
  },
  {
    "name" : "Mayotte",
    "code" : "YT"
  },
  {
    "name" : "South Africa",
    "code" : "ZA"
  },
  {
    "name" : "Zambia",
    "code" : "ZM"
  },
  {
    "name" : "Zimbabwe",
    "code" : "ZW"
  }
]
const countriesList = ref(countries);
const statesList = ref([]);
const citiesList = ref([]);
const getProtocolName = (value) => {
  const item = protocolItems.value.find(i => i.value === value);
  return item ? item.name : '';
};

const protocolItems = ref([
{ name: 'FTP', value: 'FTP' },
{ name: 'SFTP', value: 'SFTP' },
{ name: 'HTTP', value: 'HTTP' },
// { name: 'FTPGET', value: 'FTPGET' },
// { name: 'SFTPGET', value: 'SFTPGET' },
{ name: 'AS2', value: 'AS2' },
// { name: 'JMS II', value: 'JMS II' },
// { name: 'MQ', value: 'MQ' },
// { name: 'EMAIL', value: 'EMAIL' },
// { name: 'FILE', value: 'FILE' },
])

const messageTypes = ref([
{ name: 'X12', value: 'X12'},
{ name: 'EDIFACT', value: 'EDIFACT'},
{ name: 'CSV', value: 'CSV'},
{ name: 'XML', value: 'XML'},
{ name: 'JSON', value: 'JSON'},
{ name: 'Flat File', value: 'Flat File'},
])
const splitRequiredItems = ref([
  { name: 'True', value: 'True'},
  { name: 'False', value: 'False'},
])
const EightyBitRequiredItems = ref([
  { name: 'True', value: 'True'},
  { name: 'False', value: 'False'},
])
const BatchOutputFilesRequiredItems = ref([
  { name: 'True', value: 'True'},
  { name: 'False', value: 'False'},
])
const roleTypes = ref([
  { name: 'Admin', value: 'Admin' },
  { name: 'Developer', value: 'Developer' },
  { name: 'Support Role', value: 'SupportRole'},
  { name: 'BA', value: 'BA' }
])

const statusType = ref([
// { name: 'Open', value: 'open'},
// { name: 'Pending', value: 'pending'},
// { name: 'Resolved', value: 'resolved'},
// { name: 'Closed', value: 'closed'},
{ name: 'To Do', value: 'To Do'},
{ name: 'In Progress', value: 'In Progress'},
{ name: 'Done', value: 'Done'},
])

const priorityType = ref([
// { name: 'Low', value: 'low'},
// { name: 'Medium', value: 'medium'},
// { name: 'High', value: 'high'},
// { name: 'Urgent', value: 'urgent'},
{ name: 'Highest', value: 'Highest'},
{ name: 'High', value: 'High'},
{ name: 'Medium', value: 'Medium'},
{ name: 'Low', value: 'Low'},
{ name: 'Lowest', value: 'Lowest'},
])
const encryptionAlgorithmItems = ref([
  { name: 'AES with 128-bit key', value: 'AES128_CBC' },
  { name: 'AES with 192-bit key', value: 'AES192_CBC' },
  { name: 'AES with 256-bit key', value: 'AES256_CBC' },
  { name: 'Triple DES', value: 'DES_EDE3_CBC' },
])
const signAlgorithmItems = ref([
  { name: 'SHA1withRSA (legacy)', value: 'SHA1withRSA' },
  { name: 'SHA224withRSA', value: 'SHA224withRSA' },
  { name: 'SHA256withRSA (commonly used)', value: 'SHA256withRSA' },
  { name: 'SHA384withRSA', value: 'SHA384withRSA' },
  { name: 'SHA512withRSA (high security)', value: 'SHA-512' },
  { name: 'NA', value: 'NA' },
])
const partnerMDNItems = ref([
  {name:'Syncronous(sign)',value:'Syncronous(sign)'},
  {name:'Syncronous(unSign)',value:'Syncronous(unSign)'},
  {name:'Asyncronous(sign)',value:'Asyncronous(sign)'},
  {name:'Asyncronous(unSign)',value:'Asyncronous(unSign)'},
  {name:'NA',value:'NA'}
])
const orgMDNItems = ref([
  {name:'Syncronous',value:'Syncronous'},
  {name:'Asyncronous',value:'Asyncronous'},
  {name:'NA',value:'NA'}
])

const OrganizationNames = ref([
  { name: 'Archents', value: 'archents_IARC056' },
  { name: 'Aciana', value: 'aciana_IARC123' },
  { name: 'Global organization', value: 'global_1234'},
  { name: 'STG Logistics', value: 'STGLogistics'},
  { name: 'RXO', value: 'rxo'},
  { name: 'LTL', value: 'ltl'},
])
// const isFormValid = ref(false); // Define isFormValid as a reactive ref
// const router = useRouter();
// const validateFormAndRedirect = () => {
//   if (validateForm()) {
//     isFormValid.value = true;
//     const userData = {
//       ...editedItem.value,
//     };
//     console.log(userData,'uuuuuuuuuuuu')
//     const usersStore = useUsersStore();
//     usersStore.saveUserData(userData); // Add this line
//     console.log(userData,'uuuuuuuuuuuuuuuu')
//     router.push({
//       name: 'Roles',
//       // query: { ...userData },
//     });
//   } else {
//     isFormValid.value = false;
//   }
// };

const saveUpdateItem = () => {
  // Prevent multiple submissions
  if (isSubmitting.value || props.isSaving) return;
  isSubmitting.value = true;
  
   // eslint-disable-next-line no-debugger
debugger;

  if (!hasPatternErrors()) {
    // Validate phone number before form validation
    if (selectedCountryCode.value) {
      validatePhoneNumber();
      // If country code is selected but no contact number, prevent save
      if (selectedCountryCode.value && !searchText.value?.trim()) {
        errors.value.phoneNumber = 'Please enter contact number';
        isSubmitting.value = false;
        return;
      }
    }
    
    if (validateForm()) {
      // Only update phone number if both country code and contact number exist
      if(selectedCountryCode.value && searchText.value?.trim()){
        editedItem.value.phoneNumber = `${selectedCountryCode.value} ${searchText.value.trim()}`
      }
if (route.value.path === RECEIVE_PROCESS_PATH) {
  const originalName = editedItem.value?.originalConnectionName?.trim()?.toLowerCase() || '';
  const editedName = editedItem.value?.connection_Name?.trim()?.toLowerCase() || '';

  // ✅ Only validate if the connection name was modified
  if (editedName !== originalName) {
    const existingConnection = connectionList.value.some((partner) => {
      const partnerName = partner?.trim()?.toLowerCase() || '';
      return partnerName === editedName;
    });

    if (existingConnection) {
      localFieldErrors.PartnerName =
        "Connection name already exists. Please enter a different name.";
      isSubmitting.value = false;
      return;
    } else {
      localFieldErrors.PartnerName = "";
    }
  } else {
    // ✅ Clear error if name not changed
    localFieldErrors.PartnerName = "";
  }
}
  if (route.value.path === REGISTER_USER_PATH) {
    const accessData = transformedScreensData.value;

    if (accessData && Object.keys(accessData).length > 0) {
      // Run validations only if accessData exists and has keys
      const allScreensHaveAccess = Object.values(accessData).every(access => {
        if (typeof access === 'object') {
          return Object.values(access).some(val => val && val.length > 0);
        } else {
          return access && access.length > 0;
        }
      });

      if (!allScreensHaveAccess) {
        alert('Please select at least one access for each screen');
        isSubmitting.value = false;
        return;
      }

      const allNA = Object.values(accessData).every(access => {
        if (typeof access === 'object') {
          return Object.values(access).every(val => val === 'NA');
        } else {
          return access === 'NA';
        }
      });

      const allUnchecked = Object.values(accessData).every(access => {
        if (typeof access === 'object') {
          return Object.values(access).every(val => val === '');
        } else {
          return access === '';
        }
      });

      if (allNA) {
        alert('Please select at least one non-NA access type');
        isSubmitting.value = false;
        return;
      } else if (allUnchecked) {
        alert('Please select at least one access type');
        isSubmitting.value = false;
        return;
      }

      // ✅ Only assign screens if transformed data exists
      editedItem.value.screens = accessData;
    } else {
      // accessData is null or empty — keep existing screens
      editedItem.value.screens = editedItem.value.screens || {};
    }
  }
      // editedItem.value.screens = transformedScreensData.value || editedItem.value.screens;
      editedItem.value.modifiedBy = userInfoString.username;
  //      const editedData = {
  //   ...editedItem.value,
  //   address: {
  //     ...editedItem.value.address,
  //     Country: editedItem.value.address.Country?.name || ""   // ⭐ only send name
  //   }
  // };
      const partner = partnerOptions.value.find((item) => partnerOptionKey(item) === editedItem.value.linkedPartnerKey);
      if (route.value.path === RECEIVE_PROCESS_PATH && partner) {
        editedItem.value.linkedPartnerName = partner.PartnerName;
        editedItem.value.partner_GSId = partner.partner_GSId || '';
        editedItem.value.PartnerName = partner.PartnerName;
      }
      emit('update', { id: editedItem.value.id, ...editedItem.value });
      // Note: isSubmitting stays true until parent's isSaving becomes false
      // closeModal();
    } else {
      // validateForm() returned false
      isSubmitting.value = false;
    }
  } else {
    // hasPatternErrors() returned true
    isSubmitting.value = false;
  }
}
const hasPatternErrors = () => {
  console.log(errors.value,'err')
  return Object.values(errors.value).some(error => error && error !== '');
}
const closeModal = () => {
isSubmitting.value = false;
emit('close');
resetForm()
}

// Reset isSubmitting when parent's isSaving becomes false
watch(() => props.isSaving, (newVal) => {
  if (!newVal) {
    isSubmitting.value = false;
  }
});
const resetForm = ()=>{
    Object.entries(errors.value).forEach(([key]) => {
      errors.value[key] = false
});
    // Clear localFieldErrors to prevent errors from persisting when modal is reopened
    Object.keys(localFieldErrors).forEach((key) => {
      localFieldErrors[key] = '';
    });
}
const validateForm = () => {
  // Special handling for Receive Process connection name
  if (route.value.path === RECEIVE_PROCESS_PATH) {
    const name = (editedItem.value.connection_Name || '').trim();
    errors.value.PartnerName = name === '';
    errors.value.linkedPartnerKey = !(editedItem.value.linkedPartnerKey || '').trim();
  }

  for (const key in editedItem.value) {
      console.log(editedItem.value,'foredit')
    //   if(route.value.path === SPLIT_PROCESS_PATH || route.value.path === SEND_PROCESS_PATH){
    //   if (editedItem.value.messageType === 'CSV' ||editedItem.value.messageType === 'EDIFACT'
    //       ||editedItem.value.messageType === 'XML' || editedItem.value.messageType === 'JSON' || 
    //           editedItem.value.messageType === 'Flat File') {
    //     if (Reflect.has(editedItem.value, key)) {
    //       if (
    //         key !== 'preSplit' &&
    //       key !== 'postSplit' &&
    //       key !== 'preRoute' &&
    //       key !== 'postRoute' &&
    //       key !== 'preSend' &&
    //       key !== 'postSend' &&
    //       key !== 'filePattern'&& 
    //       key !== 'transactionType'
    //       ) {
    //         errors.value[key] = editedItem.value[key]==='';

    //       }
    //     }
    //   }else {
    //   if (Reflect.has(editedItem.value, key)) {
    //     if (
    //       key !== 'preSplit' &&
    //       key !== 'postSplit' &&
    //       key !== 'preRoute' &&
    //       key !== 'postRoute' &&
    //       key !== 'preSend' &&
    //       key !== 'postSend' &&
    //       key !== 'filePattern'
    //     ) {
    //       errors.value[key] = editedItem.value[key]==='';

    //     }
    //   }
    // }
    // }
    if (Reflect.has(editedItem.value, key)) {
      console.log(editedItem.value, 'ifedit');
      if (
        key !== 'preSplit' &&
        key !== 'postSplit' &&
        key !== 'preRoute' &&
        key !== 'postRoute' &&
        key !== 'preSend' &&
        key !== 'postSend' &&
        key !== 'filePattern' &&
        key !== 'mdn_Required' &&
        key !== 'address' &&
        key !== 'country' &&
        key !== 'city' &&
        key !== 'state' &&
        key !== 'landmark' &&
        key !== 'pincode' &&
        key !== 'originalConnectionName'
      ) {
        // For connection name we already mapped the error to PartnerName above
        if (route.value.path === RECEIVE_PROCESS_PATH && (key === 'connection_Name' || key === 'linkedPartnerKey' || key === 'partner_GSId' || key === 'linkedPartnerName')) {
          continue;
        }
        // Special handling for phoneNumber - check if it has actual digits, not just country code
        if (key === 'phoneNumber') {
          // Validate phone number properly - check if country code exists but no contact number
          validatePhoneNumber();
          // If error exists, the validation will set it, otherwise continue
        } else {
          errors.value[key] = editedItem.value[key] === '';
        }
      }
    }
  }
  const errorValues = Object.values(errors.value);
  return !errorValues.includes(true);
}
const validatePhoneNumber = () => {
  const hasContactNumber = searchText.value?.trim();
  
  if (!selectedCountryCode.value && hasContactNumber) {
    errors.value.phoneNumber = 'Please select a country code';
  } else if (selectedCountryCode.value && !hasContactNumber) {
    errors.value.phoneNumber = 'Please enter contact number';
  } else if (selectedCountryCode.value && hasContactNumber) {
    // Get digits only (remove any non-digit characters)
    const digits = searchText.value.replace(/\D/g, '');
    
    // Country-specific rules - check BEFORE libphonenumber validation
    if (selectedCountryCodeObj.value?.iso === "IN" && digits.length > 0 && !/^[6-9]\d{9}$/.test(digits)) {
      errors.value.phoneNumber = "Indian mobile numbers must start with 6–9";
      return;
    }

    if (selectedCountryCodeObj.value?.iso === "US" && digits.length > 0 && !/^[2-9]\d{9}$/.test(digits)) {
      errors.value.phoneNumber = "US phone numbers cannot start with 0 or 1";
      return;
    }

    // libphonenumber validation
    const phoneNumber = parsePhoneNumberFromString(selectedCountryCode.value + ' ' + searchText.value);
    if (phoneNumber && phoneNumber.isValid()) {
      errors.value.phoneNumber = false;
    } else {
      errors.value.phoneNumber = 'Please enter a valid contact number';
    }
  } else if (!selectedCountryCode.value && !searchText.value) {
    errors.value.phoneNumber = false;
  }
};
const selectedCountryCode = ref("");        // stores "+91" etc.
const selectedCountryCodeObj = ref(null);   // full object (flag, name, maxLength)
const searchText = ref("");
const showDropdown = ref(false);

const countryCodes = [
  { name: 'India', iso: 'IN', code: '+91', maxLength: 10, flag: require('@/assets/newIcons/india.png') },
  { name: 'United States', iso: 'US', code: '+1', maxLength: 10, flag: require('@/assets/newIcons/US.png') },
  { name: 'United Kingdom', iso: 'GB', code: '+44', maxLength: 10, flag: require('@/assets/newIcons/UK.png') },
  { name: 'China', iso: 'CN', code: '+86', maxLength: 11, flag: require('@/assets/newIcons/china.png') },
  { name: 'Germany', iso: 'DE', code: '+49', maxLength: 11, flag: require('@/assets/newIcons/germany.png') },
  { name: 'Canada', iso: 'CA', code: '+1', maxLength: 10,flag: require('@/assets/newIcons/canada.png') },
];
// PLACEHOLDERS (XXXXX)
const pincodePlaceholder = ref("X".repeat(5));   
const phonePlaceholder = computed(() => {
  if (selectedCountryCodeObj.value && selectedCountryCodeObj.value.maxLength) {
    return "X".repeat(selectedCountryCodeObj.value.maxLength);
  }
  return "XXXXXXXXXX"; // default fallback
});

// Computed property to check if phone number digits are empty (excluding country code)
const isPhoneNumberEmpty = computed(() => {
  if (!editedItem.value.phoneNumber) return true;
  const countryCode = selectedCountryCode.value || "";
  const prefix = countryCode ? countryCode + " " : "";
  // Extract digits after prefix
  const digits = editedItem.value.phoneNumber.slice(prefix.length).replace(/\D/g, "");
  return !digits || digits.length === 0;
});

// Computed property to calculate placeholder left offset based on country code width
const fakePlaceholderLeft = computed(() => {
  if (!selectedCountryCode.value) return '28px';
  // In EditProcess, selectedCountryCode.value is a string (e.g., "+91"), not an object
  const codeLength = selectedCountryCode.value.length;
  // Approximate: each character is about 8px, plus some padding
  return (codeLength * 8 + 12) + 'px';
});

const onSelectCountry = (country) => {
  const previousCountryCode = selectedCountryCode.value;
  const isSameCountryCode = previousCountryCode === country.code;
  
  selectedCountryCode.value = country.code;    // ex: "+91"
  selectedCountryCodeObj.value = country;      // full object
  showDropdown.value = false;

  // Only clear the phone number digits if country code is different
  // If same country code is selected, preserve the existing number
  if (!isSameCountryCode) {
    searchText.value = "";
    // Set phone number to only the country code with space
    editedItem.value.phoneNumber = country.code + " ";
  } else {
    // Same country code selected - preserve existing number
    // Update phone number format to ensure consistency
    if (searchText.value?.trim()) {
      editedItem.value.phoneNumber = country.code + " " + searchText.value.trim();
    } else {
      editedItem.value.phoneNumber = country.code + " ";
    }
  }
  
  // Clear error when country code changes, but don't validate until Update is clicked
  errors.value.phoneNumber = false;
};

// const handleCountryCodeChange = (event) => {
//   const countryCode = event.target.value;
//   editedItem.value.phoneNumber = `${countryCode} ${searchText.value}`;
// };

// const updatePhoneNumber = () => {
//   const selected = countryCodes.find(c => c.code === selectedCountryCode.value);
//   if (selected && searchText.value.length > selected.maxLength) {
//     searchText.value = searchText.value.slice(0, selected.maxLength);
//   }

//   editedItem.value.phoneNumber = `${selectedCountryCode.value} ${searchText.value}`;
//   errors.value.phoneNumber = false;
//   validatePhoneNumber();
// };
const updatePhoneNumber = (e) => {
  const countryCode = selectedCountryCode.value || "";
  const prefix = countryCode ? countryCode + " " : "";
  const input = e.target;

  let value = input.value || "";

  // If prefix exists and value doesn't start with it, normalize
  if (prefix && !value.startsWith(prefix)) {
    // strip any existing +digits prefix and re-add our prefix
    value = value.replace(/^\+\d+\s*/, "");
    value = prefix + value;
  }

  // Extract digits after prefix
  let digits = value.slice(prefix.length).replace(/\D/g, "");

  const selected = countryCodes.find((c) => c.code === countryCode);
  const maxLen = selected ? selected.maxLength : 15;

  if (digits.length > maxLen) {
    digits = digits.slice(0, maxLen);
  }

  searchText.value = digits;

  const finalValue = prefix + digits;
  editedItem.value.phoneNumber = finalValue;
  input.value = finalValue;        // keep DOM in sync

  // Clear error when user types, but don't validate until Update is clicked
  errors.value.phoneNumber = false;
};

// const selectCountryCode = (code) => {
//   if (code) {
//     // Update the country code
//     selectedCountryCode.value = code;
//     // Preserve existing phone number and only adjust if it starts with the selected country code
//     if (searchText.value.startsWith(selectedCountryCode.value)) {
//       searchText.value = searchText.value.slice(selectedCountryCode.value.length).trim();
//     }
//   }
// };

const validateEmail = () => {
  const emailValue = editedItem.value.email?.trim();
  const emailPattern = /^[a-zA-Z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,}$/;

  // 1️⃣ Empty check
  if (!emailValue) {
    errors.value.email = 'Please enter Email';
    return;
  }

  // 2️⃣ Syntax validation
  if (!emailPattern.test(emailValue)) {
    errors.value.email = 'Invalid email';
    return;
  }
  // 4️⃣ If valid
  errors.value.email = false;
  emit('clearFieldError', 'email');
};

// const validatePassword = () => {
//   const pattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
//   // show error message on empty password fields
//   //   if (!editedItem.value.password || editedItem.value.password.trim() === '') {
//   //   errors.value.password = 'Please Enter Password';
//   // }else
//    if (editedItem.value.password && !pattern.test(editedItem.value.password)) {
//     errors.value.password = 'Password must contain at least 8 characters, including one uppercase letter, one lowercase letter, one number, and one special character.';
//   }else {
//     errors.value.password = false;
//   }
// };
const validatePassword = () => {
  // No validation needed — clear any previous error if present
  errors.value.password = false;
};

const validatePort = () => {
  const pattern = /^[0-9]+$/;
  if (editedItem.value.port && !pattern.test(editedItem.value.port)) {
    errors.value.port = 'Port must contain only numbers';
  }else {
    errors.value.port = false;
  }
};

const handleKeyPress=(event)=> {
  const char = String.fromCharCode(event.charCode);
  if (!/\d/.test(char)) {
    event.preventDefault();
  }
}
// const originalScreens = ref({});
// Validate on component mount
onMounted(() => {

  if (route.value.path === SEND_PROCESS_PATH || route.value.path === RECEIVE_PROCESS_PATH) {
    fetchConnections();
  }
  if (route.value.path === RECEIVE_PROCESS_PATH) fetchPartnerOptions();

  // Bind existing data when editing
  if (editedItem.value.phoneNumber) {
    const parts = editedItem.value.phoneNumber.split(" ");

    if (parts.length === 2) {
      // "+91"
      selectedCountryCode.value = parts[0];

      // number only
      searchText.value = parts[1];

      selectedCountryCodeObj.value =
        countryCodes.find(c => c.code === parts[0]) || null;
    } else {
      // if phoneNumber has only digits
      selectedCountryCodeObj.value = null;
      searchText.value = editedItem.value.phoneNumber;
    }
  } else {
    selectedCountryCodeObj.value = null;
    searchText.value = "";
  }

  // Clear error when phone number changes, but don't validate until Update is clicked
  errors.value.phoneNumber = false;
  validatePassword();
});

watch(() => editedItem.value.roleType, (newRole) => {
  if (newRole) {
    editedItem.value.screens = getScreensByRole(newRole);
  }
});


const roles = {
    SuperAdmin: {
    screens: [
      { name: 'Dashboard', value: 'dashboard', screenAccesibility: ['Read','NA'],
       access: ['Read']
        },
      {
        name: 'Partner&Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
       access: ['Read','Write','Delete','Import','Export','CreateNew']
        },
          { name: 'Connections', value: 'source', screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
          access: ['Read','Write','Delete','Import','Export','CreateNew']
         },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew']
           },
          { name: 'Tranformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
        },
          { name: 'EndPoints', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
          },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','Export','ReProcess'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Export','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read','Write','Delete','CreateNew']
     },
      { name: 'Incidents', value: 'incidents', screenAccesibility: ['Read','Write','NA'],
      access: ['Read', 'Write']
     },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'],
      //  access: ['Read']
      //  },

    ],
  },
  Admin: {
    screens: [
      { name: 'Dashboard', value: 'dashboard', screenAccesibility: ['Read','NA'],
       access: ['Read']
        },
      {
        name: 'Partner&Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
       access: ['Read','Write','Delete','Import','Export','CreateNew']
        },
          { name: 'Connections', value: 'source', screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
          access: ['Read','Write','Delete','Import','Export','CreateNew']
         },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew']
           },
          { name: 'Tranformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
        },
          { name: 'EndPoints', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
          },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','Export','ReProcess'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Export','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read','Write','Delete','CreateNew']
     },
      { name: 'Incidents', value: 'incidents', screenAccesibility: ['Read','Write','NA'],
      access: ['Read', 'Write']
     },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'],
      //  access: ['Read']
      //  },

    ],
  },
  Developer: {
    screens: [
      { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['Read'] },
     
      {
        name: 'Partners & Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Connections', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Transformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'EndPoints', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','ReProcess','Export'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Download','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['NA'],
      access: ['NA']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      // { name: 'UserGuide', value: 'userguide', screenAccesibility: ['Read'],access: ['Read'] },
    ],
  },
  BA: {
    screens: [
    { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['NA'] },
     
      {
        name: 'Partners & Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Connections', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Transformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'End Points', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','ReProcess','Export'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Download','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read','Write'] },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'], access: ['Read','Write'] }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['NA'],
      access: ['NA']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'], access: ['Read'] },
    ],
  },
  SupportRole: {
    screens: [
    { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['Read'] },
      
      {
        name: 'Partners & Processes Hub',
        value: 'processes',
        subScreens: [
          { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Connections', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Transformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'End Points', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','ReProcess','Export','NA'], access: ['Read', 'Write','Import','ReProcess','Export'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Download','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] },
          { name: 'Customer Reports', value: 'customerReport', screenAccesibility: ['Read','Write','NA'], access: ['Read'] }
        ],
      },
     { name: 'Users', value: 'users', screenAccesibility: ['NA'],
      access: ['NA']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'], access: ['Read'] },
    ],
  },
};
const getScreensByRole = (roleType) => {
  if (!roleType || !roles[roleType]) return {};

  const output = {};

  roles[roleType].screens.forEach(screen => {
    // Flatten Documents.showDocuments (special case in your output)
    if (screen.value === "documents" && screen.subScreens?.length) {
      screen.subScreens.forEach(sub => {
        output[sub.value] = (sub.access || []).join(", ");
      });
      return;
    }

    // Special rename: Partners → Mappings (from your required output)
    if (screen.value === "partners") {
      output["mappings"] = (screen.access || []).join(", ");
      return;
    }

    // If has subScreens (Processes, Reports, etc)
    if (screen.subScreens?.length) {
      output[screen.value] = {};

      screen.subScreens.forEach(sub => {
        output[screen.value][sub.value] = (sub.access || []).join(", ");
      });

    } else {
      // simple screen
      output[screen.value] = (screen.access || []).join(", ");
    }
  });

  return output;
};


// const accessValues = computed(() => {
//   const values = {};

//   if (!editedItem.value || !editedItem.value.screens) return values;

//   const screens = editedItem.value.screens;

//   Object.keys(screens).forEach((screen) => {
//     const access = screens[screen];

//     // If screen has subScreens
//     if (typeof access === "object" && !Array.isArray(access)) {
//       Object.keys(access).forEach((subScreen) => {
//         const val = access[subScreen];
//         values[`${screen}.${subScreen}`] =
//           Array.isArray(val)
//             ? val
//             : typeof val === "string"
//             ? val.split(",")
//             : [];
//       });
//     }

//     // Normal screen
//     else {
//       values[screen] =
//         Array.isArray(access)
//           ? access
//           : typeof access === "string"
//           ? access.split(",")
//           : [];
//     }
//   });

//   return values;
// });


// const accessValues = computed(() => {
//   const values = {};
//   console.log(values,'accessvalues')
//   if (editedItem.value.screens) {
//     Object.keys(editedItem.value.screens).forEach((screen) => {
//       const access = editedItem.value.screens[screen];
//       if (typeof access === 'object') {
//         Object.keys(access).forEach((subScreen) => {
//           values[`${screen}.${subScreen}`] = access[subScreen].split(',');
//         });
//       } else {
//         values[screen] = access.split(',');
//       }
//     });
//   } else {
//     const role = roles[editedItem.value.roleType];
//     if (role && role.screens) {
//       role.screens.forEach((screen) => {
//         if (screen.subScreens) {
//           screen.subScreens.forEach((subScreen) => {
//             values[`${screen.value}.${subScreen.value}`] = subScreen.access;
//           });
//         } else {
//           values[screen.value] = screen.access;
//         }
//       });
//     }
//   }
//   return values;
// });
// const isCheckboxChanged = ref(false);
// const temporaryAccessValues = ref({})
// const handleCheckboxChange = (event, screen, subScreen, accessType) => {
//   isCheckboxChanged.value = true;
//   const key = subScreen ? `${screen}.${subScreen}` : screen;
//   const existingAccess = temporaryAccessValues.value[key];

//   // Create a deep copy of editedItem.value.screens 
//   editedItem.value.screens = JSON.parse(JSON.stringify(editedItem.value.screens)); //this line used for enabling the update button when you modify any subscreen accesses.

//   if (Array.isArray(existingAccess)) {
//     if (accessType === 'NA' && event.target.checked) {
//       temporaryAccessValues.value[key] = ['NA'];
//       editedItem.value.screens = { ...editedItem.value.screens };
//       if (subScreen) {
//         if (!editedItem.value.screens[screen]) {
//           editedItem.value.screens[screen] = {};
//         }
//         editedItem.value.screens[screen][subScreen] = 'NA';
//       } else {
//         editedItem.value.screens[screen] = 'NA';
//       }
//     } else if (accessType === 'NA' && !event.target.checked) {
//     // Handle deselecting 'NA'
//     temporaryAccessValues.value[key] = [];
//     editedItem.value.screens = { ...editedItem.value.screens };
//     if (subScreen) {
//       if (!editedItem.value.screens[screen]) {
//         editedItem.value.screens[screen] = {};
//       }
//       editedItem.value.screens[screen][subScreen] = '';
//     } else {
//       editedItem.value.screens[screen] = '';
//     }
//   } else if (accessType !== 'NA' && event.target.checked) {
//       if (existingAccess.includes('NA')) {
//         temporaryAccessValues.value[key] = existingAccess.filter(val => val !== 'NA');
//       }
//       if (!existingAccess.includes(accessType)) {
//         temporaryAccessValues.value[key].push(accessType);
//       }
//       editedItem.value.screens = { ...editedItem.value.screens };
//       if (subScreen) {
//         if (!editedItem.value.screens[screen]) {
//           editedItem.value.screens[screen] = {};
//         }
//         const currentAccess = editedItem.value.screens[screen][subScreen] || '';
//         if (currentAccess === 'NA') {
//           editedItem.value.screens[screen][subScreen] = accessType;
//         } else {
//           editedItem.value.screens[screen][subScreen] = [...new Set([...currentAccess.split(','), accessType])].join(',');
//         }
//       } else {
//         const currentAccess = editedItem.value.screens[screen] || '';
//         if (currentAccess === 'NA') {
//           editedItem.value.screens[screen] = accessType;
//         } else {
//           editedItem.value.screens[screen] = [...new Set([...currentAccess.split(','), accessType])].join(',');
//         }
//       }
//     } else if (accessType !== 'NA' && !event.target.checked) {
//       temporaryAccessValues.value[key] = existingAccess.filter(val => val !== accessType);
//       editedItem.value.screens = { ...editedItem.value.screens };
//       if (subScreen) {
//         if (!editedItem.value.screens[screen]) {
//           editedItem.value.screens[screen] = {};
//         }
//         const currentAccess = editedItem.value.screens[screen][subScreen] || '';
//         const newAccess = currentAccess.split(',').filter(val => val !== accessType).join(',');
//         editedItem.value.screens[screen][subScreen] = newAccess;
//       } else {
//         const currentAccess = editedItem.value.screens[screen] || '';
//         const newAccess = currentAccess.split(',').filter(val => val !== accessType).join(',');
//         editedItem.value.screens[screen] = newAccess;
//       }
//     }
//   } else {
//     if (accessType === 'NA' && event.target.checked) {
//       temporaryAccessValues.value[key] = ['NA'];
//       editedItem.value.screens = { ...editedItem.value.screens };
//       if (subScreen) {
//         if (!editedItem.value.screens[screen]) {
//           editedItem.value.screens[screen] = {};
//         }
//         editedItem.value.screens[screen][subScreen] = 'NA';
//       } else {
//         editedItem.value.screens[screen] = 'NA';
//       }
//     } else if (event.target.checked) {
//       temporaryAccessValues.value[key] = [accessType];
//       editedItem.value.screens = { ...editedItem.value.screens };
//       if (subScreen) {
//         if (!editedItem.value.screens[screen]) {
//           editedItem.value.screens[screen] = {};
//         }
//         const currentAccess = editedItem.value.screens[screen][subScreen] || '';
//         if (currentAccess === 'NA') {
//           editedItem.value.screens[screen][subScreen] = accessType;
//         } else {
//           editedItem.value.screens[screen][subScreen] = [...new Set([...currentAccess.split(','), accessType])].join(',');
//         }
//       } else {
//         const currentAccess = editedItem.value.screens[screen] || '';
//         if (currentAccess === 'NA') {
//           editedItem.value.screens[screen] = accessType;
//         } else {
//           editedItem.value.screens[screen] = [...new Set([...currentAccess.split(','), accessType])].join(',');
//         }
//       }
//     } else {
//   // Ensure existingAccess is an array before calling filter
//   const existingAccess = temporaryAccessValues.value[key] || [];

//   // Remove the specific accessType from temporaryAccessValues
//   temporaryAccessValues.value[key] = existingAccess.filter(val => val !== accessType);
  
//   // Update editedItem.screens to reflect the deselection
//   editedItem.value.screens = { ...editedItem.value.screens };

//   if (subScreen) {
//     if (!editedItem.value.screens[screen]) {
//       editedItem.value.screens[screen] = {};
//     }
//     const currentAccess = editedItem.value.screens[screen][subScreen] || '';
    
//     // Remove the deselected accessType and keep others
//     const newAccess = currentAccess.split(',').filter(val => val !== accessType).join(',');
//     editedItem.value.screens[screen][subScreen] = newAccess;
//   } else {
//     const currentAccess = editedItem.value.screens[screen] || '';
    
//     // Remove the deselected accessType and keep others
//     const newAccess = currentAccess.split(',').filter(val => val !== accessType).join(',');
//     editedItem.value.screens[screen] = newAccess;
//   }
// }}

//   if (isCheckboxChanged.value) {
//     const originalAccessValues = originalItem.value.screens;
//     const editedAccessValues = editedItem.value.screens;
//     if (JSON.stringify(originalAccessValues) !== JSON.stringify(editedAccessValues)) {
//       isFormDirty.value = true;
//     } else {
//       isFormDirty.value = false;
//     }
//   }
// };
// const handleCheckboxChange = (event, screen, subScreen, accessType) => {
//   isCheckboxChanged.value = true;
//   const values = accessValues.value;
//   if (isCheckboxChanged.value) {
//     const originalAccessValues = editedItem.value.screens;
//     const modifiedAccessValues = accessValues.value;
//     if (JSON.stringify(originalAccessValues) !== JSON.stringify(modifiedAccessValues)) {
//       isFormDirty = true;
//     } else {
//       isFormDirty = false;
//     }
//   }
//   const key = subScreen ? `${screen}.${subScreen}` : screen;
//   if (event.target.checked) {
//     if (!values[key].includes(accessType)) {
//       values[key].push(accessType);
//     }
//   } else {
//     values[key] = values[key].filter((type) => type !== accessType);
//   }
//   // Update editedItem.value.screens
//   if (editedItem.value.screens) {
//     if (subScreen) {
//       if (!editedItem.value.screens[screen]) {
//         editedItem.value.screens[screen] = {};
//       }
//       editedItem.value.screens[screen][subScreen] = values[key].join(',');
//     } else {
//       editedItem.value.screens[screen] = values[key].join(',');
//     }
//   }
// };
 if (editedItem.value.protocolType === 'AS2') {
  const level = editedItem.value.AS2_level || editedItem.value.AS2_level;

  if (!level) {
    editedItem.value.AS2_level = 'partner'; // default
  } else {
    const formatted = level.toLowerCase().trim();
    editedItem.value.AS2_level = (formatted === 'organization' || formatted === 'organisation') ? 'organisation' : 'partner';
  }
}

const displayFileName = (field) => {
  const file = editedItem.value[field];
  if (!file) return '';
  return typeof file === 'string' ? file : file.name;
};
const handleCertFileUpload = (event, certType) => {
  const fileInput = event.target;
  const file = fileInput.files[0];

  if (file) {
    const fileName = file.name;

    // Set file and display name based on certificate type
    switch (certType) {
      case 'partnerCertPath':
        editedItem.value.partnerCertPath = file;
        displayFileName.partner = fileName;
        errors.value.partnerCertPath = false;
        break;
      case 'Private_Cert':
        editedItem.value.Private_Cert = file;
        displayFileName.private = fileName;
        errors.value.Private_Cert = false;
        break;
      case 'Public_Cert':
        editedItem.value.Public_Cert = file;
        displayFileName.public = fileName;
        errors.value.Public_Cert = false;
        break;
    }
  } else {
    // Reset on empty input
    switch (certType) {
      case 'partner':
        editedItem.value.partnerCertPath = '';
        displayFileName.partner = '';
        errors.value.partnerCertPath = true;
        break;
      case 'private':
        editedItem.value.Private_Cert = '';
        displayFileName.private = '';
        errors.value.Private_Cert = true;
        break;
      case 'public':
        editedItem.value.Public_Cert = '';
        displayFileName.public = '';
        errors.value.Public_Cert = true;
        break;
    }
  }
};
// const partnerList = ref([])               // Full list from API
// const filteredPartners = ref([])          // Filtered list
// const showDropdown = ref(false)
// const fetchPartners = async () => {
//   try {
//    const userInfoString = JSON.parse(sessionStorage.getItem('user_info') || '{}');
//     const orgId = String(userInfoString.organizationId || '')
//     const response = await axios.get(`${process.env.VUE_APP_PARTNER_SEARCH_URI}`)
//     partnerList.value = response.data
//       .filter(item => String(item.organizationId) === orgId)  // filter by orgId
//       .map(item => item.PartnerName); 
//   } catch (error) {
//     console.error('Failed to load partners:', error)
//   }
// }
// onMounted(() => {
//   fetchPartners()
// })
// Filter list based on input
// const onPartnerInput = (e) => {
//   const value = e.target.value
//   editedItem.value.PartnerName = value
//   errors.value.PartnerName = false

//   if (value.trim()) {
//     showDropdown.value = true
//     filteredPartners.value = partnerList.value.filter(p =>
//       p.toLowerCase().includes(value.toLowerCase())
//     )
//      validatePartnerName()
//   } else {
//     showDropdown.value = false
//     filteredPartners.value = []
//   }
// }
// const selectPartner = (partner) => {
//   editedItem.value.PartnerName = partner
//   showDropdown.value = false
//   errors.value.PartnerName = false;
// }
// const validatePartnerName = () => {
//   const name = editedItem.value.PartnerName;
//   if (!partnerList.value.includes(name)) {
//     errors.value.PartnerName = true;
//     return false;
//   }
//   errors.value.PartnerName = false;
//   return true;
// };
const fileList = ref([]);
// load file names from API
const loadFileNames = async () => {
  try {
    const response = await axios.get(`${process.env.VUE_APP_RETRIEVE_DYNAMIC_MAPPING_FILES}`)
    
    // debug: check structure
    console.log('API response:', response)

    // check if response is nested (e.g., response.data)
    const dataArray = Array.isArray(response) ? response : response.data

    if (Array.isArray(dataArray)) {
      fileList.value = dataArray
    } else {
      console.error('API did not return an array:', dataArray)
    }
  } catch (error) {
    console.error('Failed to load file names', error)
  }
}

onMounted(() => {
  if(route.value.path === ROUTE_PROCESS_PATH){
    loadFileNames();
  }
});
const transformedScreensData = ref({});
const updateScreens = (screensData) => {
  transformedScreensData.value = screensData; // save it
  console.log('Screens Data received from child:', transformedScreensData.value);
};

// const originalItem = ref({ ...props.selectedItem });
const originalItem = ref(JSON.parse(JSON.stringify(editedItem.value)));

const originalScreensData = ref({ ...transformedScreensData.value });
console.log('originalitem',originalItem.value)
let isFormDirty = computed(() => {
  const formChanged = JSON.stringify(originalItem.value, (key, value) => typeof value === 'string' ? value.trim() : value) !==
    JSON.stringify(editedItem.value, (key, value) => typeof value === 'string' ? value.trim() : value);
  // Check popup/screens data changes
  const screensChanged = JSON.stringify(originalScreensData.value) !== JSON.stringify(transformedScreensData.value);
    // Return true if either form or screens data changed
  return formChanged || screensChanged;
});
const connectionList = ref([]);
const connectionChoices = ref([]);
const partnerOptions = ref([]);
const fetchConnections = async () => {
  try {
    const userInfoString = JSON.parse(localStorage.getItem('user_info') || '{}')
    const orgId = String(userInfoString.organizationId || '')
     const headers = { 'Content-Type': 'text/plain' };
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
         organizationId:"",
        organizationName:""
      }
      if (userInfoString.roleType !== "SuperAdmin") {
    reqObj.organizationId = userInfoString.organizationId;
    reqObj.organizationName = userInfoString.organizationName;
  }
        const res = await axios.post(`${process.env.VUE_APP_RECEIVE_RULE_SEARCH_URL}`, JSON.stringify(reqObj), { headers })
        console.log('onload receive res', res)
    const rows = Array.isArray(res.data) ? res.data : []
    const scoped = userInfoString.roleType === 'SuperAdmin' ? rows : rows.filter(item => String(item.organizationId) === orgId)
    connectionList.value = scoped.map(item => item.connection_Name).filter(Boolean)
    connectionChoices.value = scoped.filter(item => item.connection_Name).map(item => ({
      name: item.connection_Name,
      label: connectionOptionLabel(item)
    }))  
  } catch (error) {
    console.error('Failed to load connections:', error)
    toast.error('Failed to load connections. Please try again later.')
    return []
  }
}
function partnerOptionKey(partner) {
  return `${partner?.PartnerName || ''}::${partner?.partner_GSId || ''}`
}
function connectionOptionLabel(item) {
  const partnerName = item?.PartnerName && item.PartnerName !== item.connection_Name ? item.PartnerName : ''
  return partnerName ? `${item.connection_Name} — ${partnerName}` : item.connection_Name
}
function prefillConnectionPartner() {
  const item = editedItem.value
  const match = partnerOptions.value.find((partner) => {
    if (item.partner_GSId && partner.partner_GSId && String(item.partner_GSId) === String(partner.partner_GSId)) return true
    if (item.linkedPartnerName && partner.PartnerName === item.linkedPartnerName) return true
    return item.PartnerName && item.PartnerName !== item.connection_Name && partner.PartnerName === item.PartnerName
  })
  if (match) editedItem.value.linkedPartnerKey = partnerOptionKey(match)
}
async function fetchPartnerOptions() {
  try {
    const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}')
    const headers = { 'Content-Type': 'text/plain' }
    const reqObj = {
      PartnerName: '',
      partner_GSId: '',
      address: '',
      phoneNumber: '',
      email: '',
      createdBy: '',
      modifiedBy: '',
      organizationId: '',
      organizationName: ''
    }
    if (userInfo.roleType !== 'SuperAdmin') {
      reqObj.organizationId = userInfo.organizationId
      reqObj.organizationName = userInfo.organizationName
    }
    const response = await axios.post(`${process.env.VUE_APP_PARTNER_SEARCH_URI}`, JSON.stringify(reqObj), { headers })
    const rows = Array.isArray(response.data) ? response.data : []
    partnerOptions.value = rows.filter((item) => item && item.PartnerName).map((item) => ({
      PartnerName: item.PartnerName,
      partner_GSId: item.partner_GSId || ''
    }))
    prefillConnectionPartner()
  } catch (error) {
    partnerOptions.value = []
  }
}
// const sendChannelNamesList = ref([
//   { name: 'ARCHENTS_GENERIC_OUTBOUND_CHANNEL', value:'ARCHENTS_GENERIC_OUTBOUND_CHANNEL'}
// ]);
const handlePincodeInput = (event) => {
  const selectedCountryName = editedItem.value.address.Country;
  const matchedCountry = countriesList.value.find(
    (c) => c.name === selectedCountryName
  );
  const countryCode = matchedCountry?.code || "";
  // const countryCode = editedItem.value.address.Country?.code || "";
  let value = event.target.value.toUpperCase();

  // No country selected → simply allow input
  if (!countryCode) {
    event.target.value = value;
    editedItem.value.pincode = value;
    return;
  }

  // 1️⃣ COUNTRY-SPECIFIC INPUT RESTRICTION
  // Countries with ONLY numbers
  const numericOnlyCountries = ["IN", "AE", "SA", "DE", "FR", "ES", "IT", "CN"];

  if (numericOnlyCountries.includes(countryCode)) {
    // allow only digits
    value = value.replace(/\D/g, "");
  } else {
    // allow letters, digits, space, hyphens (common for US, UK, CA)
    value = value.replace(/[^A-Z0-9 -]/g, "");
  }

  event.target.value = value;
  editedItem.value.pincode = value;

  // 2️⃣ VALIDATION USING LIBRARY
  if (!value) {
    errors.value.pincode = "";
    return;
  }

  const isValid = postcodeValidator(value, countryCode);

  if (isValid) {
    errors.value.pincode = "";
  } else {
    errors.value.pincode = "Invalid postal code for selected country";
  }
};
const selectedEightyBitrequired = (value) => {
  if (editedItem.value.EightyBitRequired === value) {
    editedItem.value.EightyBitRequired = ''; // or "" depending on your data model
  } else {
    editedItem.value.EightyBitRequired = value;
  }
  errors.value.EightyBitRequired = false;
};
const selectedBatchOutputFlag = (value) => {
  if (editedItem.value.batchOutputFlag === value) {
    editedItem.value.batchOutputFlag = ''; // or "" depending on your data model
  } else {
    editedItem.value.batchOutputFlag = value;
  }
  errors.value.batchOutputFlag = false;
};
const handleNoSpaces = (field, event) => {
  const value = event.target.value;

  // If starts or ends with space
  if (/^\s|\s$/.test(value)) {
    errors.value[field] = "No space allowed at beginning or end";
  } else {
    errors.value[field] = false;
  }

  // Update model (auto-trim)
  editedItem.value[field] = value; // optional — trims only start while typing
};
const validateAddress = () => {
    // eslint-disable-next-line no-debugger
debugger;
  const value = editedItem.value.address.Street;

  const invalid = /^['"]|['"]$/;  // starts with ' or " OR ends with ' or "

  errors.value.address = invalid.test(value);
};
const lastPhoneValue = ref(null);
const lastSearchText = ref(null);
const preventPrefixDelete = (e) => {
  const countryCode = selectedCountryCode.value; // "+91"
  if (!countryCode) return;

  const prefix = countryCode + " ";
  const input = e.target;

  const { selectionStart, selectionEnd } = input;
  const hasSelection = selectionEnd > selectionStart;
  const key = e.key.toLowerCase();

  // 🔙 0️⃣ Custom undo: Ctrl+Z / Cmd+Z
  if ((e.ctrlKey || e.metaKey) && key === "z") {
    if (lastPhoneValue.value !== null) {
      e.preventDefault();

      editedItem.value.phoneNumber = lastPhoneValue.value;
      input.value = lastPhoneValue.value;

      // restore digits part
      const digitsPart = lastPhoneValue.value.slice(prefix.length) || "";
      searchText.value = digitsPart;

      // Clear error on undo, but don't validate until Update is clicked
      errors.value.phoneNumber = false;
    }
    return;
  }
  

  // Only handle Backspace/Delete for the rest
  if (key !== "backspace" && key !== "delete") return;

  // 1️⃣ If user selected some text
  if (hasSelection) {
    // Selection only inside prefix → block delete completely
    if (selectionStart < prefix.length && selectionEnd <= prefix.length) {
      e.preventDefault();
      return;
    }

    // Selection includes any part after the prefix (even whole value)
    // → clear ONLY the number and keep prefix
    if (selectionEnd > prefix.length) {
      e.preventDefault();

      // store previous state for undo
      lastPhoneValue.value = editedItem.value.phoneNumber;
      lastSearchText.value = searchText.value;

      input.value = prefix;
      editedItem.value.phoneNumber = prefix;
      searchText.value = "";

      // place caret at end of prefix
      input.setSelectionRange(prefix.length, prefix.length);
      
      // Clear error when deleting, but don't validate until Update is clicked
      errors.value.phoneNumber = false;
      return;
    }
  }

  // 2️⃣ No selection → just caret

  // If caret is inside or at the end of prefix → block delete
  if (selectionStart <= prefix.length) {
    e.preventDefault();
    return;
  }

  // Caret is after prefix → allow normal delete of digits
};


</script>
<style scoped>
  @import "@/assets/styles/global-styles.css";
  .offcanvas.show {
  transform: translateX(0);
}
 /* .input-container.no-margin {
  margin-bottom: 0;
} */

  .input-container {
  position: relative;
  margin-bottom: 14px;
  padding-top: 4px;
  /* thin divider that looks like the screenshot */
  border-bottom: 1px solid #e9ecef;
}

.input-container {
  margin-bottom: 14px;
}

.input-container + .error-message {
  position: relative;
  top: -14px;
  margin-bottom: 0;
  margin-top: 0;
  padding-top: 2px;
  margin-left: 1px;
  z-index: 1;
}

.protocol-container + .error-message,
.section-title + .error-message {
  position: relative;
  top: -14px;
  margin-bottom: 0;
  margin-top: 0;
  padding-top: 2px;
  margin-left: 1px;
  z-index: 1;
}
/* .input-container:focus-within  {
 border-bottom: 1px solid #3A506B !important;
} */
.offcanvas {
  width: 500px; /* adjust width of popup */
  background: #fff;
  position: fixed;
  top: 50px;
  right: 0;
  /* height: 87%; */
  height: calc(100vh - 89px);
  z-index: 1050;
  transition: transform 0.3s ease-in-out;
  /* box-shadow: -2px 0 8px rgba(0,0,0,0.15); */
}

/* inputs & selects look like thin rows (no full box) */
.input-container input,
.input-container select {
 width: 100%;
    border: none;
    background: transparent;
    outline: none;
    font-size: 12px !important;
    padding: 10px 10px 8px 10px;
    height: auto;
    box-sizing: border-box;
    color: #3a506b;
    font-weight: 500;
}
.input-container select {
  box-sizing: border-box !important;
}
/* label initially sits inside the row (vertically centered) */
.input-container label {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: #828688;
  font-weight: normal;
  background: white;        /* masks the underline when floated */
  /* padding: 0 6px; */
  transition: all .18s ease;
  pointer-events: none;
}

/* Float the label above the border when focus OR the field has a value */
.input-container input:focus ~ label,
.input-container input:not(:placeholder-shown) ~ label,
.input-container select:focus ~ label,
.input-container select:not([value=""]) ~ label {
  top: -8px;                /* sits above the bottom divider */
  transform: none;
  font-size: 12px;
  color: #828688;
}

/* slight stronger divider on focus */
.input-container input:focus,
.input-container select:focus {
  border-bottom-color: #cfcfcf;
}
.protocol-chips {
       display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 10px;
    -webkit-padding-start: 5px;
    padding-inline-start: 5px;
}
.chip {
    display: inline-block;
    width: max-content;
    padding: 2px 10px;
    border-radius: 20px;
    /* background-color: #FFFFFF; */
     /* background-color: #E4F3FF; */
     color: #000000;
    cursor: pointer;
    font-size: 12px;
    /* border: 1px solid #ccc; */
    user-select: none;
    transition: background-color 0.3s;
    background: #FBFBFB;
    border-radius: 50px;
    align-items: center;
    display: flex;
    justify-content: center;
}

.chip.active {
    background-color: #E4F3FF;
    color: #3A506B;
}
.overlay {
  position: fixed;
  top: 50px;
  left: 0;
  width: 100%;
  height: 87%;
  background: rgba(255, 255, 255, 0.3); /* transparent white overlay */
  backdrop-filter: blur(1px); 
  z-index: 1050;
   overflow-y: auto;           /* enable vertical scroll */
  -webkit-overflow-scrolling: touch;
}
.offcanvas-header{
  align-items: center;
  justify-content: flex-start !important;
}
.offcanvas-body{
    margin: 0px 0px 0px 15px;
    border-left: 1px solid #CBD5E1;
    height: calc(100vh - 204px);
    overflow-x: hidden;
  }
  .offcanvas-header{
    border-bottom: 1px solid #CBD5E1;
  }
  
  .backIcon{
    height: 30px;
    width: 30px;
  }
  .offcanvas-title{
    font-size: 16px;
    color: #263238;
    font-weight: 500;
  }
 .clear-btn-w{
    width:107px;
  }
    .form-label{
      font-size: 13px;
    }
    .form-check-label{
      font-size: 12px;
    }
    /* .asLevel{
      padding-inline-start: 15px;
    } */
  .adv-search-btn,.adv-search-btn:hover,.clear-btn,.clear-btn:hover{
  height: 36px;
  background: var(--white-color) !important;
  border: 1px solid #455A64;
  border-radius: 5px;
  color:#455A64;
  font-size: 12px;
  text-transform: uppercase;
  }
  .popup-footer{
    border-top: 1px solid #CBD5E1;
    margin-left: 1px;
  }
    
  .search-btn,.search-btn:hover{
    width: 90px; 
    height: 36px;
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #3A506B !important;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .disabled-search{
    background-color: var(--disabled-bg-color) !important;
    color:var(--disabled-text-color);
    border:none;
  }
  .btn[disabled]{
    cursor: not-allowed !important;
    pointer-events: all !important;
  }
  .password-eye {
    position: absolute;
    top: 50%;
    right: 7%;
    transform: translateY(-50%);
    cursor: pointer;
    color: var(--gray-secondary);
  }
  .input-wrapper {
    position: relative;
  }
  .phone-number-container {
    display: flex;
    align-items: center;
  }
.country-code-dropdown {
  width: 50% !important;
  margin-right: 2px;
  padding: 10px 0px  10px 4px!important;
}
.phone-number-input {
  width: 75% !important;
}
.form-select{
  background-position: right -0.03rem center !important;
}
.btn[disabled]{
  cursor: not-allowed !important;
  pointer-events: all !important;
}
.modal-add-width {
    width: 900px; /* adjust the width as needed */
  }
.custom-file-upload {
  display: inline-block;
  padding: 6px 12px;
  cursor: pointer;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.custom-file-upload input[type="file"] {
  display: none;
}

.custom-file-upload span {
  margin-left: 10px;
}
.dropdown-menu {
  max-height: 80px;
  width: 275px;
  overflow-y: auto;
  background-color: white;
  border: 1px solid #ccc;
  z-index: 999;
  position: absolute;
}

.dropdown-item:hover {
  background-color: #f0f0f0;
  cursor: pointer;
}
 .section-title{
    color: #263238;
    font-size: 14px;
    font-weight: 500;
    background: #F8F8F8;
    padding: 10px 15px 10px 15px;
    margin-bottom: 6px;
  }
  .chip.disabled {
  cursor: not-allowed;
  opacity: 0.6;
  pointer-events: none; /* disables click */
}
.custom-upload label{
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: inline-block;
    font-size: 12px;
    width: -webkit-fill-available;
}
.custom-upload {
  position: relative;
  border-bottom: 1px solid #ddd;
  /* padding: 8px 0; */
  cursor: pointer;
}

.custom-upload span {
  font-size: 0.95rem;
  color: #666;
}

.custom-upload span:not(:empty) {
  color: #333; /* darker when file is selected */
}

.top-label {
  /* position: absolute; */
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: #828688;
  font-weight: normal;
  background: white;        /* masks the underline when floated */
  padding: 0 10px;
  transition: all .18s ease;
  pointer-events: none;
}
.upload-label{
   width: 100%;
    border: none;
    background: transparent;
    outline: none;
    font-size: 12px !important;
    /* padding: 10px 10px 8px 10px; */
    padding: 0px 10px;
    height: auto;
    box-sizing: border-box;
    color: #3a506b;
    font-weight: 500;
}
.edit-icon {
  top: 8px;
  right: 8px;
  font-size: 18px;
  color: #333;
  cursor: pointer;
}
.country-select-wrapper {
  font-size: 12px;
  cursor: pointer;
  padding-top: 6px;
}

.selected-flag {
  display: flex;
  align-items: center;
  gap: 6px;
  /* border-bottom: 1px solid #ccc; */
  padding: 1px 4px;
}
.flag-icon {
  width: 20px;
  height: 14px;
  object-fit: cover;
  border: 1px solid #ddd;
}
.down-arrow-icon{
  width: 15px;
  margin-left: auto;
}

.dropdown-list {
  position: absolute;
  top: 40px;
  left: 0;
  width: 100%;
  background: #fff;
  border: 1px solid #ddd;
  z-index: 99;
  max-height: 180px;
  overflow-y: auto;
}

.dropdown-item {
  padding: 10px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  gap: 10px;
}

.left-section {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;          /* ensures name uses available space */
}

.flag-icon {
  width: 20px;
  height: 16px;
}

.country-name {
  font-size: 12px;
  color: #222;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;   /* long names get "..." */
}

.country-code {
  font-size: 12px;
  text-align: right;
  color: #555;
}
.dropdown-item:hover {
  background: #f1f1f1;
}
.float-top-label label {
  top: 0 !important;
  font-size: 12px !important;
}
/* For this phone field only */
.input-container.phone-field label {
  top: -7px !important;        /* keep label floated */
  font-size: 12px !important;
}

/* Push typed text down so it stays near the underline */
.input-container.phone-field input {
  padding-top: 18px !important; /* adjust this until text and XXXXXX match */
  padding-bottom: 0px;
  line-height: 1.3;
}
.input-container.phone-field label {
  transform: none !important;
}
.phone-field {
  position: relative;
}



.fake-phone-placeholder {
  position: absolute;
  /* Align with input text - account for padding-top: 18px */
  top: calc(50% + 9px); /* 18px padding-top / 2 = 9px offset */
  transform: translateY(-50%);
  pointer-events: none;
  opacity: 0.5;
  font-size: 12px !important; /* Match input font size exactly */
  font-family: inherit; /* Match input font family */
  line-height: 1.3; /* Match input line-height */
  /* Position it at the cursor point (after country code prefix) */
  /* Left position is calculated dynamically based on country code width */
  color: #828688;
  white-space: nowrap;
  font-weight: 500; /* Match input font weight if applicable */
}
:deep(input[type="password"]::-ms-reveal),
:deep(input[type="password"]::-ms-clear),
:deep(input[type="text"]::-ms-clear) {
  display: none;
}
.supported-formatstxt{
  color: #b5bbbf;
  font-size: 12px;
  font-weight: 400;
  padding-inline-start: 10px;
}
</style>
<!-- make screens in errors.value as '' & call restform fun in onmounted -->