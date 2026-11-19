<template lang="">
  <div>
    
    <div class="offcanvas offcanvas-end" :class="{'show':showAddProcess }"
    :style="{ visibility: showAddProcess ? 'visible' : 'hidden' }">
      <!-- <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable" :class="{'modal-add-width': $route.path === REGISTER_USER_PATH}">
        <div class="modal-content"> -->
          <div class="offcanvas-header justify-content-start p-2">
             <!-- <img src="@/assets/newIcons/backicon.png" class="backIcon" @click="back"/> -->
            <h5 class="offcanvas-title" style="font-size:16px;color:#263238">{{getTitleName}}</h5>
          </div>
          <div class="offcanvas-body p-0 pt-2 pe-2">
            <form>
            <!-- Create Connection Form Fields -->
             <div v-if="$route.path=== RECEIVE_PROCESS_PATH">
          <div class="input-container" :class="{ 'no-margin': errors.linkedPartnerKey }">
            <select v-model="newDataRow.linkedPartnerKey" @change="applyConnectionPartner">
              <option value="">Select partner</option>
              <option v-for="partner in partnerOptions" :key="partnerOptionKey(partner)" :value="partnerOptionKey(partner)">
                {{ partner.PartnerName }}<template v-if="partner.partner_GSId"> — {{ partner.partner_GSId }}</template>
              </option>
            </select>
            <label>Partner</label>
          </div>
          <div v-if="errors.linkedPartnerKey" class="error-message">Select the partner this connection belongs to</div>
          <div class="input-container" :class="{ 'no-margin': errors.PartnerName }">

            <input type="text" placeholder=" " v-model="newDataRow.PartnerName" @input="errors.PartnerName=false;localFieldErrors.PartnerName = ''">
            <label>Connection Name</label>
            <!-- Dropdown list -->
            <!-- <ul v-if="showDropdown && filteredPartners.length" class="dropdown-menu show">
              <li class="dropdown-item" v-for="(partner, index) in filteredPartners" :key="index"
                @click="selectPartner(partner)">
                {{ partner }}
              </li>
            </ul> -->
          </div>
             <div v-if="localFieldErrors.PartnerName" class="error-message">
    {{ localFieldErrors.PartnerName }}
  </div>
          <div v-if="errors.PartnerName" class="error-message">Please enter connection name</div>
  <!-- <div class="">
                    <div class="section-title">FILE PATTERN:</div>
                </div> -->
  <div class="input-container">

    <input type="text" placeholder=" " v-model="newDataRow.filePattern" @input="errors.filePattern = false">
    <label>File Pattern</label>
  </div>
    <div v-if="errors.filePattern" class="error-message">Please enter file pattern</div>
  <div class="section-title">Protocol</div>
  <div class="input-container protocol-container">
    <div class="protocol-chips">

      <div class="chip" v-for="item in protocolItems" :key="item.value" @change="errors.protocolType = false"
        :class="{ 'chip-active': newDataRow.protocolType === item.value }" @click="selectProtocol(item.value)">
        {{ item.name }}
      </div>
    </div>
  </div>
  <div v-if="errors.protocolType" class="error-message">Please select protocol type</div>
<div class="col-md-12 my-2" v-if="newDataRow.protocolType">
  <!-- <fieldset> -->
  <div class="section-title">Protocol Settings:</div>
  <!-- <legend>Protocol Settings</legend> -->
  <div class="" v-if="newDataRow.protocolType !=='AS2'">
    <div class="input-container" v-if="newDataRow.protocolType !== 'FILE' && newDataRow.protocolType !== 'AS2' 
                          && newDataRow.protocolType !== 'HTTP'">

      <input type="text" placeholder=" " v-model="newDataRow.url"  @input="handleNoSpaces('url', $event)">
      <label> URL</label>
    </div>
      <div v-if="errors.url" class="error-message">
  {{ errors.url === true ? "Please enter URL" : errors.url }}
</div>

    <div class="input-container" v-if="newDataRow.protocolType === 'HTTP'">

      <input type="text" class="" placeholder=" " v-model="newDataRow.httpHost"  @input="handleNoSpaces('httpHost', $event)">
      <label class="">Host</label>
    </div>
      <div v-if="errors.httpHost" class="error-message">
  {{ errors.httpHost === true ? "Please enter host" : errors.httpHost }}
</div>

    <div class="input-container" v-if="newDataRow.protocolType !== 'FILE' && newDataRow.protocolType !== 'AS2'">

      <input type="text" placeholder=" " v-model="newDataRow.port"  @input="handleNoSpaces('port', $event); validatePort()">
      <label class=""> Port</label>
    </div>
      <div v-if="errors.port" class="error-message">
        {{ errors.port === true ? 'Please enter port number' : errors.port }}
      </div>
    <div class="input-container" v-if="newDataRow.protocolType === 'HTTP'">

      <input type="text" class="" placeholder=" " v-model="newDataRow.basePath"  @input="handleNoSpaces('basePath', $event)">
      <label class=""> Base Path</label>
    </div>
    <div v-if="errors.basePath" class="error-message">
  {{ errors.basePath === true ? "Please enter base path" : errors.basePath }}
</div>

    <div class="input-container"
      v-if="newDataRow.protocolType !== 'FILE' || newDataRow.protocolType === 'HTTP' && newDataRow.protocolType !== 'AS2'">

      <input type="text" class="" placeholder=" " v-model="newDataRow.userName"  @input="handleNoSpaces('userName', $event)">
      <label>User Name</label>
    </div>
      <div v-if="errors.userName" class="error-message">{{ errors.userName === true ? "Please enter user name": errors.userName }}</div>
    <div class="input-container"
      v-if="newDataRow.protocolType !== 'FILE' || newDataRow.protocolType === 'HTTP' && newDataRow.protocolType !== 'AS2'">

      <input :type="showPassword ? 'text' : 'password'" placeholder=" " v-model="newDataRow.password"
        @input="errors.password = false;">
        <label >Password</label>
        <FontAwesomeIcon v-if="newDataRow.password.length > 0"
          :icon="showPassword ? ['fas', 'eye-slash'] : ['fas', 'eye'] "
          class="password-eye" :class="{ 'fas fa-eye-slash': showPassword, 'fas fa-eye': !showPassword }"
          @click="showPassword = !showPassword;"
        />
        </div>
        <div v-if="errors.password" class="error-message">
          {{ errors.password === true ? 'Please enter password' : errors.password }}
        </div>
    <div class="input-container" v-if="newDataRow.protocolType === 'HTTP'">
      <input type="text" class="" placeholder=" " value="https://dexa.archents.com/api/commonChannel/httpReceive" readonly>
      <label class="">DEXA HTTP URL</label>
    </div>

  </div>
  <div class="" v-if="newDataRow.protocolType !== 'HTTP' && newDataRow.protocolType !== 'AS2'">
    <div class="input-container">

      <input type="text" placeholder="" v-model="newDataRow.inboundDirectory"  @input="handleNoSpaces('inboundDirectory', $event)">
      <label class="">Inbound Directory</label>
    </div>
      <div v-if="errors.inboundDirectory" class="error-message">{{ errors.inboundDirectory === true ? "Please enter inbound directory": errors.inboundDirectory }}</div>
    <div class="input-container">

      <input type="text" placeholder=" " v-model="newDataRow.outboundDirectory"
        @input="handleNoSpaces('outboundDirectory', $event)">
      <label>Outbound Directory</label>
    </div>
      <div v-if="errors.outboundDirectory" class="error-message">
  {{ errors.outboundDirectory === true ? "Please enter outbound directory": errors.outboundDirectory }}</div>
  </div>
  <div class="asLevel" v-if="newDataRow.protocolType === 'AS2'">
    <label class="form-label d-block ps-3">AS2 Level</label>
    <div class="d-flex">
      <div class="mb-3 col-md-6 d-flex align-items-center ps-2">
        <input
          class="form-check-input me-2 mt-0"
          type="radio"
          id="partnerLevel"
          value="partner"
          v-model="newDataRow.as2Level"
          @change="handleAs2LevelChange('partner')"
        />
        <label class="form-check-label" for="partnerLevel">Partner Level</label>
      </div>
      <div class="mb-3 col-md-6 d-flex align-items-center"  v-if="isSuperAdmin">
        <input
          class="form-check-input me-2 mt-0"
          type="radio"
          id="orgLevel"
          value="organization"
          v-model="newDataRow.as2Level"
          @change="handleAs2LevelChange('organization')"
        />
        <label class="form-check-label" for="orgLevel">Organization Level</label>
      </div>
    </div>
    <div v-if="errors.as2Level" class="error-message">
      Please select AS2 level
    </div>
    <!-- Partner Specific Fields -->
    <div v-if="newDataRow.as2Level === 'partner'" class="p-0">
      <div  class="input-container">
        <input type="text" placeholder=" " v-model="newDataRow.as2Url"  @input="handleNoSpaces('as2Url', $event)" />
        <label >AS2 Server URL</label>
      </div>
      <div v-if="errors.as2Url" class="error-message">
        {{ errors.as2Url === true ? "Please enter AS2 URL" : errors.as2Url }}
      </div>

      <div  class="input-container">
      <input type="text" placeholder=" " v-model="newDataRow.as2Identifier"
          @input="handleNoSpaces('as2Identifier', $event)">
        <label >AS2 Identifier</label>
      </div>
      <div v-if="errors.as2Identifier" class="error-message">
        {{ errors.as2Identifier === true ? "Please enter AS2 identifier" : errors.as2Identifier }}
      </div>

      <!-- <div  class="input-container">
        <input type="file" placeholder=" " @change="handleCertFileUpload($event, 'partnerCertPath')">
        <label >Partner Cert Path</label>
      </div> -->
        <label class="top-label">Partner Certificate</label>
        <div class="custom-upload">
          <label for="partnerCert" class="upload-label">{{ displayFileName('partnerCertPath') || 'Upload Partner Certificate'}}</label>
          <input id="partnerCert" type="file" @change="handleCertFileUpload($event, 'partnerCertPath')" hidden/>
        </div>
        <div class="supported-formatstxt">Supported formats: .cer, .pem</div>
        <div v-if="errors.partnerCertPath" class="error-message">Please upload partner certificate</div>
      <div class="section-title">Encryption Algorithms</div>
      <div class="input-container protocol-container">
  <div class="protocol-chips">
    <div
      class="chip"
      v-for="item in encryptionAlgorithmItems"
      :key="item.value"
      @click="newDataRow.encryptionAlgorithm = item.value; errors.encryptionAlgorithm = false"
      :class="{ 'chip-active': newDataRow.encryptionAlgorithm === item.value }">
      {{ item.name }}
    </div>
  </div>
</div>
  <div v-if="errors.encryptionAlgorithm" class="error-message">
    Please select encryption algorithm
  </div>
<div class="section-title">Sign Algorithms</div>
  <div class="input-container protocol-container">
  <div class="protocol-chips">
    <div class="chip"
      v-for="item in signAlgorithmItems"
      :key="item.value"
      @click="newDataRow.signAlgorithm = item.value; errors.signAlgorithm = false"
      :class="{ 'chip-active': newDataRow.signAlgorithm === item.value }">
      {{ item.name }}
    </div>
  </div>
</div>
  <div v-if="errors.signAlgorithm" class="error-message">
    Please select sign algorithm
  </div>
<div class="section-title">MDN Required</div>
      <div class="input-container protocol-container">
  <div class="protocol-chips">
    <div
      class="chip"
      v-for="item in partnerMDNItems"
      :key="item.value"
      @click="newDataRow.mdnRequired = item.value; errors.mdnRequired = false"
      :class="{ 'chip-active': newDataRow.mdnRequired === item.value }">
      {{ item.name }}
    </div>
  </div>
</div>
  <div v-if="errors.mdnRequired" class="error-message">
    Please select MDN required
  </div>

    </div>
 
    <!-- org -->
    <div v-if="newDataRow.as2Level === 'organization'">
      <div  class="input-container">
        <input type="text" placeholder=" " v-model="newDataRow.as2Url"  @input="handleNoSpaces('as2Url', $event)">
        <label class="form-label">AS2 URL</label>
      </div>
      <div v-if="errors.as2Url" class="error-message">
        {{ errors.as2Url === true ? "Please enter AS2 URL" : errors.as2Url }}
      </div>
      <div  class="input-container">
        <input type="text"  placeholder=" " v-model="newDataRow.as2Identifier"
          @input="handleNoSpaces('as2Identifier', $event)">
        <label> AS2 Identifier</label>
      </div>
      <div v-if="errors.as2Identifier" class="error-message">
        {{ errors.as2Identifier === true ? "Please enter AS2 identifier" : errors.as2Identifier }}
      </div>
      <!-- <div class="mb-3 col-md-6">
                              <label class="form-label"> AS2 Host</label>
                              <input type="text" class="form-control" v-model="newDataRow.as2Host" @input="errors.as2Host = false">
                              <div v-if="errors.as2Host" class="error-message">Please enter AS2 host</div>
                          </div> -->
      <div  class="input-container">
        <input type="text" placeholder=" " v-model="newDataRow.as2Port"  @input="handleNoSpaces('as2Port', $event)">
        <label > AS2 Port</label>
      </div>
      <div v-if="errors.as2Port" class="error-message">
        {{ errors.as2Port === true ? "Please enter AS2 port" : errors.as2Port }}
      </div>
      <!-- <div class="mb-3 col-md-6">
                              <label class="form-label"> Private Key</label>
                              <input type="text" class="form-control" v-model="newDataRow.as2PrivateKey" @input="errors.as2PrivateKey = false">
                              <div v-if="errors.as2PrivateKey" class="error-message">Please enter AS2 private key</div>
                          </div> -->
      <label class="top-label">Organization Private Certificate</label>
      <div class="custom-upload p-0">
        <label for="privateCert" class="upload-label">{{ displayFileName('orgPrivateCertPath') || 'Upload Organization Private Certificate'}}</label>
        <input id="privateCert" type="file" @change="handleCertFileUpload($event, 'orgPrivateCertPath')" hidden/>
      </div>
      <div class="supported-formatstxt">Supported formats: .pfx</div>
      <div v-if="errors.orgPrivateCertPath" class="error-message">Please upload organization private certificate</div>
      <!-- <div  class="input-container">
        <input type="file"  @change="handleCertFileUpload($event, 'orgPrivateCertPath')">
         <label >Organization Private Certificate</label>
      </div> -->
      <!-- <div class="input-container">
        <input type="file"  @change="handleCertFileUpload($event, 'orgPublicCertPath')">
         <label >Organization Public Certificate</label>
      </div> -->
      <label class="top-label mt-3">Organization Public Certificate</label>
      <div class="custom-upload p-0">
        <label for="publicCert" class="upload-label">{{ displayFileName('orgPublicCertPath') || 'Upload Organization Public Certificate'}}</label>
        <input id="publicCert" type="file" @change="handleCertFileUpload($event, 'orgPublicCertPath')" hidden/>
      </div>
      <div class="supported-formatstxt">Supported formats: .cer, .pem, .crt</div>
      <div v-if="errors.orgPublicCertPath" class="error-message">Please upload organization public certificate</div>
      <div class="input-container">
        <div class="input-wrapper">
        <input :type="showPassword ? 'text' : 'password'" placeholder=" " v-model="newDataRow.password"
          @input="errors.password = false; validatePassword() ">
          <label >Password</label>
        <!-- <i v-if="newDataRow.password.length > 0"
          :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }" class="password-eye"
          @click="showPassword = !showPassword;">
        </i> -->
        <FontAwesomeIcon v-if="newDataRow.password.length > 0"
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
      @click="newDataRow.encryptionAlgorithm = item.value; errors.encryptionAlgorithm = false"
      :class="{ 'chip-active': newDataRow.encryptionAlgorithm === item.value }">
      {{ item.name }}
    </div>
  </div>
</div>
<div v-if="errors.encryptionAlgorithm" class="error-message">
  Please select encryption algorithm
</div>
<div class="section-title">Sign Algorithms</div>
<div class="input-container protocol-container">
  <div class="protocol-chips">
    <div
      class="chip"
      v-for="item in signAlgorithmItems"
      :key="item.value"
      @click="newDataRow.signAlgorithm = item.value; errors.signAlgorithm = false"
      :class="{ 'chip-active': newDataRow.signAlgorithm === item.value }">
      {{ item.name }}
    </div>
  </div>
</div>
<div v-if="errors.signAlgorithm" class="error-message">
  Please select sign algorithm
</div>
<div class="section-title">MDN Required</div>
<div class="input-container protocol-container">
  <div class="protocol-chips">
    <div
      class="chip"
      v-for="item in orgMDNItems"
      :key="item.value"
      @click="newDataRow.mdnRequired = item.value; errors.mdnRequired = false"
      :class="{ 'chip-active': newDataRow.mdnRequired === item.value }">
      {{ item.name }}
    </div>
  </div>
</div>
<div v-if="errors.mdnRequired" class="error-message">
  Please select MDN required
</div>

    </div>
  </div>
</div>
  </div>
                   <!-- Split Rule Form Fileds -->
              <div v-else-if="$route.path=== SPLIT_PROCESS_PATH">
                <div class="input-container" :class="{ 'no-margin': errors.sender }">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.sender" @input="errors.sender = false">
                    <label >Sender</label>
                </div>
                <div v-if="errors.sender" class="error-message">Please enter sender</div>
                <div class="input-container" :class="{ 'no-margin': errors.receiver }">
                   
                    <input type="text" placeholder=" " v-model="newDataRow.receiver" @input="errors.receiver = false">
                     <label >Receiver</label>
                </div>
                <div v-if="errors.receiver" class="error-message">Please enter receiver</div>
                <!-- <div class="input-container">
                   
                    <select  v-model="newDataRow.messageType" @change="errors.messageType = false" >
                        <option  :value="item.value" v-for="item in messageTypes" :key="item.name">
                            {{item.name}}
                        </option>
                    </select>
                     <label for="transactionType">Select Transaction Type</label>
                    <div v-if="errors.messageType" class="error-message">Please enter message type</div>
                </div> -->
                 <div class="section-title">Message Type:</div>
                  <div class="input-container protocol-container">
                    <div class="protocol-chips">
                       <div class="chip" v-for="item in messageTypes" :key="item.name"
                         :class="{ 'chip-active': newDataRow.messageType === item.value }" @click="selectMessageType(item.value)">
                           {{item.name}}
                        </div>
                    </div>
                  </div> 
                  <div v-if="errors.messageType" class="error-message">Please select message type</div>
                <div class="input-container" :class="{ 'no-margin': errors.transactionType }">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.transactionType" @input="errors.transactionType = false">
                    <label >Transaction Type</label>
                </div>
                <div v-if="errors.transactionType" class="error-message">Please enter transaction type</div>
                  <div class="section-title">Split Required</div>
                 <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" v-for="item in splitRequiredItems" :key="item.value"
                         :class="{ 'chip-active': newDataRow.splitRequired === item.value }" @click="newDataRow.splitRequired= item.value; errors.splitRequired=false">
                           {{item.name}}
                        </div>
                    </div>
                  </div>
                    <div v-if="errors.splitRequired" class="error-message">Please select split required</div>
                <!-- <div class="input-container">
                    
                    <select placeholder=" " v-model="newDataRow.splitRequired" @change="errors.splitRequired = false" >
                        <option value="" selected>--Select--</option>
                        <option  value="True" >True</option>
                        <option  value="False" >False</option>
                      </select>
                      <label >Split Required</label>
                    <div v-if="errors.splitRequired" class="error-message">Please select split required</div>
                </div> -->
                <div class="input-container">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.preSplit" @input="errors.preSplit = false">
                    <label >Pre Split Process</label>
                 </div>
                <div class="input-container">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.postSplit" @input="errors.postSplit = false">
                    <label class="form-label">Post Split Process</label>
                 </div>
              </div>
              <!-- Route Rule Form Fileds -->
              <div v-else-if="$route.path=== ROUTE_PROCESS_PATH">
                <div class="input-container" :class="{ 'no-margin': errors.sender }">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.sender" @input="errors.sender = false">
                    <label >Sender</label>
                </div>
                <div v-if="errors.sender" class="error-message">Please enter sender</div>
                <div class="input-container" :class="{ 'no-margin': errors.receiver }">
                  
                    <input type="text" placeholder=" "  v-model="newDataRow.receiver" @input="errors.receiver = false">
                      <label >Receiver</label>
                </div>
                <div v-if="errors.receiver" class="error-message">Please enter receiver</div>
                <div class="format-stack">
                  <div class="format-row" :class="{ 'is-split': sourceFormatSubField }">
                    <div class="format-field">
                      <label for="sourceFormat">Source Format</label>
                      <select id="sourceFormat" v-model="newDataRow.sourceFormat" @change="onSourceFormatChange">
                        <option value="">Select</option>
                        <option v-for="item in routeFormatOptions" :key="'source-' + item.value" :value="item.value">
                          {{ item.name }}
                        </option>
                      </select>
                      <div v-if="errors.sourceFormat || errors.messageType" class="error-message">Please select source format</div>
                    </div>
                    <div v-if="sourceFormatSubField" class="format-field">
                      <label for="sourceX12Version">{{ sourceFormatSubField.label }}</label>
                      <select id="sourceX12Version" v-model="newDataRow.sourceX12Version" @change="errors.sourceX12Version = false">
                        <option value="">Select</option>
                        <option v-for="version in x12Versions" :key="'source-ver-' + version" :value="version">{{ version }}</option>
                      </select>
                      <div v-if="errors.sourceX12Version" class="error-message">Please select X12 version</div>
                    </div>
                  </div>
                  <div class="format-row" :class="{ 'is-split': targetFormatSubField }">
                    <div class="format-field">
                      <label for="targetFormat">Target Format</label>
                      <select id="targetFormat" v-model="newDataRow.targetFormat" @change="onTargetFormatChange">
                        <option value="">Select</option>
                        <option v-for="item in routeFormatOptions" :key="'target-' + item.value" :value="item.value">
                          {{ item.name }}
                        </option>
                      </select>
                      <div v-if="errors.targetFormat" class="error-message">Please select target format</div>
                    </div>
                    <div v-if="targetFormatSubField" class="format-field">
                      <label for="targetX12Version">{{ targetFormatSubField.label }}</label>
                      <select id="targetX12Version" v-model="newDataRow.targetX12Version" @change="errors.targetX12Version = false">
                        <option value="">Select</option>
                        <option v-for="version in x12Versions" :key="'target-ver-' + version" :value="version">{{ version }}</option>
                      </select>
                      <div v-if="errors.targetX12Version" class="error-message">Please select X12 version</div>
                    </div>
                  </div>
                </div>
                <div class="input-container" :class="{ 'no-margin': errors.transactionType }">
                   
                    <input type="text" placeholder=" " v-model="newDataRow.transactionType" @input="errors.transactionType = false">
                     <label >Transaction Type</label>
                </div>
                    <div v-if="errors.transactionType" class="error-message">Please enter transaction type</div>
                <!-- <div class="input-container" :class="{ 'no-margin': errors.mapName }">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.mapName" @input="errors.mapName = false">
                    <label >Map Name</label>
                </div> -->
                <div class="input-container" :class="{ 'no-margin': errors.mapName }">
                  <select v-model="newDataRow.mapName" @change="errors.mapName = false">
                    <option value="">Select Map Name</option>
                    <option v-for="file in fileList" :key="file.mrsFileName" :value="file.mrsFileName">
                      {{ file.mrsFileName }}
                    </option>
                  </select>
                  <label>Map Name</label>
                </div>
                <div v-if="errors.mapName" class="error-message">Please select map name</div>
                <!-- <div v-if="errors.mapName" class="error-message">Please enter map name</div> -->
                <div class="input-container">
                    
                    <input type="text" placeholder=" "  v-model="newDataRow.preRoute" @input="errors.preRoute = false">
                    <label>Pre Route Process</label>
                </div>
                <div class="input-container">
                    
                    <input type="text" placeholder=" "  v-model="newDataRow.postRoute" @input="errors.postRoute = false">
                    <label >Post Route Process</label>
                </div>
              </div>
            <!-- Send Process Form Fields -->
              <div  v-else-if="$route.path=== SEND_PROCESS_PATH">
                <div class="input-container" :class="{ 'no-margin': errors.sender }">
                    <input type="text" placeholder=" "  v-model="newDataRow.sender" @input="errors.sender = false">
                    <label >Sender</label>
                </div>
                <div v-if="errors.sender" class="error-message">Please enter sender</div>
                <div class="input-container" :class="{ 'no-margin': errors.receiver }">
                    <input type="text" placeholder=" " v-model="newDataRow.receiver" @input="errors.receiver = false">
                    <label >Receiver</label>
                </div>
                <div v-if="errors.receiver" class="error-message">Please enter receiver</div>
                <div class="section-title">Message Type:</div>
                 <div class="input-container protocol-container">
                    <div class="protocol-chips">
                       <div class="chip" v-for="item in messageTypes" :key="item.name"
                         :class="{ 'chip-active': newDataRow.messageType === item.value }" @click="selectMessageType(item.value)">
                           {{item.name}}
                        </div>
                    </div>
                  </div> 
                   <div v-if="errors.messageType" class="error-message">Please select message type</div>
                <!-- <div class="input-container">
                    
                    <select  v-model="newDataRow.messageType" @change="errors.messageType = false" >
                        <option value="" selected>--Select Meassage Type--</option>
                        <option  :value="item.value" v-for="item in messageTypes" :key="item.name">
                            {{item.name}}
                        </option>
                    </select>
                    <label for="transactionType">Select Transaction Type</label>
                    <div v-if="errors.messageType" class="error-message">Please enter message type</div>
                </div> -->
                <div class="input-container" :class="{ 'no-margin': errors.transactionType }">
                  <input type="text" placeholder=" " v-model="newDataRow.transactionType" @input="errors.transactionType = false">
                  <label >Transaction Type</label>
                </div>
                <div v-if="errors.transactionType" class="error-message">Please enter transaction type</div>
                 <div class="section-title">80Bit Required</div>
                 <div class="input-container protocol-container">
                   <div class="protocol-chips">
                   <div class="chip" v-for="item in EightyBitRequiredItems" :key="item.value"
                         :class="{ 'chip-active': newDataRow.EightyBitRequired === item.value }" @click="selectedEightyBitrequired(item.value); errors.EightyBitRequired=false">
                           {{item.name}}
                        </div>
                      </div>
                  </div>
                   <div v-if="errors.EightyBitRequired" class="error-message">Please select 80Bit required</div>
                  <div class="input-container" :class="{ 'no-margin': errors.ConnectionName }">
                  <select class="" v-model="newDataRow.ConnectionName" @change="errors.ConnectionName = false">
                    <option value="">Select Connection Name</option>
                    <option v-for="(connection,index) in connectionChoices" :key="index" :value="connection.name">
                       {{ connection.label }}
                    </option>
                  </select>
                    <label >Connection Name</label>
                    <!-- <input type="text" placeholder=" " v-model="newDataRow.ConnectionName" @input="onConnectionInput">
                  
                      <ul  v-if="showDropdown && connectionList.length"  class="dropdown-menu show">
              <li class="dropdown-item" v-for="(connection, index) in connectionList" :key="index"
              @click="selectConnection(connection)">
                {{ connection }}
              </li>
            </ul> -->
                  </div>
                  <div v-if="errors.ConnectionName" class="error-message">Please select connection name</div>
                  <div class="section-title">Batch Output Files Required</div>
                  <div class="input-container protocol-container">
                    <div class="protocol-chips">
                    <div class="chip" v-for="item in BatchOutputFilesRequiredItems" :key="item.value"
                          :class="{ 'chip-active': newDataRow.batchOutputFlag === item.value }" @click="selectedBatchOutputFlag(item.value);errors.batchOutputFlag=false">
                            {{item.name}}
                          </div>
                        </div>
                  </div> 
                  <div v-if="errors.batchOutputFlag" class="error-message">Please select batch output files required</div>
                <!-- <div class="input-container">
                    <label class="form-label">80Bit Required</label>
                    <select class="form-control form-select" v-model="newDataRow.EightyBitRequired" @change="errors.EightyBitRequired = false" >
                        <option value="" selected>--Select--</option>
                        <option  value="True" >True</option>
                        <option  value="False" >False</option>
                      </select>
                    <div v-if="errors.EightyBitRequired" class="error-message">Please enter 80Bit required</div>
                </div> -->
                <!-- <div class="input-container">
                    <label class="form-label">Batch OutputFiles Required</label>
                    <select class="form-control form-select" v-model="newDataRow.batchOutputFlag" @change="errors.batchOutputFlag = false" >
                        <option value="" selected>--Select--</option>
                        <option  value="True" >True</option>
                        <option  value="False" >False</option>
                      </select>
                    <div v-if="errors.batchOutputFlag" class="error-message">Please enter batch output files required</div>
                </div> -->
                <div class="input-container" :class="{ 'no-margin': errors.protocolChannel }">
                   
                    <input type="text" placeholder=" "  v-model="newDataRow.protocolChannel" @input="errors.protocolChannel = false" readonly>
                    <!-- <select v-model="newDataRow.protocolChannel" @change="errors.protocolChannel = false">
                    <option value="">Select Send Channel</option>
                    <option v-for="item in sendChannelNamesList" :key="item.name" :value="item.value">
                      {{ item.name }}
                    </option>
                    </select> -->
                    <label >Send Channel Name</label>
                </div>
                <div v-if="errors.protocolChannel" class="error-message">Please enter send channel name</div>
                <div class="input-container">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.preSend" @input="errors.preSend = false">
                    <label >Pre Send Process</label>
                </div>
                <div class="input-container">
                   
                    <input type="text" placeholder=" "  v-model="newDataRow.postSend" @input="errors.postSend = false">
                     <label >Post Send Process</label>
                </div>
                <div class="input-container">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.filePattern" @input="errors.filePattern = false">
                    <label >Output File Name Pattern</label>
                </div>
              </div>
              <!-- Add Partner Form Fields -->
              <div v-else-if="$route.path=== PARTNERS_PATH" @click.capture="!$event.target.closest('.country-select-wrapper') && (showDropdown = false)">
                    <div class="input-container" :class="{ 'no-margin': errors.PartnerName }">
                      <input
                        type="text"
                        placeholder=" "
                        v-model="newDataRow.PartnerName"
                        @input="errors.PartnerName = false"
                      />
                      <label>Partner</label>
                    </div>
                    <div v-if="errors.PartnerName" class="error-message">Please enter partner</div>

                <!-- <div class="input-container">
                    <input type="text" placeholder=" " v-model="newDataRow.PartnerName" @input="errors.PartnerName = false">
                    <label >Partner</label>
                </div>
                <div v-if="errors.PartnerName" class="error-message">Please enter partner name</div> -->
                
                 <div class="input-container" :class="{ 'no-margin': errors.email }">
                    
                    <input type="text" placeholder=" "  v-model="newDataRow.email" @input="errors.email = false; localFieldErrors.email = ''; validateEmail()">
                    <label class="form-label">Email</label>
                    <!-- <div v-if="errors.email" class="error-message">Please enter email</div> -->

                </div>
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
                      <div class="selected-flag" @click="showDropdown = !showDropdown">
                        <img :src="selectedCountryCode.flag" class="flag-icon mt-1" />
                        <span class="mt-2">{{selectedCountryCode.name}}</span>
                         <img  src="@/assets/newIcons/down-arrow.png"  alt="Dropdown"  class="down-arrow-icon mt-2"/>
                        <!-- <span>{{ selectedCountryCode.code }} </span> -->
                      </div>

                      <!-- Dropdown -->
                      <div class="dropdown-list" v-if="showDropdown">
                        <div class="dropdown-item"  v-for="country in countryCodes" :key="country.iso"  @click="selectCountry(country)">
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
                    <input  type="text"  :placeholder="phonePlaceholder"  v-model="newDataRow.phoneNumber" @keypress="handleKeyPress"   @keydown="preventPrefixDelete" @input="onPhoneInput" />
                        <!-- 👇 Fake placeholder: shows only when value is just the country code -->
                    <span
                      v-if="newDataRow.phoneNumber === (selectedCountryCode.code + ' ')"
                      class="fake-phone-placeholder"
                      :style="{ left: fakePlaceholderLeft }"
                    >
                      {{ phonePlaceholder }}
                    </span>
                    <label>Contact Number</label>
                  </div>
                </div>

              </div>

              <!-- Error Message -->
              <div v-if="errors.phoneNumber" class="error-message">
                {{ errors.phoneNumber }}
              </div>


                    <!-- <div class="section-title">GS ID</div> -->
                <div class="input-container" :class="{ 'no-margin': errors.partner_GSId }">
                  <input type="text"  placeholder=" "  v-model="newDataRow.partner_GSId" @input="errors.partner_GSId = false; localFieldErrors.partner_GSId = ''; emit('clearFieldError', 'partner_GSId');">
                  <label >GS ID</label>
                </div>
                 <div v-if="localFieldErrors.partner_GSId" class="error-message">{{ localFieldErrors.partner_GSId }}</div>
                <div v-if="errors.partner_GSId" class="error-message">Please enter GS ID</div>

                <div class="section-title">ADDRESS</div>
                  <div class="input-container">
                    <input type="text" id="addressId" v-model="newDataRow.address" placeholder=" " @input=" validateAddress" />
                    <label for="addressId">Enter Street Address</label>
                  </div>
                 <p v-if="errors.address" class="error-message"> Address cannot start or end with quotes.</p>
                <div class="input-container">
                  <input type="text" id="Landmark" v-model="newDataRow.landmark" placeholder=" " @input="errors.landmark = false" />
                  <label for="Landmark">Landmark</label>
                </div>
                <div class="">
                  <div class="row m-0 p-0 align-items-end">
                    <div class="col-md-6 p-0">
                      <div class="input-container">
                        <!-- <select id="city" :value="selectedCountryCode" :v-bind = "newDataRow.country"
                          @change="selectCountryCode($event.target.value),validatePhoneNumber()">
                            <-- <option value="">Select</option>
                            <option v-for="(code, index) in countryCodes" :key="index" :value="code">{{ code }}</option> --
                        </select> -->
                        <select v-model="newDataRow.country" class="" placeholder=" ">
                          <option value="">Select Country</option>
                          <option v-for="country in countriesList" :key="country.code" :value="country.name">
                           {{country.name}}  ({{ country.code }} )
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
                        <select v-model="newDataRow.state" 
                        :disabled="(!statesList.length && !showNAState) && !loadingStates === false ? false : (!statesList.length && !showNAState) /* keep disabled only when truly empty AND not loading */"
                        :aria-busy="loadingStates">
                          <template v-if="loadingStates">
                            <option value="" disabled selected>Loading…</option>
                          </template>
                          <!-- After loading: normal rendering -->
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
                  <div class="col-md-6 p-0">
                    <div class="input-container">
                      <!-- <select  :value="selectedCountryCode" :v-bind = "newDataRow.city"
                        @change="selectCountryCode($event.target.value),validatePhoneNumber()"> -->
                          <!-- <option value="">Select</option>
                            <option v-for="(code, index) in countryCodes" :key="index" :value="code">{{ code }}</option> -->
                      <!-- </select> -->
                         <select v-model="newDataRow.city" :key="loadingCities ? 'cities-loading' : newDataRow.state"
                          :disabled="false" :aria-busy="loadingCities">
                          <template v-if="loadingCities">
                            <option value="" disabled selected>Loading…</option>
                          </template>
                          <template v-else>
                            <option value="" disabled>Select City</option>
                            <!-- Show "N/A" if no cities exist -->
                            <option v-if="!loadingCities && showNACity" value="N/A">N/A</option>
                            <option v-for="city in citiesList" :key="city.name" :value="city">
                              {{ city }}
                            </option>
                          </template>
                        </select>
                      <label for="city">City</label>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="input-container float-top-label  phone-field">
                      <input type="text" :placeholder="pincodePlaceholder"  v-model="newDataRow.pincode" @input="handlePincodeInput($event); errors.address = false">
                      <label >ZIP Code</label>
                    </div>
                    <div v-if="errors.pincode" class="error-message">{{errors.pincode}}</div>
                  </div>
                </div>
              </div>
              <!-- Add User Form Fields -->
              <div  v-else @click.capture="!$event.target.closest('.country-select-wrapper') && (showDropdown = false)">
                <div  class="input-container" :class="{ 'no-margin': errors.FirstName }">
                  <input type="text" placeholder=" " v-model="newDataRow.FirstName" @input="errors.FirstName = false">
                  <label >First Name</label>
                </div>
                <div v-if="errors.FirstName" class="error-message">Please enter first name</div>
                  <div  class="input-container" :class="{ 'no-margin': errors.LastName }">
                    <input type="text" placeholder=" " v-model="newDataRow.LastName" @input="errors.LastName = false">
                    <label >Last Name</label>
                  </div>
                <div v-if="errors.LastName" class="error-message">Please enter last name</div>
                <!-- <div  class="input-container" :class="{ 'no-margin': errors.userId }">
                  <input type="text" placeholder=" " v-model="newDataRow.userId" @input="errors.userId = false">
                  <label >User ID</label>
                </div>
                <div v-if="errors.userId" class="error-message">Please enter user ID</div> -->
                <!-- <div class="row m-0 p-0 align-items-end">
                 <div class="col-md-5 p-0">
                  <div class="input-container" :class="{ 'no-margin': errors.phoneNumber }">
                    <select class="" :value="selectedCountryCode" @change="selectCountryCode($event.target.value),validatePhoneNumber()">
                      <option value="" disabled>Select</option>
                      <option v-for="(code, index) in countryCodes" :key="index" :value="code">{{ code }}</option>
                    </select>
                  </div>
                </div>
                  <div class="col-md-7">
                    <div class="input-container" :class="{ 'no-margin': errors.phoneNumber }">
                      <input type="text" placeholder=" "  v-model="newDataRow.phoneNumber" @keypress="handleKeyPress" @input="errors.phoneNumber = false; validatePhoneNumber()">
                      <label >Phone Number</label>
                    </div>
                  </div> -->
                  <!-- <div v-if="errors.phoneNumber" class="error-message">Please enter phone number</div> -->
                  <!-- <div v-if="errors.phoneNumber" class="error-message">
                    {{ errors.phoneNumber === true ? 'Please enter phone number' : errors.phoneNumber }}
                  </div> -->
                  <!-- <span v-if="patternError" class="error-message">{{ patternErrorMessage }}</span> -->
                <!-- </div> -->
                  <!-- <div class="input-container">
                <div class="phone-number-container" :class="{ 'no-margin': errors.phoneNumber }">
                  <select 
                    class="input-protocol segoeui-regular country-code-dropdown"
                    @change="selectCountryCode($event), validatePhoneNumber()">
                    <option value="" >Select Country Code</option>
                    <option v-for="(code, index) in countryCodes" :key="index" :value="JSON.stringify(code)">{{ code.code }} ({{code.name}})</option>
                  </select>

                  <input type="text" placeholder=" "  v-model="newDataRow.phoneNumber" @keypress="handleKeyPress" 
                    @input="onPhoneInput"  >
                  <label>Contact Number</label>
                </div>
              </div> -->
               <div class="row">
                <!-- Country Code Column -->
                <div class="col-md-5">
                  <div class="input-container float-top-label">
                    <div class="country-select-wrapper">
                      <!-- Selected -->
                      <div class="selected-flag" @click="showDropdown = !showDropdown">
                        <img :src="selectedCountryCode.flag" class="flag-icon mt-1" />
                        <span class="mt-2">{{selectedCountryCode.name}}</span>
                         <img  src="@/assets/newIcons/down-arrow.png"  alt="Dropdown"  class="down-arrow-icon mt-2"/>
                      </div>

                      <!-- Dropdown -->
                      <div class="dropdown-list" v-if="showDropdown">
                        <div class="dropdown-item"  v-for="country in countryCodes" :key="country.iso"  @click="selectCountry(country)">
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
                    <input  type="text"  :placeholder="phonePlaceholder"  v-model="newDataRow.phoneNumber" @keypress="handleKeyPress"   @keydown="preventPrefixDelete" @input="onPhoneInput" />
                        <!-- 👇 Fake placeholder: shows only when value is just the country code -->
                    <span
                      v-if="newDataRow.phoneNumber === (selectedCountryCode.code + ' ')"
                      class="fake-phone-placeholder"
                      :style="{ left: fakePlaceholderLeft }"
                    >
                      {{ phonePlaceholder }}
                    </span>
                    <label>Contact Number</label>
                  </div>
                </div>

              </div>
              <!-- Error message -->
              <div v-if="errors.phoneNumber" class="error-message">
                {{ errors.phoneNumber === true ? 'Please enter contact number' : errors.phoneNumber }}
              </div>
                <div  class="input-container" :class="{ 'no-margin': errors.email }">
                    
                    <input type="text" placeholder=" " v-model="newDataRow.email" @input="errors.email = false; localFieldErrors.email = ''; validateEmail()">
                    <label >Email</label>
                    <!-- <div v-if="errors.email" class="error-message">Please enter email</div> -->
                </div>
                  <div v-if="localFieldErrors.email" class="error-message">
    {{ localFieldErrors.email }}
  </div>
                <div v-if="errors.email" class="error-message">
                  {{ errors.email === true ? 'Please enter email' : errors.email }}
                </div>
                <div  class="input-container" :class="{ 'no-margin': errors.password }">
                    
                    <div class="input-wrapper">
                      <input :type="showPassword ? 'text' : 'password'" placeholder=" " v-model="newDataRow.password" @input="errors.password = false; validatePassword() ">
                      <!-- <i v-if = "newDataRow.password.length > 0" :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }" class="password-eye"
                        @click="showPassword = !showPassword;">
                      </i> -->
                      <FontAwesomeIcon v-if="newDataRow.password.length > 0"
                        :icon="showPassword ? ['fas', 'eye-slash'] : ['fas', 'eye'] "
                        class="password-eye" :class="{ 'fas fa-eye-slash': showPassword, 'fas fa-eye': !showPassword }"
                        @click="showPassword = !showPassword;"
                      />
                      <label >Password</label>
                    </div>

                </div>
                    <div v-if="errors.password" class="error-message">
                      {{ errors.password === true ? 'Please enter password' : errors.password }}
                    </div>
                <!-- <div class="input-container" :class="{ 'no-margin': errors.createdBy }">
                  
                    <input type="text" placeholder=" " v-model="userInfoString.username" @input="errors.createdBy = false" readonly>
                    <-- <div v-if="errors.email" class="error-message">Please enter email</div> ->
                    <label >Creating By</label>
                </div>
                    <div v-if="errors.createdBy" class="error-message">
                      {{ errors.createdBy === true ? 'Please enter created by' : errors.createdBy }}
                    </div> -->
              <!-- <div class="section-title">Organization Name</div>
                 <div class="input-container" :class="{ 'no-margin': errors.organizationName }">
                    <div class="protocol-chips">
                          
                          <div class="chip" v-for="role in OrganizationNames" :key="role.value" @change="errors.OrganizationName = false"
                          :class="{ 'chip-active': newDataRow.OrganizationName === role.name }"
                          @click="selectOrganization(role.name)">
                            {{ role.name }}
                          </div>
                      </div>
                </div> -->
                <div class="input-container">
                    <select class="" v-model="newDataRow.OrganizationName"
                     :disabled="!isSuperAdmin" @change="errors.OrganizationName = false" >
                      <option value="" selected>Select</option>
                      <option  :value="role.name" v-for="role in OrganizationNames" :key="role.name">
                          {{role.name}}
                      </option>
                  </select>
                  <label class="form-label">Organization Name</label>
                </div>
                 <div v-if="errors.OrganizationName" class="error-message">Please select organization name</div>
                  <!-- <div  class="input-container">
                 
                    <input type="text" placeholder=" " v-model="newDataRow.organizationId" @input="errors.organizationId = false" readonly>
                     <label >Organization Id</label>
                    <div v-if="errors.organizationId" class="error-message">
                      {{ errors.organizationId === true ? 'Please enter organization ID' : errors.organizationId }}
                    </div>
                </div>  -->
                <div class="section-title">Role Type</div>
                  <div class="input-container protocol-container" :class="{ 'no-margin': errors.protocolType }">
                    <div class="protocol-chips">
                          
                          <div class="chip" v-for="role in roleTypes" :key="role.name"  @change="errors.roleType = false"
                          :class="{ 'chip-active': newDataRow.roleType === role.value }"
                            @click="selectRole(role.value)">
                            {{ role.name }}
                          </div>
                      </div>
                  </div>
                 <div v-if="errors.roleType" class="error-message">Please select role type</div>
              

                <!-- <div v-if='newDataRow.roleType'> -->
                  
                  <!-- <h3>Select the access for screens</h3> -->
                  <!-- <div v-for="screen in selectedRole?.screens" :key="screen.value" class="screen-section">
                     For Screens without subscreens, display the checkboxes directly 
                    <table v-if="!screen.subScreens" class="table table-light-custom table-hover ">
                      <tbody>
                        <tr>
                          <td style="width: 50%">
                            <span class="screen-name">{{ screen.name }}</span>
                          </td>
                          <td style="width: 100%" class="access-checkboxes">
                            <label v-for="accessType in screen.screenAccesibility" :key="accessType" class="me-2">
                              <input type="checkbox" :value="accessType" v-model="accessValues[screen.value]" @change="handleCheckboxChange($event, screen.value, null, accessType)"/>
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
                                  <input type="checkbox" :value="accessType" v-model="accessValues[`${screen.value}.${subScreen.value}`]" @change="handleCheckboxChange($event, screen.value, subScreen.value, accessType)"/>
                                  {{ accessType }}
                                </label>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div> 
                  </div> -->
                <!-- </div> -->
              </div>
            </form>
          </div>
          <div class="row align-items-center justify-content-end px-4 py-2 popup-footer">
              <button
                type="button"
                class="btn clear-btn clear-btn-w me-2"
                @click="closeModalAdd"
                :disabled="isSubmitting"
              >
                Cancel
              </button>
              <button
                type="button"
                class="btn add-btn"
                form="newDataForm"
                @click="saveNewData"
                :disabled="isSubmitting || !isDirty"
              >
                {{ isSubmitting ? 'Saving...' : buttonName }}
              </button>
          </div>
         <!-- </div> 
       </div> -->
    </div>
  </div>
    <userRoles v-if="newDataRow.roleType && showRoleModal"  :showModal="showRoleModal" :roleType="newDataRow.roleType" @updateScreens="handleScreensUpdate" 
 @close="showRoleModal = false" />
</template>
<script setup>
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { defineProps, ref, defineEmits, computed, reactive, watch,onMounted,nextTick } from 'vue'
import {
  RECEIVE_PROCESS_PATH, SPLIT_PROCESS_PATH, ROUTE_PROCESS_PATH, SEND_PROCESS_PATH,
  PARTNERS_PATH, REGISTER_USER_PATH
} from '@/routepaths.js';
import { useRoute } from 'vue-router'
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import axios from 'axios';
import userRoles from '../../userRoles.vue';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { postcodeValidator  } from "postcode-validator";
import { faEye, faEyeSlash,faPencilAlt  } from '@fortawesome/free-solid-svg-icons'
library.add(faEye, faEyeSlash,faPencilAlt )

// imPort axios from 'axios'
const props= defineProps({
  
  showAddProcess: {
    type: Boolean,
    required: true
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
    Object.assign(localFieldErrors, newVal);
  },
  { deep: true }
);

const emit = defineEmits(['save', 'close', 'clearFieldError'])

// Local flags to control Save button behavior
const isSubmitting = ref(false); // true while a save click is being processed
const isDirty = ref(true);       // true when form has changes since last save attempt

const route = ref(useRoute())
const showPassword = ref(false);
const userInfoString = JSON.parse(localStorage.getItem('user_info'));
const isSuperAdmin = ref(false);
const phonePlaceholder = ref('');
const fakePlaceholderLeft = computed(() => {
  if (!selectedCountryCode.value) return '28px';
  const codeLength = selectedCountryCode.value.code.length;
  // Approximate: each character is about 8px, plus some padding
  return (codeLength * 8 + 12) + 'px';
});
onMounted(() => {
  if(route.value.path === PARTNERS_PATH || route.value.path === REGISTER_USER_PATH){
 if (selectedCountryCode.value) {
    newDataRow.value.phoneNumber = selectedCountryCode.value.code + " ";
    phonePlaceholder.value = "X".repeat(selectedCountryCode.value.maxLength);
  }
  }
 
});

onMounted(() => {
  if (userInfoString) {
      if (userInfoString.roleType === 'SuperAdmin') {
        // ✅ Show dropdown for Super Admin
        isSuperAdmin.value = true
      } else {
        // ✅ Auto-bind org details for non-Super Admin
        newDataRow.value.OrganizationName = userInfoString.organizationName
        newDataRow.value.organizationId = userInfoString.organizationId
      }
    } 
  }
)
const getTitleName = computed(() => {
  let { path, name } = route.value;
  path == RECEIVE_PROCESS_PATH ? name = 'Create Connection' : ''
  path == SPLIT_PROCESS_PATH ? name = 'Add Data Handling' : ''
  path == SEND_PROCESS_PATH ? name = 'Add End Point' : ''
  path == ROUTE_PROCESS_PATH ? name = 'Add Transformation' : ''
  path == PARTNERS_PATH ? name = 'Add Partner' : ''
  path == REGISTER_USER_PATH ? name = 'Add User' : ''
  return name
})
const buttonName = computed(() => {
  let { path, name } = route.value;
  path == RECEIVE_PROCESS_PATH ? name = 'Create' : name = 'Add'
  return name
})
const showRoleModal = ref(false);
const newDataRow = ref(null);
const errors = ref(null);

// AS2 level-specific cached state so partner/org fields don't overwrite each other
const as2PartnerState = reactive({
  as2Url: '',
  as2Identifier: '',
  partnerCertPath: '',
  encryptionAlgorithm: '',
  signAlgorithm: '',
  mdnRequired: '',
  password: '',
});

const as2OrgState = reactive({
  as2Url: '',
  as2Identifier: '',
  as2Port: '',
  orgPrivateCertPath: '',
  orgPublicCertPath: '',
  encryptionAlgorithm: '',
  signAlgorithm: '',
  mdnRequired: '',
  password: '',
});
if (route.value.path === RECEIVE_PROCESS_PATH) {
  newDataRow.value = reactive({
    filePattern: '*',
    PartnerName: '',
    linkedPartnerKey: '',
    linkedPartnerName: '',
    partner_GSId: '',
    // postReceiveChannel:'',
    protocolType: '',
    url: '',
    port: '',
    inboundDirectory: '',
    outboundDirectory: '',
    userName: '',
    password: '',
    basePath: '',
    httpHost: '',
    // AS2 Protocol type
    
    // as2Id: '',
    // as2Host: '',
    as2Url: '',
    as2Identifier:'',
    as2Port: '',
    // as2Protocol: '',
    partnerCertPath:'',
    // privateKey:'',
    encryptionAlgorithm: '',
    signAlgorithm:'',
    as2Level:'',
    orgPrivateCertPath:'',
    orgPublicCertPath:'',
    mdnRequired:'',

    organizationId: userInfoString.organizationId,
  })
  errors.value = reactive({
    filePattern: '',
    PartnerName: '',
    linkedPartnerKey: '',
    // postReceiveChannel:'',
    protocolType: '',
    url: '',
    port: '',
    inboundDirectory: '',
    outboundDirectory: '',
    userName: '',
    password: '',
    basePath: '',
    httpHost: '',
    // AS2 Protocol type
    as2Url: '',
    // as2Id: '',
    // as2Host: '',
    // as2Port: '',
    // as2Protocol: '',
    partnerCertPath:'',
    encryptionAlgorithm: '',
    as2Identifier:'',
    // orgPrivateCertPath:'',
    // orgPublicCertPath:'',
    signAlgorithm:'',
    as2Level:'',
    mdnRequired:'',
    organizationId:false,
  })
}
// Split Rule
if (route.value.path === SPLIT_PROCESS_PATH) {
  newDataRow.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    transactionType: '',
    splitRequired: '',
    preSplit: '',
    postSplit: ''
  })
  errors.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    transactionType: '',
    splitRequired: '',
    preSplit: '',
    postSplit: ''
  })
}
// Route Rule
if (route.value.path === ROUTE_PROCESS_PATH) {
  newDataRow.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    sourceFormat: '',
    targetFormat: '',
    sourceX12Version: '',
    targetX12Version: '',
    transactionType: '',
    mapName: '',
    preRoute: '',
    postRoute: ''
  })
  errors.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    sourceFormat: '',
    targetFormat: '',
    sourceX12Version: '',
    targetX12Version: '',
    transactionType: '',
    mapName: '',
    preRoute: '',
    postRoute: ''
  })
}
// Send Rule
if (route.value.path === SEND_PROCESS_PATH) {
  newDataRow.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    transactionType: '',
    protocolChannel: 'ARCHENTS_GENERIC_OUTBOUND_CHANNEL',
    EightyBitRequired: '',
    ConnectionName:'',
    batchOutputFlag: '',
    preSend: '',
    postSend: '',
    filePattern: ''
  })
  errors.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    transactionType: '',
    protocolChannel: '',
    EightyBitRequired: '', 
    ConnectionName:'',
    batchOutputFlag: '',
    preSend: '',
    postSend: '',
    filePattern: ''
  })
}
// Partners
if (route.value.path === PARTNERS_PATH) {
  newDataRow.value = reactive({
    PartnerName: '',
    partner_GSId: '',
    address: '',
    phoneNumber: '',
    email: '',
    country:'',
    state:'',
    city:'',
    pincode:'',
    landmark:'',
  })
  errors.value = reactive({
    PartnerName: '',
    partner_GSId: '',
    address: '',
    phoneNumber: '',
    email: '',
  })
}
// Users
if (route.value.path === REGISTER_USER_PATH) {
  newDataRow.value = reactive({
    FirstName: '',
    LastName: '',
    // userId: '',
    phoneNumber: '',
    email: '',
    password: '',
    roleType: '',
    createdBy: userInfoString.username,
    // createdOn: currentDateTime,
    OrganizationName: '',
    // organizationId: '',
    screens: false,
  })
  errors.value = reactive({
    FirstName: '',
    LastName: '',
    // userId: '',
    phoneNumber: '',
    email: '',
    password: '',
    roleType: '',
    createdBy: false,
    // createdOn: false,
    OrganizationName: false,
    // organizationId: false,
    screens: false,
  })
}
// When country changes, fetch states
watch(() => newDataRow.value.country, async (countryName) => {
  if (!countryName) {
    statesList.value = [];
    citiesList.value = [];
    newDataRow.value.state = "";
    newDataRow.value.city = "";
    return;
  }
  loadingStates.value = true;
  const headers = { 'Content-Type': 'application/json' };
  try {
    const reqObj = { CountryName: countryName };
    const res = await axios.post(`${process.env.VUE_APP_STATE_URI}`, JSON.stringify(reqObj), { headers });

    // res.data is an array of states
    statesList.value = res.data || [];

    // Reset state and city
    newDataRow.value.state = "";
    newDataRow.value.city = "";
    citiesList.value = [];
  } catch (error) {
    console.error("Error fetching states:", error);
    statesList.value = [];
    citiesList.value = [];
  }finally {
    loadingStates.value = false;
    // Reset dependent fields
    newDataRow.value.state = "";
    newDataRow.value.city = "";
    citiesList.value = [];
  }
});

// When state changes, update cities from the selected state
watch(() => newDataRow.value.state, (stateName) => {
  if (!stateName || stateName === "N/A") {
    citiesList.value = [];
    newDataRow.value.city = stateName === "N/A" ? "N/A" : "";
    return;
  }
loadingCities.value = true;
 try {
  const selectedState = statesList.value.find(s => s.state === stateName);
  citiesList.value = selectedState ? selectedState.cities : [];
  }finally {
    loadingCities.value = false;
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
const loadingStates = ref(false);
const loadingCities = ref(false);
// Computed flags for "N/A"
const showNAState = computed(
  () => newDataRow.value.country && !loadingStates.value && statesList.value.length === 0
);
const showNACity = computed(
  () => newDataRow.value.state && !loadingCities.value && citiesList.value.length === 0
);
// watch(() => newDataRow.value.city, (cityName) => {
//   const city = citiesList.value.find(c => c.name === cityName);
//   newDataRow.value.pincode = city ? city.postalCode : "";
// });

const protocolItems = ref([
  { name: 'FTP', value: 'FTP' },
  { name: 'SFTP', value: 'SFTP' },
  // { name: 'FTPGET', value: 'FTPGET' },
  // { name: 'SFTPGET', value: 'SFTPGET' },
  { name: 'HTTP', value: 'HTTP' },
  { name: 'AS2', value: 'AS2' },
  
  // { name: 'JMS II', value: 'JMS II' },
  // { name: 'MQ', value: 'MQ' },
  // { name: 'EMAIL', value: 'EMAIL' },
  // { name: 'FILE', value: 'FILE' },
])
// const protocolItemsAS2 = ref([
//   { name: 'HTTP', value: 'HTTP' },
//   { name: 'HTTPS', value: 'HTTPS' },
// ])
const encryptionAlgorithmItems = ref([
  { name: 'AES with 128-bit key', value: 'AES with 128-bit key' },
  { name: 'AES with 192-bit key', value: 'AES with 192-bit key' },
  { name: 'AES with 256-bit key', value: 'AES with 256-bit key' },
  { name: 'Triple DES', value: 'Triple DES' },
])
const signAlgorithmItems = ref([
  {name: 'SHA1withRSA (legacy)', value: 'SHA1withRSA (legacy)'},
  {name: 'SHA224withRSA', value: 'SHA224withRSA'},
  {name: 'SHA256withRSA (commonly used)', value: 'SHA256withRSA (commonly used)'},
  {name: 'SHA384withRSA', value: 'SHA384withRSA'},
  {name: 'SHA512withRSA (high security)', value: 'SHA512withRSA (high security)'},
  {name: 'NA', value:'NA'}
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
const routeFormatOptions = [
  { name: 'X12 EDI', value: 'X12 EDI', subField: { label: 'X12 Version' } },
  { name: 'JSON', value: 'JSON' },
  { name: 'XML', value: 'XML' },
  { name: 'CSV', value: 'CSV' },
  { name: 'Flat File', value: 'Flat File' },
  { name: 'EDIFACT', value: 'EDIFACT' },
  { name: 'Other', value: 'Other' },
]
const x12Versions = ['3010', '3020', '3030', '3040', '3050', '3060', '3070', '4010', '4020', '4030', '4040', '4050', '4060', '5010', '5020', '5030', '5040', '5050', '6010', '6020', '6030', '6040', '6050', '7010', '7020', '8010']
const formatSubField = (value) => routeFormatOptions.find((item) => item.value === value)?.subField || null
const sourceFormatSubField = computed(() => formatSubField(newDataRow.value?.sourceFormat))
const targetFormatSubField = computed(() => formatSubField(newDataRow.value?.targetFormat))
const messageTypes = ref([
  { name: 'X12', value: 'X12' },
  { name: 'EDIFACT', value: 'EDIFACT' },
  { name: 'CSV', value: 'CSV' },
  { name: 'XML', value: 'XML' },
  { name: 'JSON', value: 'JSON' },
  { name: 'Flat File', value: 'Flat File' },
  { name: 'PDF', value: 'PDF' },
]);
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
]);
const OrganizationNames = ref([
  { name: 'Archents', value: 'archents_IARC056' },
  { name: 'Aciana', value: 'aciana_IARC123' },
  { name: 'Global organization', value: 'global_1234'},
  { name: 'STG Logistics', value: 'STGLogistics'},
  { name: 'RXO', value: 'rxo'},
  { name: 'LTL', value: 'ltl'},
]);
watch(() => newDataRow.value.OrganizationName, (newVal) => {
  // eslint-disable-next-line no-debugger
debugger;
  const selectedOrg = OrganizationNames.value.find(org => org.name === newVal);
  newDataRow.value.organizationId = selectedOrg ? selectedOrg.value : '';
});
const encryptionAlgorithmMap = {
  'AES with 128-bit key': 'AES128_CBC',
  'AES with 192-bit key': 'AES192_CBC',
  'AES with 256-bit key': 'AES256_CBC',
  'Triple DES': 'DES_EDE3_CBC',
};
const signAlgorithmMap = {
  'SHA1withRSA (legacy)':'SHA1withRSA',
  'SHA224withRSA':'SHA224withRSA',
  'SHA256withRSA (commonly used)':'SHA256withRSA',
  'SHA384withRSA':'SHA384withRSA',
  'SHA512withRSA (high security)':'SHA512withRSA',
  'NA':'NA'
};

const transformedScreensData = ref({});
const handleScreensUpdate = (screensData) => {
  transformedScreensData.value = screensData; // save it
  console.log('Screens Data received from child:', transformedScreensData.value);
};
const saveNewData = () => {
  // Prevent multiple submissions (handled locally)
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  // After each save click, require a field change before allowing another save
  isDirty.value = false;
  
   // eslint-disable-next-line no-debugger
debugger;
  console.log(newDataRow.value,'dddddddddddddddd')
  console.log('newDataRow.value.screens:', JSON.parse(JSON.stringify(newDataRow.value)).screens);
  if(route.value.path === RECEIVE_PROCESS_PATH){
    // Check for handleNoSpaces errors - prevent save if any field has space validation error
    const fieldsWithNoSpaces = ['url', 'port', 'basePath', 'userName'];
    const hasNoSpacesError = fieldsWithNoSpaces.some(field => {
      return errors.value[field] === "No space allowed at beginning or end";
    });
    
    if (hasNoSpacesError) {
      isSubmitting.value = false;
      return; // Prevent save if any handleNoSpaces error exists
    }
  }
  
  // AS2 Level validation
  if (newDataRow.value.protocolType === 'AS2' && !newDataRow.value.as2Level) {
    // alert('Please select AS2 Level');
    errors.value.as2Level = true; // optional if you have field-level error display
    // Also validate PartnerName and filePattern when AS2 Level is not selected
    if (!newDataRow.value.PartnerName?.trim()) {
      errors.value.PartnerName = true;
    }
    if (!newDataRow.value.filePattern?.trim()) {
      errors.value.filePattern = true;
    }
    isSubmitting.value = false;
    return;
  }
  if(route.value.path === RECEIVE_PROCESS_PATH ){
    const existingConnection = connectionList.value.some(
    (partner) =>
      partner.trim().toLowerCase() === newDataRow.value.PartnerName.trim().toLowerCase()
  );

 if (existingConnection) {
  // 👇 Set a field-level error for PartnerName instead of showing toast
  localFieldErrors.PartnerName = "Connection name already exists. Please enter a different name.";
  isSubmitting.value = false;
  return;
} else {
  // 👇 Clear the field error when it's valid
  localFieldErrors.PartnerName = "";
}
}

  if (validateForm()) {
         let formattedPhone = newDataRow.value.phoneNumber?.trim();
      if (selectedCountryCode.value?.code && formattedPhone) {
        // Add prefix if not already added
        if (!formattedPhone.startsWith(selectedCountryCode.value.code)) {
          formattedPhone = `${selectedCountryCode.value.code} ${formattedPhone}`;
        }
      }
      if(route.value.path === RECEIVE_PROCESS_PATH || route.value.path === SPLIT_PROCESS_PATH || route.value.path === SEND_PROCESS_PATH || route.value.path === ROUTE_PROCESS_PATH){
        newDataRow.value.organizationId = userInfoString.organizationId;
      }

      const transformedData = transformedScreensData.value;
      const screens = transformedData;
        const mappedEncryptionAlgorithm = encryptionAlgorithmMap[newDataRow.value.encryptionAlgorithm] || '';
        const mappedSignAlgorithm = signAlgorithmMap[newDataRow.value.signAlgorithm] || '';
      if (route.value.path === REGISTER_USER_PATH) {
        // Trigger validation before checking errors
        if (newDataRow.value.email) {
          validateEmail();
        }
        if (newDataRow.value.password) {
          validatePassword();
        }
        // Check for email validation error - prevent save if email is invalid
        if (errors.value.email && typeof errors.value.email === 'string' || errors.value.password && typeof errors.value.password === 'string') {
          isSubmitting.value = false;
          return; // Prevent save if email validation error exists
        }
        // Check if at least one access type is selected
        const allScreensHaveAccess = Object.values(accessValues.value).every((access) => {
          if (typeof access === 'object') {
            return Object.values(access).some((val) => val !== '' && val.length > 0);
          } else {
            return access !== '' && access.length > 0;
          }
        });
        if (!allScreensHaveAccess) {
          alert('Please select at least one access for each screen');
          isSubmitting.value = false;
          return;
        }
        // if (Object.values(accessValues.value).every((access) => access.length === 0)) {
        //   alert('Please select at least one access type');
        //   return;
        // }
        const allNA = Object.values(accessValues.value).every(access => {
          if (typeof access === 'object') {
            return Object.values(access).every(val => val === 'NA');
          } else {
            return access === 'NA';
          }
        });
        if (allNA) {
          // errors.value.screens = "Please select at least one non-NA access type";
          alert('Please select at least one non-NA access type')
          isSubmitting.value = false;
          return;
        }
        // const phoneNumber = newDataRow.value.phoneNumber.replace("+91 +91", "+91");
        newDataRow.value.mdnRequired = !!newDataRow.value.mdnRequired;

        emit('save', { ...newDataRow.value,phoneNumber: formattedPhone, screens });
        // Allow user to modify fields and save again after parent handles result
        isSubmitting.value = false;
      } else {
        emit('save', { ...newDataRow.value,phoneNumber: formattedPhone,encryptionAlgorithm: mappedEncryptionAlgorithm, signAlgorithm: mappedSignAlgorithm });
        // Allow user to modify fields and save again after parent handles result
        isSubmitting.value = false;
      }
      //  route.value.path === REGISTER_USER_PATH ? useUsersStore().addNewData( {id:6, ...newDataRow.value }) 
      // : route.value.path === PARTNERS_PATH ? usePartnersStore().addNewData( {id:6, ...newDataRow.value }) 
      // emit('save', { ...newDataRow.value });
      // closeModalAdd();
    } else {
      // validateForm() returned false
      isSubmitting.value = false;
    }
}

// const transformData = () => {
//   const transformedScreens = {};
//   Object.keys(accessValues.value).forEach((screen) => {
//     if (screen.includes('.')) {
//       const [parentScreen, subScreen] = screen.split('.');
//       if (!transformedScreens[parentScreen]) {
//         transformedScreens[parentScreen] = {};
//       }
//       transformedScreens[parentScreen][subScreen] = accessValues.value[screen].join(',');
//     } else {
//       transformedScreens[screen] = accessValues.value[screen].join(',');
//     }
//   });
//   return { screens: transformedScreens };
// };
// const transformFn = ref(null); // to store function from child

// const handleScreensUpdate = (fn) => {
//   transformFn.value = fn; // save reference to transformData
// };


const closeModalAdd = () => {
  isSubmitting.value = false;
  isDirty.value = true;
  emit('close');
  
  resetForm();

  // Clear form fields
  Object.keys(newDataRow.value).forEach(key => {
    newDataRow.value[key] = '';
  });

  // Clear parent fieldErrors through emit
  Object.keys(localFieldErrors).forEach((key) => {
    emit("clearFieldError", key);   // 🔥 resets parent immediately
  });

  // Clear local errors
  Object.keys(localFieldErrors).forEach((key) => {
    localFieldErrors[key] = false;
  });
};

// Mark form as dirty whenever any field in newDataRow changes.
// This enables the Save button only after the user edits something
// following a previous save attempt or error.
watch(
  () => newDataRow.value,
  () => {
    isDirty.value = true;
  },
  { deep: true }
);

const resetForm = () => {
  Object.entries(errors.value).forEach(([key]) => {
    errors.value[key] = false
  });
}
const validateForm = () => {
  // let isValid = true;
  for (const key in newDataRow.value) {
    if (route.value.path === RECEIVE_PROCESS_PATH) {
      if (newDataRow.value.protocolType === 'AS2') {
        if (Reflect.has(newDataRow.value, key)) {
          if (newDataRow.value.as2Level === 'partner') {
            if ( //AS2 validation
              key !== 'url' &&
              key !== 'port' &&
              key !== 'inboundDirectory' &&
              key !== 'outboundDirectory' &&
              key !== 'userName' &&
              key !== 'password' &&
              key !== 'organizationId' && 
              key !== 'basePath' &&
              key !== 'httpHost' &&
              // key !== 'mdnRequired' &&
              key !== 'as2Port' &&
              key !== 'privateKey' &&
              key !== 'orgPrivateCertPath' &&
              key !== 'orgPublicCertPath' &&
              key !== 'partner_GSId' &&
              key !== 'linkedPartnerName' &&
              key!== 'OrganizationName'
            ) {
              // errors.value[key] = newDataRow.value[key].trim() === '';
              // isValid = isValid && !errors.value[key];
              errors.value[key] = newDataRow.value[key]==='';
            }
          } else if (newDataRow.value.as2Level === 'organization') {
            // Exclude these fields for organization level
            if (
              key !== 'url' &&
              key !== 'port' &&
              key !== 'inboundDirectory' &&
              key !== 'outboundDirectory' &&
              key !== 'userName' &&
              key !== 'password' &&
              key !== 'organizationId' &&
              key !== 'basePath' &&
              key !== 'httpHost' &&
              // key !== 'mdnRequired' &&
              key !== 'partnerCertPath' &&
              key !== 'partner_GSId' &&
              key !== 'linkedPartnerName'
            ) {
              errors.value[key] = newDataRow.value[key] === '';
            }
          }
        }
      }else if (newDataRow.value.protocolType === 'FILE') {
        if (Reflect.has(newDataRow.value, key)) {
          if ( // File Validations
            key !== 'as2Url' &&
            key !== 'as2Id' &&
            key !== 'as2Level' &&
            key !== 'as2Host' &&
            key !== 'as2Port' &&
            key !== 'as2Protocol' &&
            key !== 'url' &&
            key !== 'port' &&
            key !== 'userName' &&
            key !== 'password' &&
            key !== 'organizationId' &&
            key !== 'as2Identifier' &&
            key !== 'encryptionAlgorithm' &&
            key!== 'partnerCertPath' &&
            key !== 'mdnRequired' &&
            key !== 'signAlgorithm' &&
            key !== 'orgPrivateCertPath' &&
            key !== 'orgPublicCertPath' &&
            key !== 'partner_GSId' &&
            key !== 'linkedPartnerName'
          ) {
            // errors.value[key] = newDataRow.value[key].trim() === '';
            // isValid = isValid && !errors.value[key];
            // console.log(isValid)
            errors.value[key] = newDataRow.value[key]==='';
          }
        }

      }else if (newDataRow.value.protocolType === 'HTTP') {
        if (Reflect.has(newDataRow.value, key)) {
          if ( // HTTP Validations
          key !== 'as2Url' &&
            key !== 'as2Id' &&
            key !== 'as2Level' &&
            key !== 'as2Host' &&
            key !== 'as2Port' &&
            key !== 'as2Protocol' &&
            key !== 'url' &&
            key !== 'inboundDirectory' &&
            key !== 'outboundDirectory' &&
            // key !== 'basePath' &&
            key !== 'preSplit' && 
            key !== 'postSplit' && 
            key !== 'preRoute' && 
            key !== 'postRoute' && 
            key !== 'preSend' && 
            key !== 'postSend' && 
            key !== 'filePattern' &&
            key !== 'organizationId' &&
            key !== 'as2Identifier' &&
            key !== 'encryptionAlgorithm' &&
            key !== 'partnerCertPath' &&
            key !== 'mdnRequired' &&
            key !== 'signAlgorithm' &&
            key !== 'orgPrivateCertPath' &&
            key !== 'orgPublicCertPath' &&
            key !== 'partner_GSId' &&
            key !== 'linkedPartnerName' &&
            key!== 'OrganizationName'
          ) {
            errors.value[key] = newDataRow.value[key]==='';
          }
        }

      }else {
        if (Reflect.has(newDataRow.value, key)) {
          if (
            key !== 'as2Url' &&
            key !== 'as2Id' &&
            key !== 'as2Host' &&
            key !== 'as2Level' &&
            key !== 'as2Port' &&
            key !== 'as2Protocol' &&
            key !== 'as2Identifier' &&
            key !== 'encryptionAlgorithm' &&
            key!== 'partnerCertPath' &&
            key !== 'mdnRequired' &&
            key !== 'signAlgorithm' &&
            // key !== 'url' &&
            // key !== 'inboundDirectory' &&
            // key !== 'outboundDirectory' &&
            key !== 'basePath' &&
            key !== 'httpHost' && 
            key !== 'preSplit' && 
            key !== 'postSplit' && 
            key !== 'preRoute' && 
            key !== 'postRoute' && 
            key !== 'preSend' && 
            key !== 'postSend' && 
            key !== 'filePattern' &&
            key !== 'organizationId' &&
            key !== 'orgPrivateCertPath' && 
            key !== 'orgPublicCertPath' &&
            key !== 'partner_GSId' &&
            key !== 'linkedPartnerName' &&
             key!== 'OrganizationName'
          ) {
            // errors.value[key] = newDataRow.value[key].trim() === '';
            // isValid = isValid && !errors.value[key];
            errors.value[key] = newDataRow.value[key]==='';
          }
        }
      }
    }
    // else if(route.value.path === SPLIT_PROCESS_PATH || route.value.path === SEND_PROCESS_PATH){
    //   if (newDataRow.value.messageType === 'CSV' ||newDataRow.value.messageType === 'EDIFACT'
    //       ||newDataRow.value.messageType === 'XML' || newDataRow.value.messageType === 'JSON' || 
    //           newDataRow.value.messageType === 'Flat File') {
    //     if (Reflect.has(newDataRow.value, key)) {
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
    //         // errors.value[key] = newDataRow.value[key].trim() === '';
    //         // isValid = isValid && !errors.value[key];
    //         errors.value[key] = newDataRow.value[key]==='';
    //       }
    //     }
    //   }else {
    //   if (Reflect.has(newDataRow.value, key)) {
    //     if (
    //       key !== 'preSplit' &&
    //       key !== 'postSplit' &&
    //       key !== 'preRoute' &&
    //       key !== 'postRoute' &&
    //       key !== 'preSend' &&
    //       key !== 'postSend' &&
    //       key !== 'filePattern'
    //     ) {
    //       // errors.value[key] = newDataRow.value[key].trim() === '';
    //       // isValid = isValid && !errors.value[key];
    //       errors.value[key] = newDataRow.value[key]==='';
    //     }
    //   }
    // }
    // }
    else {
      if (Reflect.has(newDataRow.value, key)) {
        if (
          key !== 'preSplit' &&
          key !== 'postSplit' &&
          key !== 'preRoute' &&
          key !== 'postRoute' &&
          key !== 'preSend' &&
          key !== 'postSend' &&
          key !== 'filePattern' &&
          key !== 'sourceX12Version' &&
          key !== 'targetX12Version' &&
          key !== 'organizationId' &&
          key!== 'address' &&
          key !== 'country' && 
          key!== 'city' &&
          key!== 'state' &&
          key!== 'landmark' &&
          key!=='pincode'
        ) {
          // errors.value[key] = newDataRow.value[key].trim() === '';
          // isValid = isValid && !errors.value[key];
          errors.value[key] = newDataRow.value[key]==='';
        }
      }
    }
  }
  
  if (route.value.path === ROUTE_PROCESS_PATH) {
    const sourceNeedsVersion = !!formatSubField(newDataRow.value.sourceFormat)
    const targetNeedsVersion = !!formatSubField(newDataRow.value.targetFormat)
    if (!sourceNeedsVersion) newDataRow.value.sourceX12Version = ''
    if (!targetNeedsVersion) newDataRow.value.targetX12Version = ''
    errors.value.sourceX12Version = sourceNeedsVersion && !newDataRow.value.sourceX12Version
    errors.value.targetX12Version = targetNeedsVersion && !newDataRow.value.targetX12Version
  }

  // Phone number validation for Partners and Users
  if (route.value.path === PARTNERS_PATH || route.value.path === REGISTER_USER_PATH) {
    const digits = getRawDigits();
    if (!digits) {
      errors.value.phoneNumber = "Please enter contact number";
    } else {
      validatePhoneNumber();
    }
  }
  
  const errorValues = Object.values(errors.value);
  return !errorValues.includes(true) && !errorValues.some(v => typeof v === 'string' && v !== '');
  // return isValid;
}
watch(() => newDataRow.value.protocolType, (newValue, oldValue) => {
  if (newValue !== oldValue) {
    // Reset error messages when protocolType changes
    resetForm();
    resetValues();
  }
});
const resetValues = () => {
  for (const key in newDataRow.value) {
    if (key !== 'protocolType' && key !== 'filePattern' && key !== 'PartnerName') {
      newDataRow.value[key] = '';
    }
  }
};
const roles = {
  Admin: {
    screens: [
      { name: 'Dashboard', value: 'dashboard', screenAccesibility: ['Read','Write','NA'],
       access: ['Read','Write']
        },
      { name: 'Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
       access: ['Read','Write','Delete','Import','Export','CreateNew']
        },
      {
        name: 'Processes',
        value: 'processes',
        subScreens: [
          { name: 'Source', value: 'source', screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
          access: ['Read','Write','Delete','Import','Export','CreateNew']
         },
          { name: 'Manipulate', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew']
           },
          { name: 'Translate', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
        },
          { name: 'Destination', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
          },
        ],
      },
      {
        name: 'Documents',
        value: 'documents',
        subScreens: [
          { name: 'Show Documents', value: 'showDocuments', screenAccesibility: ['Read','Write','Delete','Download','Reprocess','Export','NA'],
          access: ['Read','Write','Delete','Download','Reprocess','Export',]
         }
        ],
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
      // { name: 'Users', value: 'users',
      // subScreens: [
      //     { name: 'All Users', value: 'all-users',screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      //      access: ['Read','Write','Delete','CreateNew',]
      //      },
      //     { name: 'Roles', value: 'roles',screenAccesibility: ['Read','Write','NA'],
      //      access: ['Read', 'Write']
      //      }
      //   ],
      // },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read','Write','Delete','CreateNew']
     },
      { name: 'Incidents', value: 'incidents', screenAccesibility: ['Read','Write','NA'],
      access: ['Read', 'Write']
     },
      { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read','Download','NA'],
       access: ['Read', 'Download']
       },

    ],
  },
  Developer: {
    screens: [
      { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['Read'] },
      { name: 'Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
      {
        name: 'Processes',
        value: 'processes',
        subScreens: [
          { name: 'Source', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Manipulate', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Translate', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Destination', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
        ],
      },
      {
        name: 'Documents',
        value: 'documents',
        subScreens: [
          { name: 'Show Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Delete','Download','Reprocess','Export','NA'], access: ['Read', 'Write','Reprocess','Download'] }
        ],
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] }
        ],
      },
      // { name: 'Users', value: 'users',
      // subScreens: [
      //     { name: 'All Users', value: 'all-users',screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      //      access: ['Read', 'Write']
      //      },
      //     { name: 'Roles', value: 'roles',screenAccesibility: ['Read','Write','NA'],
      //      access: ['Read', 'Write']
      //      }
      //   ],
      // },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read', 'Write']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      { name: 'UserGuide', value: 'userguide', screenAccesibility: ['Read','Download','NA'],access: ['Read'] },
    ],
  },
  BA: {
    screens: [
    { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['NA'] },
      { name: 'Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
      {
        name: 'Processes',
        value: 'processes',
        subScreens: [
          { name: 'Source', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Manipulate', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Translate', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Destination', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
        ],
      },
      {
        name: 'Documents',
        value: 'documents',
        subScreens: [
          { name: 'Show Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Delete','Download','Reprocess','Export','NA'], access: ['Read', 'Write','Reprocess','Download'] }
        ],
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read','Write'] },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'], access: ['Read','Write'] }
        ],
      },
      // { name: 'Users', value: 'users',
      // subScreens: [
      //     { name: 'All Users', value: 'all-users',screenAccesibility: ['Read','Write','CreateNew','Delete','NA'],
      //      access: ['Read', 'Write']
      //      },
      //     { name: 'Roles', value: 'roles',screenAccesibility: ['Read','Write','NA'],
      //      access: ['Read', 'Write']
      //      }
      //   ],
      // },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read', 'Write']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read','download','NA'], access: ['Read'] },
    ],
  },
  SupportRole: {
    screens: [
    { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['Read'] },
      { name: 'Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
      {
        name: 'Processes',
        value: 'processes',
        subScreens: [
          { name: 'Source', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Manipulate', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Translate', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Destination', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
        ],
      },
      {
        name: 'Documents',
        value: 'documents',
        subScreens: [
          { name: 'Show Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Delete','Download','Reprocess','Export','NA'], access: ['Read', 'Write','Reprocess','Download'] }
        ],
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] },
          { name: 'Customer Reports', value: 'customerReport', screenAccesibility: ['Read','Write','NA'], access: ['Read'] }
        ],
      },
      // { name: 'Users', value: 'users',
      // subScreens: [
      //     { name: 'All Users', value: 'all-users',screenAccesibility: ['Read','Write','CreateNew','Delete','NA'],
      //      access: ['Read', 'Write']
      //      },
      //     { name: 'Roles', value: 'roles',screenAccesibility: ['Read','Write','NA'],
      //      access: ['Read', 'Write']
      //      }
      //   ],
      // },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read', 'Write']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read','download','NA'], access: ['Read'] },
    ],
  },
};
// const selectedRoleType = ref(newDataRow.value.roleType)

const selectedRole = computed(() => {
  const role = roles[newDataRow.value.roleType] || null;
  console.log("Computed selectedRole:", role);
  // Return the roles data in the desired format
  return role ? {
    roleType: newDataRow.value.roleType,
    screens: role.screens,
  } : null;
});

const accessValues = ref({});

// Initialize accessValues with default values from the roles array
const initializeAccessValues = () => {
  if (selectedRole.value && selectedRole.value.screens) {
  const accessValuesObj = {};
  selectedRole.value.screens.forEach(screen => {
    if (!screen.subScreens) {
      accessValuesObj[screen.value] = screen.access;
    } else {
      screen.subScreens.forEach(subScreen => {
        accessValuesObj[`${screen.value}.${subScreen.value}`] = subScreen.access;
      });
    }
  });
  accessValues.value = accessValuesObj;
}
};

// Call initializeAccessValues when the selectedRole changes
watch(() => selectedRole.value, () => {
  initializeAccessValues();
});
// const handleCheckboxChange = (event, screenValue, subScreenValue, accessType) => {
//   const isNA = accessType === 'NA';
//   const isChecked = event.target.checked;
//   const existingAccess = subScreenValue 
//     ? accessValues.value[`${screenValue}.${subScreenValue}`] 
//     : accessValues.value[screenValue];

//   if (isNA && isChecked) {
//     // Uncheck all other checkboxes for this screen
//     const newAccess = [accessType];
//     subScreenValue 
//       ? accessValues.value[`${screenValue}.${subScreenValue}`] = newAccess 
//       : accessValues.value[screenValue] = newAccess;
//   } else if (!isNA && isChecked) {
//     // Uncheck the "NA" checkbox if it's checked
//     if (existingAccess.includes('NA')) {
//       const newAccess = existingAccess.filter(val => val !== 'NA');
//       if (!newAccess.includes(accessType)) {
//         newAccess.push(accessType);
//       }
//       subScreenValue 
//         ? accessValues.value[`${screenValue}.${subScreenValue}`] = newAccess 
//         : accessValues.value[screenValue] = newAccess;
//     } else {
//       const newAccess = existingAccess.includes(accessType) 
//         ? existingAccess 
//         : [...existingAccess, accessType];
//       subScreenValue 
//         ? accessValues.value[`${screenValue}.${subScreenValue}`] = newAccess 
//         : accessValues.value[screenValue] = newAccess;
//     }
//   } else if (isNA && !isChecked) {
//     // Do nothing
//   } else if (!isNA && !isChecked) {
//     // Remove the accessType from the existing array
//     const newAccess = existingAccess.filter(val => val !== accessType);
//     subScreenValue 
//       ? accessValues.value[`${screenValue}.${subScreenValue}`] = newAccess 
//       : accessValues.value[screenValue] = newAccess;
//   }
// };

const validateEmail = () => {
  const emailValue = newDataRow.value.email?.trim();
  const emailPattern = /^[a-zA-Z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,}$/;

  // 1️⃣ Empty check - don't show error while typing, only clear errors
  if (!emailValue) {
    errors.value.email = false;
    return;
  }

  // 2️⃣ Syntax validation
  if (!emailPattern.test(emailValue)) {
    errors.value.email = 'Invalid email';
    return;
  }
  // 3️⃣ If valid
  errors.value.email = false;
  emit('clearFieldError', 'email');
};
const preventPrefixDelete = (e) => {
  const country = selectedCountryCode.value;
  if (!country) return;

  const prefix = country.code + " ";
  const input = e.target;

  const { selectionStart, selectionEnd } = input;
  const hasSelection = selectionEnd > selectionStart;
  const key = e.key;

  if (key !== "Backspace" && key !== "Delete") return;

  // 1️⃣ If user selected some text
  if (hasSelection) {
    // Selection only inside prefix → block delete completely
    if (
      selectionStart < prefix.length &&
      selectionEnd <= prefix.length
    ) {
      e.preventDefault();
      return;
    }

    // Selection includes any part after the prefix (even whole value) →
    // clear ONLY the number and keep prefix
    if (selectionEnd > prefix.length) {
      e.preventDefault();
      input.value = prefix;
      newDataRow.value.phoneNumber = prefix;

      // place caret at end of prefix
      input.setSelectionRange(prefix.length, prefix.length);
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


const getRawDigits = () => {
  if (!selectedCountryCode.value) return "";
  const prefix = selectedCountryCode.value.code + " ";
  return newDataRow.value.phoneNumber.replace(prefix, "").replace(/\D/g, "");
};


const validatePhoneNumber = () => {
  const country = selectedCountryCode.value;
  if (!country) return;

  const digits = getRawDigits();

  if (!digits) {
    errors.value.phoneNumber = "Please enter contact number";
    return;
  }

  // Country-specific rules - check BEFORE libphonenumber validation
  if (country.iso === "IN" && !/^[6-9]\d{9}$/.test(digits)) {
    errors.value.phoneNumber = "Indian mobile numbers must start with 6–9";
    return;
  }

  if (country.iso === "US" && !/^[2-9]\d{9}$/.test(digits)) {
    errors.value.phoneNumber = "US phone numbers cannot start with 0 or 1";
    return;
  }

  // libphonenumber validation
  const phoneNumber = parsePhoneNumberFromString(country.code + digits, country.iso);
  if (!phoneNumber?.isValid()) {
    errors.value.phoneNumber = "Please enter a valid contact number";
    return;
  }

  errors.value.phoneNumber = false;
};


const onPhoneInput = (e) => {
  const country = selectedCountryCode.value;

  // If no country selected → do nothing
  if (!country) return;

  const prefix = country.code + " ";
  const value = e.target.value;

  // 1️⃣ If user removed everything including prefix
  if (value.trim() === "" || value.length < prefix.length) {
    // remove prefix + country
    selectedCountryCode.value = null;
    newDataRow.value.phoneNumber = "";
    errors.value.phoneNumber = false;
    return;
  }

  // 2️⃣ Keep prefix always
  if (!value.startsWith(prefix)) {
    e.target.value = prefix + value.replace(/\D/g, "");
  } else {
    const digits = value.slice(prefix.length).replace(/\D/g, "");
    e.target.value = prefix + digits;
  }

  newDataRow.value.phoneNumber = e.target.value;

  // 3️⃣ restrict max length
  const digits = getRawDigits();
  if (digits.length > country.maxLength) {
    newDataRow.value.phoneNumber = prefix + digits.slice(0, country.maxLength);
  }

  validatePhoneNumber();
};

 // India
// const searchText = ref('')
const countryCodes = [
  { name: 'India', iso: 'IN', code: '+91', maxLength: 10,flag: require('@/assets/newIcons/india.png') },
  { name: 'United States', iso: 'US', code: '+1', maxLength: 10,flag: require('@/assets/newIcons/US.png') },
  { name: 'United Kingdom', iso: 'GB', code: '+44', maxLength: 10,flag: require('@/assets/newIcons/UK.png') },
  { name: 'China', iso: 'CN', code: '+86', maxLength: 11,flag: require('@/assets/newIcons/china.png') },
  { name: 'Germany', iso: 'DE', code: '+49', maxLength: 11,flag: require('@/assets/newIcons/germany.png') },
  { name: 'Canada', iso: 'CA', code: '+1', maxLength: 10,flag: require('@/assets/newIcons/canada.png') },
];

const numbers = [
  { num: '1234567890', country: 'IN' },
  { num: '4155552671', country: 'US' },
  { num: '07123456789', country: 'GB' },
  { num: '13800138000', country: 'CN' },
  { num: '15123456789', country: 'DE' },
];

numbers.forEach(({num, country}) => {
  const phoneNumber = parsePhoneNumberFromString(num, country);
  if (phoneNumber && phoneNumber.isValid()) {
    console.log(country, num, phoneNumber.getType()); // MOBILE, FIXED_LINE, etc.
  } else {
    console.log(country, num, 'invalid');
  }
});

const showDropdown = ref(false);

const selectedCountryCode = ref({
  name: 'United States',
  iso: 'US',
  code: '+1',
  maxLength: 10,
  flag: require('@/assets/newIcons/US.png')
});

// PLACEHOLDERS (XXXXX)
// const phonePlaceholder = ref("X".repeat(selectedCountryCode.value.maxLength));
const pincodePlaceholder = ref("X".repeat(5));   



const selectCountry = (country) => {
  selectedCountryCode.value = country;

  // placeholder like WhatsApp (just digits)
  phonePlaceholder.value = "X".repeat(country.maxLength);

  // Reset phone input with new country code + space
  newDataRow.value.phoneNumber = country.code + " ";

  showDropdown.value = false;
};
const validatePassword = () => {
  // Pattern allows all special characters (any non-alphanumeric character)
  // Requires: at least 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special character
  const pattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
  // show error message on empty password fields
  //   if (!editedItem.value.password || editedItem.value.password.trim() === '') {
  //   errors.value.password = 'Please enter password';
  // }else
   if (newDataRow.value.password && !pattern.test(newDataRow.value.password)) {
    errors.value.password = 'Password must contain at least 8 characters, including one uppercase letter, one lowercase letter, one number, and one special character.';
  }else {
    errors.value.password = false;
  }
};
// const validatePassword = () => {
//   // No validation needed — clear any previous error if present
//   errors.value.password = false;
// };

const validatePort = () => {
  const pattern = /^[0-9]+$/;
  if (newDataRow.value.port && !pattern.test(newDataRow.value.port)) {
    errors.value.port = 'Port must contain only numbers';
  } else {
    errors.value.port = false;
  }
};

const handleKeyPress = (event) => {
  const char = String.fromCharCode(event.charCode);
  if (!/\d/.test(char)) {
    event.preventDefault();
  }
};

// Handle switching between AS2 partner / organization level
// and keep each level's values separate (no leakage of common fields)
const handleAs2LevelChange = (level) => {
  // Because v-model updates before @change, we infer the level we're LEAVING
  // from the target level: if we're going to 'partner', we are leaving 'organization', and vice versa.
  const leavingLevel = level === 'partner' ? 'organization' : 'partner';

  // Cache current values into the level we're leaving
  if (leavingLevel === 'partner') {
    as2PartnerState.as2Url = newDataRow.value.as2Url || '';
    as2PartnerState.as2Identifier = newDataRow.value.as2Identifier || '';
    as2PartnerState.partnerCertPath = newDataRow.value.partnerCertPath || '';
    as2PartnerState.encryptionAlgorithm = newDataRow.value.encryptionAlgorithm || '';
    as2PartnerState.signAlgorithm = newDataRow.value.signAlgorithm || '';
    as2PartnerState.mdnRequired = newDataRow.value.mdnRequired || '';
    as2PartnerState.password = newDataRow.value.password || '';
  } else if (leavingLevel === 'organization') {
    as2OrgState.as2Url = newDataRow.value.as2Url || '';
    as2OrgState.as2Identifier = newDataRow.value.as2Identifier || '';
    as2OrgState.as2Port = newDataRow.value.as2Port || '';
    as2OrgState.orgPrivateCertPath = newDataRow.value.orgPrivateCertPath || '';
    as2OrgState.orgPublicCertPath = newDataRow.value.orgPublicCertPath || '';
    as2OrgState.encryptionAlgorithm = newDataRow.value.encryptionAlgorithm || '';
    as2OrgState.signAlgorithm = newDataRow.value.signAlgorithm || '';
    as2OrgState.mdnRequired = newDataRow.value.mdnRequired || '';
    as2OrgState.password = newDataRow.value.password || '';
  }

  newDataRow.value.as2Level = level;

  const as2ErrorKeys = [
    'as2Level',
    'as2Url',
    'as2Identifier',
    'as2Port',
    'partnerCertPath',
    'orgPrivateCertPath',
    'orgPublicCertPath',
    'encryptionAlgorithm',
    'signAlgorithm',
    'mdnRequired',
  ];

  as2ErrorKeys.forEach((key) => {
    if (Reflect.has(errors.value, key)) {
      errors.value[key] = false;
    }
  });
  // Restore cached values for the selected level so each level keeps its own data
  if (level === 'partner') {
    newDataRow.value.as2Url = as2PartnerState.as2Url || '';
    newDataRow.value.as2Identifier = as2PartnerState.as2Identifier || '';
    newDataRow.value.partnerCertPath = as2PartnerState.partnerCertPath || '';
    newDataRow.value.encryptionAlgorithm = as2PartnerState.encryptionAlgorithm || '';
    newDataRow.value.signAlgorithm = as2PartnerState.signAlgorithm || '';
    newDataRow.value.mdnRequired = as2PartnerState.mdnRequired || '';
    newDataRow.value.password = as2PartnerState.password || '';

    // Clear org-only fields when on partner level
    newDataRow.value.as2Port = '';
    newDataRow.value.orgPrivateCertPath = '';
    newDataRow.value.orgPublicCertPath = '';
  } else if (level === 'organization') {
    newDataRow.value.as2Url = as2OrgState.as2Url || '';
    newDataRow.value.as2Identifier = as2OrgState.as2Identifier || '';
    newDataRow.value.as2Port = as2OrgState.as2Port || '';
    newDataRow.value.orgPrivateCertPath = as2OrgState.orgPrivateCertPath || '';
    newDataRow.value.orgPublicCertPath = as2OrgState.orgPublicCertPath || '';
    newDataRow.value.encryptionAlgorithm = as2OrgState.encryptionAlgorithm || '';
    newDataRow.value.signAlgorithm = as2OrgState.signAlgorithm || '';
    newDataRow.value.mdnRequired = as2OrgState.mdnRequired || '';
    newDataRow.value.password = as2OrgState.password || '';

    // Clear partner-only fields when on organization level
    newDataRow.value.partnerCertPath = '';
  }
};
// const validatePartnerName = () => {
//   const name = newDataRow.value.PartnerName;
//   if (!partnerList.value.includes(name)) {
//     errors.value.PartnerName = true;
//     return false;
//   }
//   errors.value.PartnerName = false;
//   return true;
// };
const selectProtocol = (protocol) => {
  newDataRow.value.protocolType = protocol; // ✅ use .value here
  errors.value.protocolType = false;
  
  // Auto-set partner level for non-super admin when AS2 is selected
  if (protocol === 'AS2' && !isSuperAdmin.value) {
    newDataRow.value.as2Level = 'partner';
    errors.value.as2Level = false;
  } else if (protocol !== 'AS2') {
    // Reset as2Level when switching away from AS2
    newDataRow.value.as2Level = '';
  }
};
const selectMessageType = (type) => {
  newDataRow.value.messageType = type; // ✅ use .value to keep reactivity
  errors.value.messageType = false; // Clear error on selection
};
const onSourceFormatChange = () => {
  newDataRow.value.messageType = newDataRow.value.sourceFormat || '';
  errors.value.sourceFormat = false;
  errors.value.messageType = false;
  if (!formatSubField(newDataRow.value.sourceFormat)) {
    newDataRow.value.sourceX12Version = ''
    errors.value.sourceX12Version = false
  }
};
const onTargetFormatChange = () => {
  errors.value.targetFormat = false
  if (!formatSubField(newDataRow.value.targetFormat)) {
    newDataRow.value.targetX12Version = ''
    errors.value.targetX12Version = false
  }
};
const selectedEightyBitrequired = (value) => {
  if (newDataRow.value.EightyBitRequired === value) {
    newDataRow.value.EightyBitRequired = ''; // or "" depending on your data model
  } else {
    newDataRow.value.EightyBitRequired = value;
  }
  errors.value.EightyBitRequired = false;
};
const selectedBatchOutputFlag = (value) => {
  if (newDataRow.value.batchOutputFlag === value) {
    newDataRow.value.batchOutputFlag = ''; // or "" depending on your data model
  } else {
    newDataRow.value.batchOutputFlag = value;
  }
  errors.value.batchOutputFlag = false;
};
// const selectRole = (role) => {
//   newDataRow.value.roleType = role; // ✅ use .value to keep reactivity
//   errors.value.roleType = false; // Clear error on selection
//   showRoleModal.value=true;
// };
const selectRole = (role) => {
  newDataRow.value.roleType = role; 
  errors.value.roleType = false; 
  if (role) {
    showRoleModal.value = false; 
    nextTick(() => {
      showRoleModal.value = true; 
    });
  }
};
// const selectOrganization = (org) => {
//   newDataRow.value.OrganizationName = org; // ✅ use .value to keep reactivity
//   errors.value.OrganizationName = false; // Clear error on selection
// };
// const fetchPartners = async () => {
//   try {
//    const userInfoString = JSON.parse(sessionStorage.getItem('user_info') || '{}');
//     const orgId = String(userInfoString.organizationId || '')
//    const headers = {'Content-Type': 'text/plain'};
//             const userInfo = JSON.parse(sessionStorage.getItem('user_info'));
//             const reqObj = {
//               PartnerName:"",
//               partner_GSId: "",
//               address:"",
//               phoneNumber: "",
//               email: "",
//               createdBy: "",
//               modifiedBy:"",
//               organizationId: userInfo.organizationId,
//               organizationName: userInfo.organizationName,
//             }
//               const response = await axios.post(`${process.env.VUE_APP_PARTNER_SEARCH_URI}`,JSON.stringify(reqObj), { headers })
//     partnerList.value = response.data
//       .filter(item => String(item.organizationId) === orgId)  // filter by orgId
//       .map(item => item.PartnerName); 
//   } catch (error) {
//     console.error('Failed to load partners:', error)
//   }
// };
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
// const onPartnerInput = (e) => {
  
//   const value = e.target.value
//   newDataRow.value.PartnerName = value
//   errors.value.PartnerName = false

//   if (value.trim()) {
//     showDropdown.value = true
//     filteredPartners.value = partnerList.value.filter(p =>
//       p.toLowerCase().includes(value.toLowerCase())
//     )
//     validatePartnerName()
//   } else {
//     showDropdown.value = false
//     filteredPartners.value = []
//   }
// }
// const filteredPartners=ref([]);
// const showDropdown = ref(false);
onMounted(() => {
  if(route.value.path === SEND_PROCESS_PATH || route.value.path === RECEIVE_PROCESS_PATH){
    fetchConnections()
  }
  if (route.value.path === RECEIVE_PROCESS_PATH) fetchPartnerOptions()
});
function partnerOptionKey(partner) {
  return `${partner?.PartnerName || ''}::${partner?.partner_GSId || ''}`
}
function connectionOptionLabel(item) {
  const partnerName = item?.PartnerName && item.PartnerName !== item.connection_Name ? item.PartnerName : ''
  return partnerName ? `${item.connection_Name} — ${partnerName}` : item.connection_Name
}
function applyConnectionPartner() {
  errors.value.linkedPartnerKey = false
  const partner = partnerOptions.value.find((item) => partnerOptionKey(item) === newDataRow.value.linkedPartnerKey)
  newDataRow.value.linkedPartnerName = partner?.PartnerName || ''
  newDataRow.value.partner_GSId = partner?.partner_GSId || ''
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
  } catch (error) {
    partnerOptions.value = []
  }
}
// const partnerList = ref([]);
const handleCertFileUpload = (event, fieldName) => {
  const fileInput = event.target; // Reference to the file input element
  const file = fileInput.files[0];

  if (file) {
    const fileName = file.name.toLowerCase();

    // Disallow file names with parentheses
    if (fileName.includes('(') || fileName.includes(')')) {
      alert('File name should not contain parentheses (). Please rename the file.');
      newDataRow.value[fieldName] = '';
      errors.value[fieldName] = true;
      fileInput.value = ''; // Reset the input visually
      return;
    }

    // Allowed extensions based on field
    const allowedExtensionsMap = {
      partnerCertPath: ['.cer', '.pem'],       // Allowed for partner cert
      orgPrivateCertPath: ['.pfx'],            // Allowed for org private cert
      orgPublicCertPath: ['.cer', '.pem', 'crt']      // Allowed for org public cert
    };

    const allowedExtensions = allowedExtensionsMap[fieldName];

    // Check if file extension is allowed
    const isExtensionAllowed = allowedExtensions.some(ext => fileName.endsWith(ext));

    if (!isExtensionAllowed) {
      alert(`Invalid file type for ${fieldName}. Allowed extensions: ${allowedExtensions.join(', ')}`);
      newDataRow.value[fieldName] = '';
      errors.value[fieldName] = true;
      fileInput.value = ''; // Reset the input visually
      return;
    }

    // If valid, bind the file
    newDataRow.value[fieldName] = file;
    errors.value[fieldName] = false;
  } else {
    newDataRow.value[fieldName] = '';
    errors.value[fieldName] = true;
  }
};
const handlePincodeInput = (event) => {
  const selectedCountryName = newDataRow.value.country;
  const matchedCountry = countriesList.value.find(
    (c) => c.name === selectedCountryName
  );
  const countryCode = matchedCountry?.code || "";
  let value = event.target.value.toUpperCase();

  if (!countryCode) {
    event.target.value = value;
    newDataRow.value.pincode = value;
    return;
  }

  const numericOnlyCountries = ["IN", "AE", "SA", "DE", "FR", "ES", "IT", "CN"];

  if (numericOnlyCountries.includes(countryCode)) {
    value = value.replace(/\D/g, "");
  } else {
    value = value.replace(/[^A-Z0-9 -]/g, "");
  }

  event.target.value = value;
  newDataRow.value.pincode = value;

  if (!value) {
    errors.value.pincode = "";
    return;
  }

  // ⭐ SAFE VALIDATION – No more crashes ⭐
  try {
    const isValid = postcodeValidator(value, countryCode);

    errors.value.pincode = isValid
      ? ""
      : "Please enter valid ZIP code for selected country";
  } catch (err) {
    // ❗ Unsupported country → do NOT validate
    errors.value.pincode = "ZIP code validation not available for this country"; // or: "Postal code validation not available for this country"
  }
};


const handleNoSpaces = (field, event) => {
  const value = event.target.value;
  
  // Only validate space errors for specific fields and only when path is RECEIVE_PROCESS_PATH
  const fieldsWithNoSpaces = ['url', 'port', 'basePath', 'userName'];
  const isReceiveProcessPath = route.value.path === RECEIVE_PROCESS_PATH;

  // If starts or ends with space
  if (/^\s|\s$/.test(value)) {
    // Only set error for fields that don't accept spaces and only on RECEIVE_PROCESS_PATH
    if (isReceiveProcessPath && fieldsWithNoSpaces.includes(field)) {
      errors.value[field] = "No space allowed at beginning or end";
    } else {
      // For other fields or other paths, just clear any existing error (don't show space error)
      errors.value[field] = false;
    }
  } else {
    errors.value[field] = false;
  }

  // Update model (auto-trim)
  newDataRow.value[field] = value; // optional — trims only start while typing
};

// const sendChannelNamesList = ref([
//   { name: 'ARCHENTS_GENERIC_OUTBOUND_CHANNEL', value:'ARCHENTS_GENERIC_OUTBOUND_CHANNEL'}
// ])

// const onConnectionInput = () => {
//   showDropdown.value = newDataRow.value.ConnectionName?.length > 0
// }

// const selectConnection = (connection) => {
//   newDataRow.value.ConnectionName = connection
//   showDropdown.value = false;
// errors.value.ConnectionName = false;
// }
// const selectPartner = (partner) => {
//   newDataRow.value.PartnerName = partner
//   s
// howDropdown.value = false;
//   errors.value.PartnerName = false;
// }
const displayFileName = (field) => {
  const file = newDataRow.value[field];
  if (!file) return '';
  return typeof file === 'string' ? file : file.name;
};
const validateAddress = () => {
  const value = newDataRow.value.address;

  const invalid = /^['"]|['"]$/;  // starts with ' or " OR ends with ' or "

  errors.value.address = invalid.test(value);
};

</script>
<style scoped>
.section-title {
    color: #263238;
    font-size: 14px;
    font-weight: 500;
    background: #F8F8F8;
    padding: 10px 15px 10px 15px;
    margin-bottom: 6px;
}
  .offcanvas.show {
  transform: translateX(0);
}
        /* Style for the input field */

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
/* Force label to stay above the input */
.float-top-label label {
  top: 0 !important;
}
/* For this phone field only */
.input-container.phone-field label {
  top: -10px !important;        /* keep label floated */
  font-size: 14px !important;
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

.offcanvas {
  width: 500px; /* adjust width of popup */
  background: #fff;
  position: fixed;
  top: 50px;
  right: 0;
  /* height: 85%; */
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
  /* top padding reserves space so label can sit inside first, and input text stays lower */
  padding: 10px 10px 8px 10px;
  height: auto;             /* allow multi-line or different input types */
  box-sizing: border-box;
  color: #3A506B;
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
.format-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 2px 0 14px;
}
.format-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.format-row.is-split {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}
.format-field {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.format-field > label {
  position: static;
  transform: none;
  margin: 0;
  font-size: 12px;
  line-height: 1.2;
  color: #828688;
  font-weight: 500;
  background: transparent;
  pointer-events: auto;
}
.format-field select,
.format-field input {
  width: 100%;
  height: 36px;
  margin: 0;
  border: 1px solid #d7dde3;
  border-radius: 6px;
  background: #fff;
  color: #3A506B;
  font-size: 12px;
  font-weight: 500;
  padding: 0 10px;
  outline: none;
  box-sizing: border-box;
}
.format-field select {
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, #828688 50%), linear-gradient(135deg, #828688 50%, transparent 50%);
  background-position: calc(100% - 14px) 15px, calc(100% - 9px) 15px;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  padding-right: 24px;
}
.format-field select:focus,
.format-field input:focus {
  border-color: #3A506B;
}
.format-field .error-message {
  position: static;
  top: auto;
  margin: 0;
}
.protocol-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 10px;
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

.chip-active {
    background-color: #E4F3FF;
    color: #3A506B;
}
.overlay {
  position: fixed;
  top: 50px;
  left: 0;
  width: 100%;
  height: 85%;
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
    margin-left: 20px;
  }
 .clear-btn-w{
    width:107px;
  }
  .clear-btn,.clear-btn:hover{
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
    color: var(--gray-secondary);; 
  }
.protocol-buttons {
    margin-top: 20px;
}

.radio-group {
    display: flex;
    gap: 40px;
    align-items: center;
    margin-bottom: 20px;
}

.radio-option {
    display: flex;
    align-items: center;
}

.radio-option input[type="radio"] {
    margin-right: 8px;
    transform: scale(1.2);
    /* Optional: Slightly bigger radio button */
}

.radio-option label {
    font-size: 14px;
    font-weight: 600;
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
.modal-add-width {
    width: 900px; /* adjust the width as needed */
  }
     .add-btn,.add-btn:hover{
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
    .clear-btn,.clear-btn:hover{
    height: 36px;
    background: var(--white-color) !important;
    border: 1px solid #455A64;
    border-radius: 5px;
    color:#455A64;
    font-size: 12px;
    text-transform: uppercase;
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
.country-select-wrapper {
  font-size: 12px;
  cursor: pointer;
  padding-top: 6px;
  position: relative;
}

.selected-flag {
  display: flex;
  align-items: center;
  gap: 6px;
  /* border-bottom: 1px solid #ccc; */
  padding: 2px 4px;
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
border: 1px solid #e2e2e2;
  border-radius: 8px;
  margin-top: 6px;
  padding: 8px 0;
  background: #fff;
  max-height: 180px;
  overflow-y: auto;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
    /* for overlay dropdown list on the next labels/fields */
  position: absolute;
  top: 85%;   /* just below the selected-flag */
  left: 0;
  width: 100%; /* or a fixed width if you prefer */
  z-index: 99;
}
.dropdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 10px;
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
.phone-field {
  position: relative;
}

/* looks like a placeholder, but is just text */
.fake-phone-placeholder {
  position: absolute;
  top: calc(50% + 9px);
  transform: translateY(-50%);
  pointer-events: none;
  opacity: 0.5;
  font-size: 12px !important;
  font-family: inherit;
  line-height: 1.3;
  /* left is set dynamically via :style */
  color: #828688;
  white-space: nowrap;
  font-weight: 500;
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