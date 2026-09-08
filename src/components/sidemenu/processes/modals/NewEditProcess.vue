<template>
    <div class="container-fluid d-flex flex-column p-0  h-100">
        <div class="content-block border-top border-bottom py-2">
            <form v-if="formType === 'Partner'" @submit.prevent="submitForm">
                <div class="row m-0">
                <div class="col-12">
                    <div class="input-container">
                        <input type="text" v-model="editedItem.PartnerName" @input="onPartnerInput" id="partnerName" placeholder=" " required />
                        <label for="partnerName">Enter Partner Name</label>
                    </div>
                    <ul v-if="showDropdown && filteredPartners.length" class="dropdown-menu show">
                  <li class="dropdown-item" v-for="(partner, index) in filteredPartners" :key="index" @click="selectPartner(partner)">
                    {{ partner }}
                  </li>
                </ul>
                </div>
                <div class="col-12">
                         <div class="input-container">
                        <input name="email" v-model="editedItem.email" type="text" class="form-control" id="emailadress"
                            placeholder=" " autocomplete="off" @input="errors.email = false; validateEmail()">
                        <label for="emailadress" >Enter Email Adress</label>
                    </div>
                </div>
                <div class="col-6">
                      <div class="input-container">
                            <select class="form-select" id="country">
                            <option selected disabled>Select</option>
                               <option v-for="country in countries" :key="country.code" :value="country.code">
                                    {{ country.name }}
                                </option>
                        </select>
                        <label for="country" class="form-label">Select Country</label>
                    </div>
                </div>
                <div class="col-6">
                      <div class="input-container">
                        <input v-model="editedItem.phoneNumber" name="mobile" type="text" class="form-control" id="mobileNumber"
                        @input="updatePhoneNumber()"    placeholder="mobile number" autocomplete="off" @change="handleCountryCodeChange($event),validatePhoneNumber()"  @keypress="handleKeyPress">
                      <label for="mobileNumber" class="form-label">Enter Mobile Number</label>

                    </div>
                </div>
                <div class="col-12">
                    <div class="py-2 mb-2 bg-gray">
                        <p class="m-0 px-2">GS ID</p>
                    </div>
                      <div class="input-container">
                        <input v-model="editedItem.partner_GSId" name="gsid" type="text" class="form-control" id="gsid"
                            placeholder=" " autocomplete="off">
                         <label for="gsid" class="form-label">GS ID</label>
                    </div>
                </div>
                <div class="col-12">
                    <div class="py-2 mb-2 bg-gray">
                        <p class="m-0 px-2">ADDRESS</p>
                    </div>

                     <div class="input-container">
                        <input v-model="editedItem.street" name="street" type="text" class="form-control" id="streetadress" placeholder=" "
                            autocomplete="off">
                           <label for="streetadress" class="form-label">Enter Street Adress</label>

                    </div>
                </div>
                <div class="col-12">
                     <div class="input-container">
                        <input v-model="editedItem.landmark" name="landmark" type="text" class="form-control" id="landmark" placeholder=" "
                            autocomplete="off">
                         <label for="landmark" class="form-label">Land Mark</label>
                    </div>
                </div>
                <div class="col-6">
                     <div class="input-container">
                        <select v-model="editedItem.state" class="form-select" id="addState">
                            <option selected disabled>Select</option>
                            <option value="1">One</option>
                            <option value="2">Two</option>
                            <option value="3">Three</option>
                        </select>
                         <label for="addState" class="form-label">Select State</label>

                    </div>
                </div>
                <div class="col-6">
                     <div class="input-container">
                        <select v-model="editedItem.city" class="form-select" id="addCity">
                            <option selected disabled>Select</option>
                            <option value="1">One</option>
                            <option value="2">Two</option>
                            <option value="3">Three</option>
                        </select>
                        <label for="addCity" class="form-label">Select City</label>

                    </div>
                </div>
                <div class="col-6">
                     <div class="input-container">
                        <select v-model="editedItem.country" class="form-select" id="addCountry">
                            <option selected disabled>Select</option>
                            <option value="1">One</option>
                            <option value="2">Two</option>
                            <option value="3">Three</option>
                        </select>
                         <label for="addCountry" class="form-label">Select Country</label>

                    </div>
                </div>
                <div class="col-6">
                     <div class="input-container">
                        <input v-model="editedItem.landmark" name="street" type="text" class="form-control" id="addPostalCode"
                            placeholder="Postal code" autocomplete="off">
                     <label for="addPostalCode" class="form-label">Enter Postal code</label>
                    </div>
                </div>
            </div>
            </form>

            <form v-else-if="formType === 'Source'" @submit.prevent="submitForm">
                <div class="row m-0">
                    <div class="col-12">
                        <div class="input-container">
                            <input type="text" @input="onPartnerInput" id="partnerName" placeholder=" " required />
                            <label for="partnerName">Enter Partner Name</label>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">FILE PATTERN</p>
                        </div>

                        <div class="input-container">
                            <input name="filepatern" type="text" class="form-control" id="filepatern" placeholder=" "
                                autocomplete="off">
                            <label for="filepatern" class="form-label">Enter File Pattern</label>

                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">PROTOCOL</p>
                        </div>
                        <div class="mb-2">
                            <span class="content-chip" :class="{ active: sourceForm.protocol === 'FTP' }"
                                @click="sourceForm.protocol = 'FTP'">FTP</span>
                            <span class="content-chip" :class="{ active: sourceForm.protocol === 'SFTP' }"
                                @click="sourceForm.protocol = 'SFTP'"> SFTP</span>
                            <span class="content-chip" :class="{ active: sourceForm.protocol === 'HTTP' }"
                                @click="sourceForm.protocol = 'HTTP'">HTTP</span>
                            <span class="content-chip" :class="{ active: sourceForm.protocol === 'AS2' }"
                                @click="sourceForm.protocol = 'AS2'">AS2</span>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">Protocol Settings</p>
                        </div>
                    </div>
                    <div class="col-12" v-if="sourceForm.protocol === 'FTP' || sourceForm.protocol === 'SFTP'">
                        <div class="row m-0">
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="Url" type="text" id="Url" placeholder=" " required />
                                    <label for="Url">Url</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="port" type="text" id="port" placeholder=" " @input="errors.port = false, validatePort()" required />
                                    <label for="port">Url</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="uname" type="text" id="uname" placeholder=" " required />
                                    <label for="uname">User Name</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="password" type="password" id="password" placeholder=" " required />
                                    <label for="password">Password</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="inbound" type="text" id="inbound" placeholder=" " required />
                                    <label for="inbound">Inbound Directory</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="outbound" type="text" id="outbound" placeholder=" " required />
                                    <label for="outbound">Outbound Directory</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-12" v-if="sourceForm.protocol === 'HTTP'">
                        <div class="row m-0">
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="host" type="text" id="host" placeholder=" " required />
                                    <label for="host">Host</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="port" type="text" id="port" placeholder=" " required />
                                    <label for="port">Port</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="uname" type="text" id="uname" placeholder=" " required />
                                    <label for="uname">User Name</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="password" type="password" id="password" placeholder=" " required />
                                    <label for="password">Password</label>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="input-container">
                                    <input name="basepath" type="text" id="basepath" placeholder=" " required />
                                    <label for="basepath">Base Path</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-12" v-if="sourceForm.protocol === 'AS2'">
                        <div class="row m-0">
                            <div class="col-12 d-flex mb-2">
                                <div class="d-flex align-items-center">
                                    <input class="me-2" type="radio" name="partnerLevel" id="partnerLevel"
                                        value="Partner" v-model="sourceForm.as2Level">
                                    <label class="form-check-label me-2" for="partnerLevel">
                                        Partner Level
                                    </label>
                                </div>
                                <div class="d-flex align-items-center">
                                    <input class="me-2" type="radio" name="organizationLevel" id="organizationLevel"
                                        v-model="sourceForm.as2Level" value="Organization">
                                    <label class="form-check-label" for="organizationLevel">
                                        Organization Level
                                    </label>
                                </div>
                            </div>
                            <div class="col-12 p-0" v-if="sourceForm.as2Level === 'Partner'">
                                <div class="row m-0">
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="as2server" type="text" id="as2server" placeholder=" "
                                                required />
                                            <label for="as2server">AS2 Server Url</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="as2identy" type="text" id="as2identy" placeholder=" "
                                                required />
                                            <label for="as2identy">AS2 Identifier</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="partnerpath" type="file" id="partnerpath" placeholder=" " @change="handleCertFileUpload($event, 'partnerCertPath')"
                                                required />
                                            <label for="partnerpath">Partner Cert Path</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <select class="form-select" id="encryptionAlgo">
                                                <option selected disabled>Select</option>
                                                <option value="1">One</option>
                                                <option value="2">Two</option>
                                                <option value="3">Three</option>
                                            </select>
                                            <label for="encryptionAlgo" class="form-label">Encryption Algorithm</label>

                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <select class="form-select" id="signAlgo">
                                                <option selected disabled>Select</option>
                                                <option value="1">One</option>
                                                <option value="2">Two</option>
                                                <option value="3">Three</option>
                                            </select>
                                            <label for="signAlgo" class="form-label">Sign Algorithm</label>

                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12 p-0" v-if="sourceForm.as2Level === 'Organization'">
                                <div class="row m-0">
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="as2server" type="text" id="as2server" placeholder=" "
                                                required />
                                            <label for="as2server">AS2 Url</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="as2identy" type="text" id="as2identy" placeholder=" "
                                                required />
                                            <label for="as2identy">AS2 Identifier</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="as2port" type="text" id="as2port" placeholder=" " required />
                                            <label for="as2port">AS2 Port</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="orgcertiicate" type="file" id="orgcertiicate" placeholder=" "
                                                required />
                                            <label for="orgcertiicate">Organization Private Certificate</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="orgcertiicatepub" type="file" id="orgcertiicatepub"
                                                placeholder=" " required />
                                            <label for="orgcertiicatepub">Organization Public Certificate</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <input name="password" type="password" id="password" placeholder=" "
                                                required />
                                            <label for="as2port">Password</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <select class="form-select" id="encryptionAlgo">
                                                <option selected disabled>Select</option>
                                                <option value="1">One</option>
                                                <option value="2">Two</option>
                                                <option value="3">Three</option>
                                            </select>
                                            <label for="encryptionAlgo" class="form-label">Encryption Algorithm</label>

                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="input-container">
                                            <select class="form-select" id="signAlgo">
                                                <option selected disabled>Select</option>
                                                <option value="1">One</option>
                                                <option value="2">Two</option>
                                                <option value="3">Three</option>
                                            </select>
                                            <label for="signAlgo" class="form-label">Sign Algorithm</label>

                                        </div>
                                    </div>
                                    <div class="col-12">
                                        <div class="d-flex align-items-center">

                                            <label class="form-check-label me-2" for="mdnrequired">
                                                MDN Required
                                            </label>
                                            <input class="me-2" type="checkbox" name="mdnrequired" id="mdnrequired"
                                                value="Partner" v-model="sourceForm.mdnRequired">
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
            <form v-else-if="formType === 'Route'" @submit.prevent="submitForm">
                <div class="row m-0">
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="sender" id="sender" placeholder=" " required />
                            <label for="sender">Sender</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="receiver" id="receiver" placeholder=" " required />
                            <label for="receiver">Receiver</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="transactionType" id="transactionType" placeholder=" " required />
                            <label for="transactionType">Transaction Type</label>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">Message Type</p>
                        </div>
                        <div class="mb-2">
                            <span class="content-chip" :class="{ active: routeForm.messageType === 'X12' }"
                                @click="routeForm.messageType = 'X12'">X12</span>
                            <span class="content-chip" :class="{ active: routeForm.messageType === 'EDI FACT' }"
                                @click="routeForm.messageType = 'EDI FACT'"> EDI FACT</span>
                            <span class="content-chip" :class="{ active: routeForm.messageType === 'CSV' }"
                                @click="routeForm.messageType = 'CSV'">CSV</span>
                            <span class="content-chip" :class="{ active: routeForm.messageType === 'XML' }"
                                @click="routeForm.messageType = 'XML'">XML</span>
                            <span class="content-chip" :class="{ active: routeForm.messageType === 'JSON' }"
                                @click="routeForm.messageType = 'JSON'">JSON</span>
                            <span class="content-chip" :class="{ active: routeForm.messageType === 'FLAT FILE' }"
                                @click="routeForm.messageType = 'FLAT FILE'">FLAT FILE</span>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="mapName" id="mapName" placeholder=" " required />
                            <label for="mapName">Map Name</label>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="prerouteProcess" id="prerouteProcess" placeholder=" " required />
                            <label for="prerouteProcess">Pre Route Process</label>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="postRouteProcess" id="postRouteProcess" placeholder=" " required />
                            <label for="postRouteProcess">Post Route Process</label>
                        </div>
                    </div>
                </div>
            </form>
            <form v-else-if="formType === 'Split'" @submit.prevent="submitForm">
                <div class="row m-0">
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="sender" id="sender" placeholder=" " required />
                            <label for="sender">Sender</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="receiver" id="receiver" placeholder=" " required />
                            <label for="receiver">Receiver</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="transactionType" id="transactionType" placeholder=" " required />
                            <label for="transactionType">Transaction Type</label>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">Message Type</p>
                        </div>
                        <div class="mb-2">
                            <span class="content-chip" :class="{ active: splitForm.messageType === 'X12' }"
                                @click="splitForm.messageType = 'X12'">X12</span>
                            <span class="content-chip" :class="{ active: splitForm.messageType === 'EDI FACT' }"
                                @click="splitForm.messageType = 'EDI FACT'"> EDI FACT</span>
                            <span class="content-chip" :class="{ active: splitForm.messageType === 'CSV' }"
                                @click="splitForm.messageType = 'CSV'">CSV</span>
                            <span class="content-chip" :class="{ active: splitForm.messageType === 'XML' }"
                                @click="splitForm.messageType = 'XML'">XML</span>
                            <span class="content-chip" :class="{ active: splitForm.messageType === 'JSON' }"
                                @click="splitForm.messageType = 'JSON'">JSON</span>
                            <span class="content-chip" :class="{ active: splitForm.messageType === 'FLAT FILE' }"
                                @click="splitForm.messageType = 'FLAT FILE'">FLAT FILE</span>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">Split Required</p>
                        </div>
                        <div class="mb-2">
                            <span class="content-chip" :class="{ active: splitForm.splitRequired === true }"
                                @click="splitForm.splitRequired = true">True</span>
                            <span class="content-chip" :class="{ active: splitForm.splitRequired === false }"
                                @click="splitForm.splitRequired = false"> False</span>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="prerouteProcess" id="prerouteProcess" placeholder=" " required />
                            <label for="prerouteProcess">Pre Route Process</label>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="postRouteProcess" id="postRouteProcess" placeholder=" " required />
                            <label for="postRouteProcess">Post Route Process</label>
                        </div>
                    </div>
                </div>
            </form>
            <form v-else-if="formType === 'endPoint'" @submit.prevent="submitForm">
                <div class="row m-0">
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="sender" id="sender" placeholder=" " required />
                            <label for="sender">Sender</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="receiver" id="receiver" placeholder=" " required />
                            <label for="receiver">Receiver</label>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="transactionType" id="transactionType" placeholder=" " required />
                            <label for="transactionType">Transaction Type</label>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">Message Type</p>
                        </div>
                        <div class="mb-2">
                            <span class="content-chip" :class="{ active: endPointForm.messageType === 'X12' }"
                                @click="endPointForm.messageType = 'X12'">X12</span>
                            <span class="content-chip" :class="{ active: endPointForm.messageType === 'EDI FACT' }"
                                @click="endPointForm.messageType = 'EDI FACT'"> EDI FACT</span>
                            <span class="content-chip" :class="{ active: endPointForm.messageType === 'CSV' }"
                                @click="endPointForm.messageType = 'CSV'">CSV</span>
                            <span class="content-chip" :class="{ active: endPointForm.messageType === 'XML' }"
                                @click="endPointForm.messageType = 'XML'">XML</span>
                            <span class="content-chip" :class="{ active: endPointForm.messageType === 'JSON' }"
                                @click="endPointForm.messageType = 'JSON'">JSON</span>
                            <span class="content-chip" :class="{ active: endPointForm.messageType === 'FLAT FILE' }"
                                @click="endPointForm.messageType = 'FLAT FILE'">FLAT FILE</span>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">Batch OutputFiles Required</p>
                        </div>
                        <div class="mb-2">
                            <span class="content-chip" :class="{ active: endPointForm.batchOPfiles === true }"
                                @click="endPointForm.batchOPfiles = true">True</span>
                            <span class="content-chip" :class="{ active: endPointForm.batchOPfiles === false }"
                                @click="endPointForm.batchOPfiles = false"> False</span>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="py-2 mb-2 bg-gray">
                            <p class="m-0 px-2">80Bit Required</p>
                        </div>
                        <div class="mb-2">
                            <span class="content-chip" :class="{ active: endPointForm.eightyBit === true }"
                                @click="endPointForm.eightyBit = true">True</span>
                            <span class="content-chip" :class="{ active: endPointForm.eightyBit === false }"
                                @click="endPointForm.eightyBit = false"> False</span>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="sendChannelName" id="sendChannelName" placeholder=" " required />
                            <label for="sendChannelName">Send Channel Name</label>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="prerouteProcess" id="prerouteProcess" placeholder=" " required />
                            <label for="prerouteProcess">Pre Send Process</label>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="postRouteProcess" id="postRouteProcess" placeholder=" " required />
                            <label for="postRouteProcess">Post Send Process</label>
                        </div>
                    </div>
                  <div class="col-6">
                        <div class="input-container">
                            <input type="text" name="outputFileNamePattern" id="outputFileNamePattern" placeholder=" " required />
                            <label for="outputFileNamePattern">Output File Name Pattern</label>
                        </div>
                    </div>
                </div>
            </form>
        </div>
        <div class="action-block p-2 text-end">
            <button type="button" class="btn me-2 cancel-btn">Cancel</button>
            <button type="button" class="btn sucess-btn" @click="saveUpdateItem" >Update</button>
        </div>
    </div>
</template>
<!-- <script setup>
import { defineProps, defineEmits, ref,computed,reactive,onMounted } from 'vue'
import {RECEIVE_PROCESS_PATH,SPLIT_PROCESS_PATH,ROUTE_PROCESS_PATH,SEND_PROCESS_PATH,
  PARTNERS_PATH,REGISTER_USER_PATH,INCIDENTS_PATH,PROFILE_PATH} from '@/routepaths.js';
import {useRoute} from 'vue-router'
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import axios from 'axios';
// import { useUsersStore } from '@/store/users/UsersStore';

const route = ref(useRoute()) 
// const showPassword = ref(false);
const userInfoString = JSON.parse(sessionStorage.getItem('user_info'));

const props = defineProps({
showEditModal: {
  type: Boolean,
  required: true
},
selectedItem: {
  type: Object,
  default: null
}
})

const emit = defineEmits(['update', 'close'])

const editedItem = ref({ ...props.selectedItem})
console.log('editedItem',editedItem.value)
// route.value.path === RECEIVE_PROCESS_PATH || route.value.path === REGISTER_USER_PATH ? 
//                       editedItem.value['password'] = '' : null
// const getTitleName = computed(()=>{
//   let { path,name } = route.value;
//   path == RECEIVE_PROCESS_PATH ? name = 'Edit Receive Process' : ''
//   path == SPLIT_PROCESS_PATH ? name = 'Edit Split Process' : ''
//   path == SEND_PROCESS_PATH ? name =  'Edit Send Process' : ''
//   path == ROUTE_PROCESS_PATH ? name = 'Edit Route Process' : ''
//   return name
//  })
//  const errors = ref(null);
 const errors = ref({ phoneNumber: '', countryCode: '' }); // Initialize error object

// Receive Process - Create Connection
 if (route.value.path === RECEIVE_PROCESS_PATH) {
  errors.value = reactive({
    filePattern: '',
    PartnerName:'',
    // postReceiveChannel:'',
    protocolType:'',
    url: '',
    port: '',
    inboundDirectory:'',
    outboundDirectory: '',
    userName: '',
    password: '',
    basePath:'',
    httpHost:'',
    as2Url:'',
    as2_PORT:'',
    as2Identifier:'',
    partnerCertPath:'',
    as2PrivateKey:'',
    encryptionAlgorithm:'',
    signAlgorithm:'',
    Private_Cert:'',
    Public_Cert:'',
    mdnRequired:'',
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
    userId:'',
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


// const protocolItems = ref([
// { name: 'FTP', value: 'FTP' },
// { name: 'SFTP', value: 'SFTP' },
// { name: 'HTTP', value: 'HTTP' },
// // { name: 'FTPGET', value: 'FTPGET' },
// // { name: 'SFTPGET', value: 'SFTPGET' },
// { name: 'AS2', value: 'AS2' },
// // { name: 'JMS II', value: 'JMS II' },
// // { name: 'MQ', value: 'MQ' },
// // { name: 'EMAIL', value: 'EMAIL' },
// // { name: 'FILE', value: 'FILE' },
// ])

// const messageTypes = ref([
// { name: 'X12', value: 'X12'},
// { name: 'EDIFACT', value: 'EDIFACT'},
// { name: 'CSV', value: 'CSV'},
// { name: 'XML', value: 'XML'},
// { name: 'JSON', value: 'JSON'},
// { name: 'Flat File', value: 'Flat File'},
// ])

// const roleTypes = ref([
//   { name: 'Admin', value: 'admin' },
//   { name: 'Developer', value: 'developer' },
//   { name: 'Support Role', value: 'supportRole'},
//   { name: 'BA', value: 'ba' }
// ])

// const statusType = ref([
// { name: 'Open', value: 'open'},
// { name: 'Pending', value: 'pending'},
// { name: 'Resolved', value: 'resolved'},
// { name: 'Closed', value: 'closed'},
// ])

// const priorityType = ref([
// { name: 'Low', value: 'low'},
// { name: 'Medium', value: 'medium'},
// { name: 'High', value: 'high'},
// { name: 'Urgent', value: 'urgent'},
// ])
// const encryptionAlgorithmItems = ref([
//   { name: 'AES with 128-bit key', value: 'AES128_CBC' },
//   { name: 'AES with 192-bit key', value: 'AES192_CBC' },
//   { name: 'AES with 256-bit key', value: 'AES256_CBC' },
//   { name: 'Triple DES', value: 'DES_EDE3_CBC' },
// ])
// const signAlgorithmItems = ref([
//   { name: 'SHA1withRSA (legacy)', value: 'SHA1withRSA' },
//   { name: 'SHA224withRSA', value: 'SHA224withRSA' },
//   { name: 'SHA256withRSA (commonly used)', value: 'SHA256withRSA' },
//   { name: 'SHA384withRSA', value: 'SHA384withRSA' },
//   { name: 'SHA512withRSA (high security)', value: 'SHA-512' },
//   { name: 'NA', value: 'NA' },
// ])
// const partnerMDNItems = ref([
//   {name:'Syncronous(sign)',value:'Syncronous(sign)'},
//   {name:'Syncronous(unSign)',value:'Syncronous(unSign)'},
//   {name:'Asyncronous(sign)',value:'Asyncronous(sign)'},
//   {name:'Asyncronous(unSign)',value:'Asyncronous(unSign)'},
//   {name:'NA',value:'NA'}
// ])
// const orgMDNItems = ref([
//   {name:'Syncronous',value:'Syncronous'},
//   {name:'Asyncronous',value:'Asyncronous'},
//   {name:'NA',value:'NA'}
// ])

// const OrganizationNames = ref([
//   { name: 'Archents', value: 'archents_IARC056' },
//   { name: 'Aciana', value: 'aciana_IARC123' },
//   { name: 'Global organization', value: 'global_1234'}
// ])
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
  if (!hasPatternErrors()) {
    if (validateForm()) {
      if(editedItem.value.phoneNumber){
        editedItem.value.phoneNumber = `${selectedCountryCode.value} ${searchText.value}`
      }
      if (route.value.path === REGISTER_USER_PATH) {
        let allNA = false;
        let allUnchecked = false;
        const allScreensHaveAccess = Object.values(accessValues.value).every((access) => {
          if (typeof access === 'object') {
            return Object.values(access).some((val) => val !== '' && val.length > 0);
          } else {
            return access !== '' && access.length > 0;
          }
        });
        if (!allScreensHaveAccess) {
          alert('Please select at least one access for each screen');
          return;
        }
        if (Object.values(accessValues.value).every(access => {
          if (typeof access === 'object') {
            return Object.values(access).every(val => val === 'NA');
          } else {
            return access === 'NA';
          }
        })) {
          allNA = true;
        } else if (Object.values(accessValues.value).every(access => {
          if (typeof access === 'object') {
            return Object.values(access).every(val => val === '');
          } else {
            return access === '';
          }
        })) {
          allUnchecked = true;
        }
        if (allNA) {
          alert('Please select at least one non-NA access type');
          return;
        } else if (allUnchecked) {
          alert('Please select at least one access type');
          return;
        }
      }
      editedItem.value.modifiedBy = userInfoString.username;
      emit('update', { id: editedItem.value.id, ...editedItem.value });
      closeModal();
    } 
  }
}
const hasPatternErrors = () => {
  console.log(errors.value,'err')
  return Object.values(errors.value).some(error => error && error !== '');
}
const closeModal = () => {
emit('close');
resetForm()
}
const resetForm = ()=>{
    Object.entries(errors.value).forEach(([key]) => {
      errors.value[key] = false
});
}
const validateForm = ()=>{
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
        console.log(editedItem.value,'ifedit')
        if (
              key !== 'preSplit' && 
              key !== 'postSplit' && 
              key !== 'preRoute' && 
              key !== 'postRoute' && 
              key !== 'preSend' && 
              key !== 'postSend' && 
              key !== 'filePattern' &&
              key !== 'mdn_Required'
              )
            {
           errors.value[key] = editedItem.value[key]==='';
          
            }
      }
  }
  const errorValues = Object.values(errors.value);
  return !errorValues.includes(true);
}
const validatePhoneNumber = () => {
  if (!selectedCountryCode.value && searchText.value) {
    errors.value.phoneNumber = 'Please select a country code';
  } else if (selectedCountryCode.value && !searchText.value) {
    errors.value.phoneNumber = 'Please enter phone number';
  } else if (selectedCountryCode.value && searchText.value) {
    const phoneNumber = parsePhoneNumberFromString(selectedCountryCode.value + ' ' + searchText.value);
    if (phoneNumber && phoneNumber.isValid()) {
      errors.value.phoneNumber = false;
    } else {
      errors.value.phoneNumber = 'Please enter a valid phone number';
    }
  } else if (!selectedCountryCode.value && !searchText.value) {
    errors.value.phoneNumber = false;
  }
};
const searchText = ref('')
// const countryCodes = ['+91', '+1', '+44', '+86', '+49']; // Example country codes
const selectedCountryCode = ref('');
const handleCountryCodeChange = (event) => {
  const countryCode = event.target.value;
  editedItem.value.phoneNumber = `${countryCode} ${searchText.value}`;
};
const updatePhoneNumber = () => {
  editedItem.value.phoneNumber = `${selectedCountryCode.value} ${searchText.value}`;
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
  // const emailPattern = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;    it allows 1 digits before @
  const emailPattern = /^[a-zA-Z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (editedItem.value.email && !emailPattern.test(editedItem.value.email)) {
    errors.value.email = 'Invalid email';
  } else {
    errors.value.email = false;
  }
}

const validatePassword = () => {
  const pattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  // show error message on empty password fields
  //   if (!editedItem.value.password || editedItem.value.password.trim() === '') {
  //   errors.value.password = 'Please Enter Password';
  // }else
   if (editedItem.value.password && !pattern.test(editedItem.value.password)) {
    errors.value.password = 'Password must contain at least 8 characters, including one uppercase letter, one lowercase letter, one number, and one special character.';
  }else {
    errors.value.password = false;
  }
};
const validatePort = () => {
  const pattern = /^[0-9]+$/;
  if (editedItem.value.port && !pattern.test(editedItem.value.port)) {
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
// const originalScreens = ref({});
// Validate on component mount
onMounted(() => {
  // eslint-disable-next-line no-debugger
// debugger;
  // if(route.value.path===REGISTER_USER_PATH){
  // originalScreens.value = JSON.parse(JSON.stringify(editedItem.value.screens));
  // }
  if (editedItem.value.phoneNumber) {
    const parts = editedItem.value.phoneNumber.split(' ');
    if (parts.length === 2) {
      selectedCountryCode.value = parts[0];
      searchText.value = parts[1];
    } else {
      selectedCountryCode.value = ''; // Default or fallback country code if available
      searchText.value = editedItem.value.phoneNumber;
    }
  } else {
    selectedCountryCode.value = ''; // Handle cases with no phone number
    searchText.value = '';
  }
  validatePhoneNumber(); // Call validation function on component mount
  validatePassword()
});

const originalItem = ref({ ...props.selectedItem });
console.log('originalitem',originalItem.value)
let isFormDirty = computed(() => {
  return JSON.stringify(originalItem.value, (key, value) => typeof value === 'string' ? value.trim() : value) !==
    JSON.stringify(editedItem.value, (key, value) => typeof value === 'string' ? value.trim() : value);
});
const roles = {
  admin: {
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
         },
         { name: 'Submit File', value: 'submitFile', screenAccesibility: ['Read','Write','NA'],
          access: ['Read','Write']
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
     { name: 'Dynamic Mapping', value: 'dynamicmapping', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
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
  developer: {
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
      { name: 'Dynamic Mapping', value: 'dynamicmapping', screenAccesibility: ['Read','Write','NA'],
      access: ['Read','Write']
     },
      { name: 'UserGuide', value: 'userguide', screenAccesibility: ['Read','Download','NA'],access: ['Read'] },
    ],
  },
  ba: {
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
      { name: 'Dynamic Mapping', value: 'dynamicmapping', screenAccesibility: ['Read','Write','NA'],
      access: ['Read','Write']
     },
      { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read','download','NA'], access: ['Read'] },
    ],
  },
  supportRole: {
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
      { name: 'Dynamic Mapping', value: 'dynamicmapping', screenAccesibility: ['Read','Write','NA'],
      access: ['Read','Write']
     },
      { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read','download','NA'], access: ['Read'] },
    ],
  },
};
// const accessValues = computed(() => {
//   const values = {}; 
//   console.log(values,'vvvvvvvvvvvvvvvvvvvvv')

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
//   }
//   return values;
// });
const accessValues = computed(() => {
  const values = {};
  console.log(values,'accessvalues')
  if (editedItem.value.screens) {
    Object.keys(editedItem.value.screens).forEach((screen) => {
      const access = editedItem.value.screens[screen];
      if (typeof access === 'object') {
        Object.keys(access).forEach((subScreen) => {
          values[`${screen}.${subScreen}`] = access[subScreen].split(',');
        });
      } else {
        values[screen] = access.split(',');
      }
    });
  } else {
    const role = roles[editedItem.value.roleType];
    if (role && role.screens) {
      role.screens.forEach((screen) => {
        if (screen.subScreens) {
          screen.subScreens.forEach((subScreen) => {
            values[`${screen.value}.${subScreen.value}`] = subScreen.access;
          });
        } else {
          values[screen.value] = screen.access;
        }
      });
    }
  }
  return values;
});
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
const partnerList = ref([])               // Full list from API
const filteredPartners = ref([])          // Filtered list
const showDropdown = ref(false)
const fetchPartners = async () => {
  try {
   const userInfoString = JSON.parse(sessionStorage.getItem('user_info') || '{}');
    const orgId = String(userInfoString.organizationId || '')
    const response = await axios.get(`${process.env.VUE_APP_PARTNER_SEARCH_URI}`)
    partnerList.value = response.data
      .filter(item => String(item.organizationId) === orgId)  // filter by orgId
      .map(item => item.PartnerName); 
  } catch (error) {
    console.error('Failed to load partners:', error)
  }
}
onMounted(() => {
  fetchPartners()
})
// Filter list based on input
const onPartnerInput = (e) => {
  const value = e.target.value
  editedItem.value.PartnerName = value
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
  editedItem.value.PartnerName = partner
  showDropdown.value = false
  errors.value.PartnerName = false;
}
const validatePartnerName = () => {
  const name = editedItem.value.PartnerName;
  if (!partnerList.value.includes(name)) {
    errors.value.PartnerName = true;
    return false;
  }
  errors.value.PartnerName = false;
  return true;
};
</script> -->

<script setup>
// import {  } from 'vue';
import { ref,defineProps ,defineEmits,watch} from 'vue';

const props = defineProps({
    formType: {
        type: String,
        required: true
    },
    selectedItem: {
      type: Object,
      default: () => ({})
    }
});

const emit = defineEmits(['submit', 'cancel']);
const editedItem = ref({ ...props.selectedItem})
console.log(editedItem,'selectedItemdata')

// Correct: `form` should be a ref object
// const form = ref({
//     partnerName: '',
//     email: '',
//     country: '',
//     mobile: '',
//     gsId: ''
// });

// const countries = [
//     { code: 'IN', name: 'India' },
//     { code: 'US', name: 'United States' },
//     { code: 'UK', name: 'United Kingdom' }
// ];

const partnerForm = ref({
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

const sourceForm = ref({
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

const routeForm = ref({
    sender: '',
    receiver: '',
    transactionType: '',
    messageType: '',
    splitRequired: false,
    mapName: '',
    preRouteProcess: '',
    postRouteProcess: ''
});

const splitForm = ref({
    sender: '',
    receiver: '',
    transactionType: '',
    messageType: '',
    splitRequired: false,
    preSplitProcess: '',
    postSplitProcess: ''
});

const endPointForm = ref({
    sender: '',
    receiver: '',
    batchOPfiles: false,
    eightyBit: false,
    transactionType: '',
    messageType: '',
    preSelectsendProcess: '',
    postSelectsendProcess: '',
    channelName:'',
    outputName:''
});

function saveUpdateItem() {
    if (props.formType === 'Partner') {
        emit('submit', { type: 'Partner', data: partnerForm.value });
    } else if (props.formType === 'Source') {
        emit('submit', { type: 'Source', data: sourceForm.value });
    } else if (props.formType === 'Route') {
        emit('submit', { type: 'Route', data: routeForm.value });
    }   else if (props.formType === 'Split') {
        emit('submit', { type: 'Split', data: splitForm.value });
    }
}
// 🔑 Watch for changes and update editedItem when popup opens with new data
watch(
  () => props.selectedItem,
  (newVal) => {
    editedItem.value = { ...newVal };
    console.log("Popup prefill:", editedItem.value);
  },
  { immediate: true } // run immediately on mount
);
</script>


<style scoped>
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
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    width: 100%;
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

.container-fluid .content-block {
    overflow: auto;
}

.form-label {
    font-size: 14px;
    font-weight: 400;
}

.form-control,
.form-select {
    border: 1px solid #C4C4C4;
    border-radius: 5px;
    height: 36px;
    font-size: 13px;
}

.form-control:focus,
.form-select:focus {
    box-shadow: none;
}

.bg-gray {
    font-size: 14px;
    font-weight: 500;
    background-color: #f1f1f1 !important;
}

.cancel-btn {
    background-color: #E4F3FF;
    font-size: 14px;
    font-weight: 500;
    color: #3C678C;
}

.sucess-btn {
    background-color: #3A506B;
    font-size: 14px;
    font-weight: 500;
    color: #FFF;
}

.content-chip {
    font-size: 13px;
    border: 1px solid #C4C4C4;
    padding-block: 5px;
    padding-inline: 10px;
    border-radius: 10px;
    margin-right: 10px;
    margin-bottom: 10px;
    font-weight: 500;
    cursor: pointer;
    display: inline-block;
}

.content-chip.active {
    background-color: #C4C4C4;
    color: #FFF;
}

.form-check-label {
    font-size: 14px;
}
</style>
