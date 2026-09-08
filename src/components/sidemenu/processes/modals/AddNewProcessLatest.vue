<template>
    <div class="pt-1 h-100 d-flex flex-column" style="padding-left: 0 !important;">
        <div class="content-block">
            <!-- ADD PARTNER FORM -->
            <form v-if="formType === 'Partner'">

                <!-- Partner Name -->
                <div class="input-container">
                    <input type="text" id="partnerName" v-model="partnerForm.partnerName" placeholder=" "  @input="errors.PartnerName = false"/>
                    <label for="partnerName">Enter Partner</label>
                </div>

                <!-- Email Address -->
                <div class="input-container">
                    <input type="email" id="email" v-model="partnerForm.email" placeholder=" " @input="errors.email = false; validateEmail()" />
                    <label for="email">Enter Email Address</label>
                </div>

                <!-- Country and Mobile Number -->
                <div class="">
                    <div class="row g-3 align-items-end">

                        <!-- Country Select -->
                        <div class="col-md-5">
                             <div class="input-container">
                                <select id="country" class="" v-model="partnerForm.country" placeholder=" " @input="errors.address = false">
                                    <option value="" style="padding: 30px;">Select</option>
                                    <option v-for="country in countries" :key="country.code" :value="country.code">
                                        {{ country.name }}
                                    </option>
                                </select>
                                <label for="country">State/Providence</label>
                            </div>
                        </div>

                        <!-- Mobile Number Input -->
                        <div class="col-md-7">
                            <div class="input-container">
                                <input type="text" id="mobile" v-model="partnerForm.mobile" placeholder=" " @keypress="handleKeyPress" @input="errors.phoneNumber = false; validatePhoneNumber()" />
                                <label for="mobile">Enter Mobile Number</label>
                            </div>
                        </div>

                    </div>
                </div>
                <div class="">
                    <div class="section-title">GS ID:</div>
                </div>
                <!-- GS ID -->
                <div class="input-container">
                    <input type="text" id="gsId" v-model="partnerForm.gsId" placeholder=" " @input="errors.partner_GSId = false" />
                    <label for="gsId">GS ID</label>
                </div>
                <div class="">
                    <div class="section-title">ADDRESS:</div>
                </div>
                <!-- Address -->
                <div class="input-container">
                    <input type="text" id="addressId" v-model="partnerForm.addressId" placeholder=" " @input="errors.address = false" />
                    <label for="addressId">Enter Street Address</label>
                </div>
                <div class="input-container">
                    <input type="text" id="Landmark" v-model="partnerForm.Landmark" placeholder=" " @input="errors.address = false" />
                    <label for="Landmark">Landmark</label>
                </div>

                <div class="">
                    <div class="row g-3 align-items-end">
                        <div class="col-md-6">
                            <div class="input-container">
                                <select id="country" class="" v-model="partnerForm.country" placeholder=" " @input="errors.address = false">
                                    <option value="" style="padding: 30px;">Select</option>
                                    <option v-for="country in countries" :key="country.code" :value="country.code">
                                        {{ country.name }}
                                    </option>
                                </select>
                                <label for="country">State/Providence</label>
                            </div>
                        </div>

                        <!-- Mobile Number Input -->
                        <div class="col-md-6">
                            <div class="input-container">
                                <select id="city" :value="selectedCountryCode" 
                      @change="selectCountryCode($event.target.value),validatePhoneNumber()">
                                    <option value="">Select</option>
                                     <option v-for="(code, index) in countryCodes" :key="index" :value="code">{{ code }}</option>
                                </select>
                                <label for="city">Select City</label>
                            </div>
                        </div>

                    </div>
                </div>

                <div class="">
                    <div class="row g-3 align-items-end">
                        <div class="col-md-6">
                            <div class="input-container">
                                <select id="addcountry" class="" v-model="partnerForm.addresscountry" placeholder=" " required>
                                    <option value="" style="padding: 30px;">Select</option>
                                    <option v-for="country in countries" :key="country.code" :value="country.code">
                                        {{ country.name }}
                                    </option>
                                </select>
                                <label for="addcountry">Select Country</label>
                            </div>
                        </div>

                        <!-- Mobile Number Input -->
                        <div class="col-md-6">
                            <div class="input-container">
                                <input type="text" id="postalCode" v-model="partnerForm.postalCode" placeholder=" " required />
                                <label for="postalCode">Enter Postal Code</label>
                            </div>
                        </div>

                    </div>
                </div>
            </form>
            <!-- ADD SOURCE FORM -->
            <form v-else-if="formType === 'Source'">
                <div class="input-container">
                    <input type="text" id="partnerName" v-model="partnerForm.partnerName" placeholder=" " @input="onPartnerInput" @blur="validatePartnerName" />
                    <label for="partnerName">Enter Partner Name</label>
                     <ul v-if="showDropdown && filteredPartners.length" class="dropdown-menu show">
                    <li class="dropdown-item" v-for="(partner, index) in filteredPartners" :key="index" @click="selectPartner(partner)">
                      {{ partner }}
                    </li>
                  </ul>
                  <div v-if="errors.PartnerName" class="error-message">Please Enter a valid Partnername</div>
                </div>

                <div class="">
                    <div class="section-title">FILE PATTERN:</div>
                </div>
                <div class="input-container">
                    <input type="text" id="filePattern" v-model="partnerForm.filePattern" placeholder=" " required />
                    <label for="filePattern">Enter File Pattern</label>
                </div>

                <div class="">
                    <div class="section-title">PROTOCOL:</div>
                </div>
                <!-- Protocol Selection -->
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: sourceForm.protocol === 'FTP' }"
                            @click="sourceForm.protocol = 'FTP'">
                            FTP
                        </div>
                        <div class="chip" :class="{ active: sourceForm.protocol === 'SFTP' }"
                            @click="sourceForm.protocol = 'SFTP'">
                            SFTP
                        </div>
                        <div class="chip" :class="{ active: sourceForm.protocol === 'HTTP' }"
                            @click="sourceForm.protocol = 'HTTP'">
                            HTTP
                        </div>
                        <div class="chip" :class="{ active: sourceForm.protocol === 'AS2' }"
                            @click="sourceForm.protocol = 'AS2'">
                            AS2
                        </div>
                    </div>
                    <div v-if="sourceForm.protocol === 'HTTP'" class="mt-4">
                        <div class="">
                            <div class="section-title">Protocol Settings:</div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="Host" v-model="sourceForm.host" placeholder=" " required />
                                    <label for="Host">Host</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="Port" v-model="sourceForm.port" placeholder=" " @input="errors.port = false, validatePort()" />
                                    <label for="Port">Port</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="userName" v-model="sourceForm.userName" placeholder=" "
                                        required />
                                    <label for="userName">Enter User Name</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="Password" v-model="sourceForm.password" placeholder=" "
                                        @input="errors.password = false; validatePassword() " />
                                    <label for="Password">Password</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="BasePath" v-model="sourceForm.basePath" placeholder=" "
                                        required />
                                    <label for="BasePath">Base Path</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div v-if="sourceForm.protocol === 'SFTP' || sourceForm.protocol === 'FTP'" class="mt-4">
                        <div class="">
                            <div class="section-title">Protocol Settings:</div>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="url" v-model="sourceForm.url" placeholder=" " required />
                                    <label for="url">Url</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="Port" v-model="sourceForm.ftpport" placeholder=" "
                                        required />
                                    <label for="Port">Port</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="userName" v-model="sourceForm.userName" placeholder=" "
                                        required />
                                    <label for="userName">Enter User Name</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="Password" v-model="sourceForm.password" placeholder=" "
                                        @input="errors.password = false; validatePassword() " />
                                    <label for="Password">Password</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="InboundDirectory" v-model="sourceForm.inboundDirectory"
                                        placeholder=" " required />
                                    <label for="InboundDirectory">Inbound Directory</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="outboundDirectory" v-model="sourceForm.outboundDirectory"
                                        placeholder=" " required />
                                    <label for="outboundDirectory">Outbound Directory</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div v-if="sourceForm.protocol === 'AS2'" class="mt-4">

                        <!-- Section Title -->
                        <div>
                            <div class="section-title">Protocol Settings:</div>
                        </div>

                        <!-- AS2 Level Radio Buttons -->
                        <div class="row mb-3">
                            <div class="col-md-6">
                                <div class="row">
                                    <div class="col-3">
                                        <input type="radio" id="PartnerLevel" value="Partner"
                                            v-model="sourceForm.as2Level" required />
                                    </div>
                                    <div class="col-9 p-0">
                                        <div class="">Partner Level</div>
                                    </div>
                                </div>
                            </div>

                            <div class="col-md-6">
                                <div class="row">
                                    <div class="col-3">
                                        <input type="radio" id="OrganizationLevel" value="Organization"
                                            v-model="sourceForm.as2Level" required />
                                    </div>
                                    <div class="col-9 p-0">
                                        <div class="">Organization Level</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- AS2 Settings Fields (Show when Partner Level selected) -->
                        <div v-if="sourceForm.as2Level === 'Partner'">
                            <div class="row g-3">

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="text" v-model="sourceForm.as2ServerUrl" placeholder=" " />
                                        <label>AS2 Server URL</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="text" v-model="sourceForm.as2Identifier" placeholder=" " />
                                        <label>AS2 Identifier</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="file" @change="handleFileUpload" />
                                        <label>Partner Cert Path</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <select v-model="sourceForm.encryptionAlgorithm">
                                            <option value="">--Select Encryption Algorithm--</option>
                                            <option>Algorithm A</option>
                                            <option>Algorithm B</option>
                                        </select>
                                        <label>Encryption Algorithm</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <select v-model="sourceForm.signAlgorithm">
                                            <option value="">--Select Sign Algorithm--</option>
                                            <option>Sign A</option>
                                            <option>Sign B</option>
                                        </select>
                                        <label>Sign Algorithm</label>
                                    </div>
                                </div>

                            </div>
                        </div>
                        <!-- Organization Level Fields -->
                        <div v-if="sourceForm.as2Level === 'Organization'" class="mt-3">
                            <div class="row g-3">

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="text" v-model="sourceForm.as2Url" placeholder=" " />
                                        <label>AS2 URL</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="text" v-model="sourceForm.as2Identifier" placeholder=" " />
                                        <label>AS2 Identifier</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="text" v-model="sourceForm.as2Port" placeholder=" " />
                                        <label>AS2 Port</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="file" @change="handleOrgPrivateCertUpload" />
                                        <label>Organization Private Certificate</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="file" @change="handleOrgPublicCertUpload" />
                                        <label>Organization Public Certificate</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <input type="password" v-model="sourceForm.password" placeholder=" " />
                                        <label>Password</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <select v-model="sourceForm.encryptionAlgorithm">
                                            <option value="">--Select Encryption Algorithm--</option>
                                            <option>Algorithm A</option>
                                            <option>Algorithm B</option>
                                        </select>
                                        <label>Encryption Algorithm</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="input-container">
                                        <select v-model="sourceForm.signAlgorithm">
                                            <option value="">--Select Sign Algorithm--</option>
                                            <option>Sign A</option>
                                            <option>Sign B</option>
                                        </select>
                                        <label>Sign Algorithm</label>
                                    </div>
                                </div>

                                <div class="col-md-6">
                                    <div class="form-check">
                                        <input type="checkbox" id="mdnRequired" v-model="sourceForm.mdnRequired"
                                            class="form-check-input" />
                                        <label for="mdnRequired" class="form-check-label">MDN Required</label>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </form>
            <!-- ADD ROUTE FORM -->
            <form v-else-if="formType === 'Route'" @submit.prevent="submitForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="sender" v-model="routeForm.sender" placeholder=" " required />
                            <label for="sender">Select Sender</label>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="receiver" v-model="routeForm.receiver" placeholder=" " required />
                            <label for="receiver">Enter Receiver</label>
                        </div>
                    </div>
                </div>
                <div class="input-container">
                    <input type="text" id="transactionType" v-model="routeForm.transactionType" placeholder=" "
                        required />
                    <label for="transactionType">Select Transaction Type</label>
                </div>
                <div class="">
                    <div class="section-title">Message Type:</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: routeForm.messageType === 'X12' }"
                            @click="routeForm.messageType = 'X12'">
                            X12
                        </div>

                        <div class="chip" :class="{ active: routeForm.messageType === 'EDI FACT' }"
                            @click="routeForm.messageType = 'EDI FACT'">
                            EDI FACT
                        </div>

                        <div class="chip" :class="{ active: routeForm.messageType === 'CSV' }"
                            @click="routeForm.messageType = 'CSV'">
                            CSV
                        </div>

                        <div class="chip" :class="{ active: routeForm.messageType === 'XML' }"
                            @click="routeForm.messageType = 'XML'">
                            XML
                        </div>

                        <div class="chip" :class="{ active: routeForm.messageType === 'JSON' }"
                            @click="routeForm.messageType = 'JSON'">
                            JSON
                        </div>

                        <div class="chip" :class="{ active: routeForm.messageType === 'FLAT FILE' }"
                            @click="routeForm.messageType = 'FLAT FILE'">
                            FLAT FILE
                        </div>
                    </div>
                </div>

                <div class="">
                    <div class="section-title">Split Required:</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: routeForm.splitRequired === true }"
                            @click="routeForm.splitRequired = true">
                            True
                        </div>
                        <div class="chip" :class="{ active: routeForm.splitRequired === false }"
                            @click="routeForm.splitRequired = false">
                            False
                        </div>
                    </div>
                </div>
                <div class="input-container">
                    <input type="text" id="mapName" v-model="routeForm.mapName" placeholder=" " required />
                    <label for="mapName">Enter Map Name</label>
                </div>

                <div class="row mb-3">
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="preRouteProcess" v-model="routeForm.preRouteProcess" placeholder=" "
                                required />
                            <label for="preRouteProcess">Enter Pre Route Process</label>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="postRouteProcess" v-model="routeForm.postRouteProcess"
                                placeholder=" " required />
                            <label for="postRouteProcess">Enter Post Route Process</label>
                        </div>
                    </div>
                </div>

                <!-- <div class="d-flex justify-content-end">
                <button type="button" class="btn btn-secondary me-2" @click="cancelForm">Clear All</button>
                <button type="submit" class="btn btn-primary">Add</button>
            </div> -->
            </form>
            <!-- ADD SPLIT FORM -->
            <form v-else-if="formType === 'Split'" @submit.prevent="submitForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="sender" v-model="splitForm.sender" placeholder=" " required />
                            <label for="sender">Select Sender</label>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="receiver" v-model="splitForm.receiver" placeholder=" " required />
                            <label for="receiver">Enter Receiver</label>
                        </div>
                    </div>
                </div>
                <div class="input-container">
                    <input type="text" id="transactionType" v-model="splitForm.transactionType" placeholder=" "
                        required />
                    <label for="transactionType">Select Transaction Type</label>
                </div>
                <div class="">
                    <div class="section-title">Message Type:</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: splitForm.messageType === 'X12' }"
                            @click="splitForm.messageType = 'X12'">
                            X12
                        </div>

                        <div class="chip" :class="{ active: splitForm.messageType === 'EDI FACT' }"
                            @click="splitForm.messageType = 'EDI FACT'">
                            EDI FACT
                        </div>

                        <div class="chip" :class="{ active: splitForm.messageType === 'CSV' }"
                            @click="splitForm.messageType = 'CSV'">
                            CSV
                        </div>

                        <div class="chip" :class="{ active: splitForm.messageType === 'XML' }"
                            @click="splitForm.messageType = 'XML'">
                            XML
                        </div>

                        <div class="chip" :class="{ active: splitForm.messageType === 'JSON' }"
                            @click="splitForm.messageType = 'JSON'">
                            JSON
                        </div>

                        <div class="chip" :class="{ active: splitForm.messageType === 'FLAT FILE' }"
                            @click="splitForm.messageType = 'FLAT FILE'">
                            FLAT FILE
                        </div>
                    </div>
                </div>

                <div class="">
                    <div class="section-title">Split Required:</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: splitForm.splitRequired === true }"
                            @click="splitForm.splitRequired = true">
                            True
                        </div>
                        <div class="chip" :class="{ active: splitForm.splitRequired === false }"
                            @click="splitForm.splitRequired = false">
                            False
                        </div>
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="preRouteProcess" v-model="splitForm.preSplitProcess" placeholder=" "
                                required />
                            <label for="preRouteProcess">Enter Pre Split Process</label>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="postRouteProcess" v-model="splitForm.postSplitProcess"
                                placeholder=" " required />
                            <label for="postRouteProcess">Enter Post Split Process</label>
                        </div>
                    </div>
                </div>

                <!-- <div class="d-flex justify-content-end">
                <button type="button" class="btn btn-secondary me-2" @click="cancelForm">Clear All</button>
                <button type="submit" class="btn btn-primary">Add</button>
            </div> -->
            </form>
            <!-- ADD END POINT FORM -->
            <form v-else-if="formType === 'endPoint'" @submit.prevent="submitForm">
                <div class="row mb-3">
                    <div class="col-md-12">
                        <div class="input-container">
                            <input type="text" id="sender" v-model="endPointForm.sender" placeholder=" " required />
                            <label for="sender">Enter Sender</label>
                        </div>
                    </div>
                    <div class="col-md-12">
                        <div class="input-container">
                            <input type="text" id="receiver" v-model="endPointForm.receiver" placeholder=" " required />
                            <label for="receiver">Enter Receiver</label>
                        </div>
                    </div>
                </div>
                <div class="">
                    <div class="section-title">Message Type:</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: endPointForm.messageType === 'X12' }"
                            @click="endPointForm.messageType = 'X12'">
                            X12
                        </div>

                        <div class="chip" :class="{ active: endPointForm.messageType === 'EDI FACT' }"
                            @click="endPointForm.messageType = 'EDI FACT'">
                            EDI FACT
                        </div>

                        <div class="chip" :class="{ active: endPointForm.messageType === 'CSV' }"
                            @click="endPointForm.messageType = 'CSV'">
                            CSV
                        </div>

                        <div class="chip" :class="{ active: endPointForm.messageType === 'XML' }"
                            @click="endPointForm.messageType = 'XML'">
                            XML
                        </div>

                        <div class="chip" :class="{ active: endPointForm.messageType === 'JSON' }"
                            @click="endPointForm.messageType = 'JSON'">
                            JSON
                        </div>

                        <div class="chip" :class="{ active: endPointForm.messageType === 'FLAT FILE' }"
                            @click="endPointForm.messageType = 'FLAT FILE'">
                            FLAT FILE
                        </div>
                    </div>
                </div>

                <div class="">
                    <div class="section-title">Batch Output Files Required</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: endPointForm.batchOPfiles === true }"
                            @click="endPointForm.batchOPfiles = true">
                            True
                        </div>
                        <div class="chip" :class="{ active: endPointForm.batchOPfiles === false }"
                            @click="endPointForm.batchOPfiles = false">
                            False
                        </div>
                    </div>
                </div>
                <div class="">
                    <div class="section-title">80Bit Required</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: endPointForm.eightyBit === true }"
                            @click="endPointForm.eightyBit = true">
                            True
                        </div>
                        <div class="chip" :class="{ active: endPointForm.eightyBit === false }"
                            @click="endPointForm.eightyBit = false">
                            False
                        </div>
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="preSelectsendProcess" v-model="endPointForm.preSelectsendProcess"
                                placeholder=" " required />
                            <label for="preSelectsendProcess">Enter Pre Send Process</label>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="input-container">
                            <input type="text" id="postSelectsendProcess" v-model="endPointForm.postSelectsendProcess"
                                placeholder=" " required />
                            <label for="postSelectsendProcess">Enter Post Send Process</label>
                        </div>
                    </div>
                    <div class="col-md-12">
                        <div class="input-container">
                            <input type="text" id="channel" v-model="endPointForm.channelName" placeholder=" "
                                required />
                            <label for="channel">Enter Channel Name</label>
                        </div>
                    </div>
                    <div class="col-md-12">
                        <div class="col-md-12">
                            <div class="input-container">
                                <input type="text" id="receiver" v-model="endPointForm.outputName" placeholder=" "
                                    required />
                                <label for="receiver">Enter Output Name</label>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- <div class="d-flex justify-content-end">
                <button type="button" class="btn btn-secondary me-2" @click="cancelForm">Clear All</button>
                <button type="submit" class="btn btn-primary">Add</button>
            </div> -->
            </form>
        </div>
        <!-- Fixed footer -->
        <div class="row align-items-center justify-content-end px-3 py-2 popup-footer">
            <button class="btn btn-secondary clear-btn clear-btn-w me-2" type="button" aria-label="Close"
                @click="closeAddProcess" title="reset" :disabled="isSubmitting || isSaving">Cancel</button>
            <button class="btn btn-secondary search-btn " type="submit" @click="saveNewData"
                :disabled="isSearchButtonDisabled || isSubmitting || isSaving">{{ (isSubmitting || isSaving) ? 'Saving...' : 'Add' }}</button>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { defineProps } from 'vue';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

const props = defineProps({
  formType: {
    type: String,
    required: true
  },
  isSaving: {
    type: Boolean,
    default: false
  }
});

// const formType = props.formType;

// Local flag to prevent multiple submissions
const isSubmitting = ref(false);

// Correct: `form` should be a ref object
const partnerForm = ref(null);
const sourceForm = ref(null);
const routeForm = ref(null);
const splitForm = ref(null);
const endPointForm = ref(null);
const errors = ref(null);
const countries = [
    { code: 'IN', name: 'India' },
    { code: 'US', name: 'United States' },
    { code: 'UK', name: 'United Kingdom' }
];

const userInfoString = JSON.parse(sessionStorage.getItem('user_info'));

const OrganizationNames = ref([
  { name: 'Archents', value: 'archents_IARC056' },
  { name: 'Aciana', value: 'aciana_IARC123' },
  { name: 'Global organization', value: 'global_1234'},
  { name: 'STG Logistics', value: 'STGLogistics'},
  { name: 'RXO', value: 'rxo'},
  { name: 'LTL', value: 'ltl'},
]);
if(props.formType === 'Partner'){
  partnerForm.value = reactive({
    partnerName: '',
    email: '',
    country: '',
    mobile: '',
    gsId: '',
    street: '',
    landmark: '',
    state: '',
    city: '',
    postalCode: '',
    addressCountry: ''
});
    errors.value = reactive({
    PartnerName: '',
    partner_GSId: '',
    address: '',
    phoneNumber: '',
    email: '',
  })
}

if(props.formType === 'Source'){
sourceForm.value = reactive({
    partnerName: '',
    filePattern: '',
    protocol: '',
    host: '',
    port: '',
    userName: '',
    password: '',
    basePath: '',
    inboundDirectory: '',
    url: '',
    outboundDirectory: '',
    ftpport: ''
});
  errors.value = reactive({
    filePattern: '',
    PartnerName: '',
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
    organizationId:false,
  })
}

if(props.formType === 'Route'){
routeForm.value = reactive({
    sender: '',
    receiver: '',
    transactionType: '',
    messageType: '',
    splitRequired: false,
    mapName: '',
    preRouteProcess: '',
    postRouteProcess: ''
});
  errors.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    transactionType: '',
    mapName: '',
    preRoute: '',
    postRoute: ''
  })
}

if(props.formType === 'Split'){
  splitForm.value = reactive({
    sender: '',
    receiver: '',
    transactionType: '',
    messageType: '',
    splitRequired: false,
    preSplitProcess: '',
    postSplitProcess: ''
});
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
if(props.formType === 'endPoint'){
endPointForm.value = reactive({
    sender: '',
    receiver: '',
    batchOPfiles: false,
    eightyBit: false,
    transactionType: '',
    messageType: '',
    preSelectsendProcess: '',
    postSelectsendProcess: '',
    channelName: '',
    outputName: ''
});
  errors.value = reactive({
    sender: '',
    receiver: '',
    messageType: '',
    transactionType: '',
    protocolChannel: '',
    EightyBitRequired: '',
    batchOutputFlag: '',
    preSend: '',
    postSend: '',
    filePattern: ''
  })
}
const searchText = ref('');
const partnerList = ref([])               // Full list from API
const filteredPartners = ref([])          // Filtered list
const showDropdown = ref(false)
const countryCodes = ['+91', '+1', '+44', '+86', '+49']; // Example country codes
const selectedCountryCode = ref('');
const selectCountryCode = (code) => {
  selectedCountryCode.value = code;
  searchText.value = selectedCountryCode.value + searchText.value.replace(/^\+?\d*/, ''); // Update the phone number input with the selected country code
};
const validateEmail = () => {
  // const emailPattern = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;    it allows 1 digits before @
  const emailPattern = /^[a-zA-Z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (partnerForm.value.email && !emailPattern.test(partnerForm.value.email)) {
    errors.value.email = 'Invalid email';
  } else {
    errors.value.email = false;
  }
}
const validatePhoneNumber = () => {
  if (!selectedCountryCode.value && partnerForm.value.phoneNumber) {
    errors.value.phoneNumber = 'Please select a country code';
  }else if (selectedCountryCode.value && !partnerForm.value.phoneNumber) {
    errors.value.phoneNumber = 'Please enter phone number';
  }else if (selectedCountryCode.value && partnerForm.value.phoneNumber) {
    const phoneNumber = parsePhoneNumberFromString(selectedCountryCode.value + partnerForm.value.phoneNumber);
    if (phoneNumber && phoneNumber.isValid()) {
      errors.value.phoneNumber = false;
    } else {
      errors.value.phoneNumber = 'Please enter a valid phone number';
    }
  } else if (!selectedCountryCode.value && !partnerForm.value.phoneNumber) {
    // If no phone number is entered, clear the error message
    errors.value.phoneNumber = false;
  }
};
const validatePassword = () => {
  const pattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (partnerForm.value.password && !pattern.test(partnerForm.value.password)) {
    errors.value.password = 'Password must contain at least 8 characters, including one uppercase letter, one lowercase letter, one number, and one special character.';
  }else {
    errors.value.password = false;
  }
};
const validatePort = () => {
  const pattern = /^[0-9]+$/;
  if (sourceForm.value.port && !pattern.test(sourceForm.value.port)) {
    errors.value.port = 'Port Number must be numbers';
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
const onPartnerInput = (e) => {
  const value = e.target.value
  partnerForm.value.PartnerName = value
  errors.value.PartnerName = false

  if (value.trim()) {
    showDropdown.value = true
    filteredPartners.value = partnerList.value.filter(p =>
      p.toLowerCase().includes(value.toLowerCase())
    )
    validatePartnerName()
  } else {
    showDropdown.value = false
    filteredPartners.value = []
  }
}
const selectPartner = (partner) => {
  partnerForm.value.PartnerName = partner
  showDropdown.value = false;
  errors.value.PartnerName = false;
}
const validatePartnerName = () => {
  const name = partnerForm.value.PartnerName;
  if (!partnerList.value.includes(name)) {
    errors.value.PartnerName = true;
    return false;
  }
  errors.value.PartnerName = false;
  return true;
};
const saveNewData = () => {
  // Prevent multiple submissions
  if (isSubmitting.value || props.isSaving) return;
  isSubmitting.value = true;

  const selectedOrg = OrganizationNames.value.find(org => org.value === userInfoString.organizationId);
    const payLoad={
      PartnerName: partnerForm.value.partnerName,
      partner_GSId: partnerForm.value.gsId,
      address: partnerForm.value.landmark + partnerForm.value.street + partnerForm.value.city + partnerForm.value.state +partnerForm.value.addresscountry +partnerForm.value.postalCode,
      phoneNumber: partnerForm.value.mobile,
      email: partnerForm.value.email,
      createdBy: userInfoString.username,
      organizationId: userInfoString.organizationId,
      organizationName: selectedOrg?.name
  }
  console.log(payLoad);
}

const closeAddProcess = () => {
  isSubmitting.value = false;
}

</script>

<style scoped>
.content-block {
    height: 100%;
    overflow-y: auto;
}

.row {
    margin-right: 0 !important;
    margin-left: 0 !important;
}

.input-container {
    position: relative;
    margin-bottom: 20px;
    padding-top: 4px;
    border-bottom: 1px solid #e9ecef;
}
.input-container:focus-within  {
 border-bottom: 1px solid #3A506B !important;
}
.input-container input,
.input-container select {
    width: 100%;
    border: none;
    background: transparent;
    outline: none;
    font-size: 14px;
    padding: 10px 10px 8px 10px;
    box-sizing: border-box;
}

.input-container label {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 14px;
    color: #6b6b6b;
    font-weight: normal;
    background: white;
    padding: 0 6px;
    transition: all .18s ease;
    pointer-events: none;
}

.input-container input:focus+label,
.input-container input:not(:placeholder-shown)+label,
.input-container select:focus+label,
.input-container select:not([value=""])+label {
    top: -8px;
    transform: none;
    font-size: 12px;
    color: #6b6b6b;
}

.input-container input:focus,
.input-container select:focus {
    border-bottom-color: #cfcfcf;
}

button {
    min-width: 100px;
}

.section-title {
    color: #263238;
    font-size: 14px;
    font-weight: 500;
    background: #F8F8F8;
    padding: 10px 15px 10px 15px;
    margin-bottom: 6px;
}

.search-btn {
    width: 110px;
    height: 36px;
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #3A506B !important;
    color: #FFFFFF;
}

.popup-footer {
    border-top: 1px solid #CBD5E1;
    margin-left: 1px;
}

.search-btn,
.search-btn:hover {
    width: 110px;
    height: 36px;
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #3A506B !important;
    color: #FFFFFF;
}

.disabled-search {
    background-color: var(--disabled-bg-color) !important;
    color: var(--disabled-text-color);
    border: none;
}

.btn[disabled] {
    cursor: not-allowed !important;
    pointer-events: all !important;
}

.adv-search-btn,
.adv-search-btn:hover,
.clear-btn,
.clear-btn:hover {
    height: 36px;
    background: var(--white-color) !important;
    border: 1px solid #455A64;
    border-radius: 5px;
    color: #455A64;
    font-size: 12px;
    text-transform: uppercase;
}

.clear-btn-w {
    width: 107px;
}

.protocol-container {
    position: relative;
    padding-left: 10px;
    margin-bottom: 20px;
    padding-top: 4px;
    border-bottom: 1px solid #e9ecef;
}

.protocol-container .form-label {
    position: absolute;
    left: 10px;
    top: -8px;
    background: white;
    padding: 0 6px;
    font-weight: 600;
    font-size: 12px;
    color: #111;
}

.protocol-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 10px;
}

.chip {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 20px;
    /* background-color: #FFFFFF; */
    cursor: pointer;
    font-size: 14px;
    /* border: 1px solid #ccc; */
    user-select: none;
    transition: background-color 0.3s;
     background-color: #E4F3FF;
}

.chip.active {
    background-color: #E4F3FF;
    color: #3A506B;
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
</style>
