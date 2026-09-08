<template>
    <div class="profile-layout">
            <aside class="sidebar">
                <ul>
                    <li @click="scrollToSection('basicInfo')" :class="{ active: activeSection === 'basicInfo' }">
                        <span class="tooltip-host" data-tooltip="Basic Info">
                            <img src="@/assets/newIcons/profile-basicinfo.png" alt="Basic Info" class="sidebar-icon" />
                        </span>
                    </li>
                    <li @click="scrollToSection('address')" :class="{ active: activeSection === 'address' }">
                        <span class="tooltip-host" data-tooltip="Address">
                            <img src="@/assets/newIcons/profileAddress.png" alt="Address" class="sidebar-icon" />
                        </span>
                    </li>
                    <li @click="scrollToSection('companyAddress')" :class="{ active: activeSection === 'companyAddress' }">
                        <span class="tooltip-host" data-tooltip="Company Address">
                            <img src="@/assets/newIcons/profileCompanyAdd.png" alt="Company Address" class="sidebar-icon" />
                        </span>
                    </li>
                    <li @click="scrollToSection('accountSecurity')" :class="{ active: activeSection === 'accountSecurity' }">
                        <span class="tooltip-host" data-tooltip="Account Security">
                            <img src="@/assets/newIcons/profileAccountSec.png" alt="Account Security" class="sidebar-icon" />
                        </span>
                    </li>
                    <!-- <li @click="scrollToSection('recentSecurityActivity')" :class="{ active: activeSection === 'recentSecurityActivity' }">
                        <img src="@/assets/newIcons/profileLogLoc.png" alt="Recent Security Activity" class="sidebar-icon" />
                    </li> -->
                </ul>
                <div class="logout-section" @click="signOut">
                    <span class="tooltip-host" data-tooltip="Logout">
                        <img src="@/assets/newIcons/logout.png" alt="Logout" class="sidebar-icon logout-icon" />
                    </span>
                </div>
            </aside>
        <div class="card-Height">
    
            <!-- Profile Card -->
            <div id="basicInfo" class="profile-card">
                <div class="cover"></div>
                <div class="profile-content">
                    <div class="profile-left">
                        <div class="profile_div">
                            <div class="avatar"> 
                                <img v-if="uploadedImage" :src="uploadedImage" alt="avatar" class="upload_image" />
                                <span v-else>{{ initials }}</span>
                            </div>
                            <div class="upload_icon" @click="triggerFileInput">
                                <span class="tooltip-host" data-tooltip="Upload Profile Picture">
                                    <img src="@/assets/newIcons/leading-icon.png" alt="upload" width="30" height="30" />
                                </span>
                                <!-- Hidden file input -->
                                <input type="file" ref="fileInput" @change="handleImageUpload" accept="image/*"
                                    style="display: none;" />
                            </div>
                        </div>
                        <div class="details">
                            <div class="fullName">{{ fullName }}</div>
                            <div class="email">{{ profile.email }}</div>
                            <div class="meta">
                                <span class="role">{{ formattedRoleType }}</span>
                                <!-- <span class="userid">#UserID: {{ profile.userId }}</span> -->
                            </div>
                        </div>
                    </div>

                    <div class="profile-right">
                        <div class="companyName">{{ profile.company }}</div>
                        <div class="location">{{ profile.location }}</div>
                    </div>

                    <button class="camera-btn">
                        <span class="tooltip-host" data-tooltip="Camera">
                            <img src="@/assets/newIcons/leading-icon.png" alt="Camera" width="30" height="30" />
                        </span>
                    </button>
                </div>
            </div>

            <!-- Information Form -->
            <div id="basicInfo" class="card-box">
                <div class="section-header">BASIC INFORMATION</div>
                <div class="info-form form-grid section-content">
                    <div class="row">
                        <div class="col-lg-6">
                            <div class="input-container">
                                <input type="text" id="firstName" v-model="form.FirstName" placeholder=" " required />
                                <label for="firstName">First Name</label>
                            </div>
                        </div>
                        <div class="col-lg-6">
                            <div class="input-container">
                                <input type="text" id="middleName" v-model="form.MiddleName" placeholder=" " />
                                <label for="middleName">Middle Name</label>
                            </div>
                        </div>
                        <div class="col-lg-6">
                            <div class="input-container">
                                <input type="text" id="lastName" v-model="form.LastName" placeholder=" " />
                                <label for="lastName">Last Name</label>
                            </div>
                        </div>
                        <div class="col-lg-6">
                            <div class="input-container">
                                <input type="email" id="email" v-model="form.email" placeholder=" " />
                                <label for="email">Email</label>
                            </div>
                        </div>
                        <div id="address" class="section-header">ADDRESS</div>
                        <div class="row">
                            <div class="col-lg-6 pt-3">
                                <div class="input-container">
                                    <input type="text" id="streetName" v-model="form.Address.Street" placeholder=" "
                                        required />
                                    <label for="streetName">Street Name</label>
                                </div>
                            </div>
                            <div class="col-lg-6 pt-3">
                                <div class="input-container">
                                    <input type="text" id="landmark" v-model="form.Address.Landmark" placeholder=" " />
                                    <label for="landmark">Landmark</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <select id="addcountry" class="" v-model="form.Address.Country" placeholder=" " required>
                                        <option value="" style="padding: 30px;">Select Country</option>
                                        <option v-for="country in countries" :key="country.code" :value="country.name">
                                            {{ country.name }}
                                        </option>
                                    </select>
                                    <label for="addcountry">Country</label>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="input-container">
                                    <select id="country" class="" v-model="form.Address.State" placeholder=" " required
                                        :aria-busy="loadingStates">
                                        <template v-if="loadingStates">
                                            <option value="" disabled selected>Loading…</option>
                                        </template>
                                        <template v-else>
                                            <option value="">Select State</option>
                                            <option v-if="showNAState" value="N/A">N/A</option>
                                            <option v-for="state in statesList || []" :key="state.state" :value="state.state">
                                                {{ state.state }}
                                            </option>
                                        </template>
                                    </select>
                                    <label for="country">State/Province</label>
                                </div>
                            </div>

                            <!-- city Input -->
                            <div class="col-md-6">
                                <div class="input-container">
                                    <select id="city" v-model="form.Address.City" placeholder=" " required
                                        :aria-busy="loadingCities">
                                        <template v-if="loadingCities">
                                            <option value="" disabled selected>Loading…</option>
                                        </template>
                                        <template v-else>
                                            <option value="">Select City</option>
                                            <option v-if="showNACity" value="N/A">N/A</option>
                                            <option v-for="city in citiesList || []" :key="city" :value="city">
                                                {{ city }}
                                            </option>
                                        </template>
                                    </select>
                                    <label for="city">City</label>
                                </div>
                            </div>
                            <!--  postal code Input -->
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="postalCode" v-model="form.Address.Postal" placeholder=" "
                                        @input="handlePostalInput($event, 'Address')" required />
                                    <label for="postalCode">ZIP Code</label>
                                </div>
                                <div v-if="formErrors.addressPostal" class="error-message">{{ formErrors.addressPostal }}</div>
                            </div>
                            <div class="col-12 text-end" v-if="isBasicSectionDirty">
                                <button
                                  class="btn-reset"
                                  @click="resetBasicSection"
                                  :disabled="isSaving">
                                  Reset
                                </button>
                                <button
                                  class="btn-save"
                                  @click="saveForm"
                                  :disabled="isSaving"
                                >
                                  {{ isSaving ? 'Saving...' : 'Save' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="companyAddress" class="card-box">
                <div class="section-header">COMPANY ADDRESS</div>
                <div class="info-form form-grid section-content">
                    <div class="row">
                        <div class="col-lg-12">
                            <div class="input-container">
                                <input type="text" id="companyName" v-model="form.organizationName" placeholder=" "
                                    required />
                                <label for="companyName">Company Name</label>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-lg-6 pt-2">
                                <div class="input-container">
                                    <input type="text" id="companyStreet" v-model="form.CompanyAddress.Street" placeholder=" "
                                        required />
                                    <label for="companyStreet">Street Name</label>
                                </div>
                            </div>
                            <div class="col-lg-6 pt-2">
                                <div class="input-container">
                                    <input type="text" id="companyLandmark" v-model="form.CompanyAddress.Landmark"
                                        placeholder=" " />
                                    <label for="companyLandmark">Landmark</label>
                                </div>
                            </div>
                            <!-- Company Country -->
                            <div class="col-md-6">
                                <div class="input-container">
                                    <select id="companyCountry" class="" v-model="form.CompanyAddress.Country" placeholder=" "
                                        required>
                                        <option value="" style="padding: 30px;">Select Country</option>
                                        <option v-for="country in countries" :key="country.code" :value="country.name">
                                            {{ country.name }}
                                        </option>
                                    </select>
                                    <label for="companyCountry">Country</label>
                                </div>
                            </div>
                            <!-- Company State -->
                          <div class="col-md-6">
                                <div class="input-container">
                                    <select id="companyState" v-model="form.CompanyAddress.State" required
                                        :aria-busy="loadingCompanyStates">
                                      <template v-if="loadingCompanyStates">
                                          <option value="" disabled selected>Loading…</option>
                                      </template>
                                      <template v-else>
                                          <option value="">Select State</option>
                                          <option v-if="showNACompanyState" value="N/A">N/A</option>
                                          <option v-for="s in companyStatesList" :key="s.state" :value="s.state">
                                            {{ s.state }}
                                          </option>
                                      </template>
                                    </select>
                                    <label for="companyState">State/Province</label>
                                </div>
                            </div>

                            <!-- Company City -->
                            <div class="col-md-6">
                                <div class="input-container">
                                    <select id="companyCity" v-model="form.CompanyAddress.City" required
                                        :aria-busy="loadingCompanyCities">
                                      <template v-if="loadingCompanyCities">
                                          <option value="" disabled selected>Loading…</option>
                                      </template>
                                      <template v-else>
                                          <option value="">Select City</option>
                                          <option v-if="showNACompanyCity" value="N/A">N/A</option>
                                          <option v-for="c in companyCitiesList" :key="c" :value="c">
                                            {{ c }}
                                          </option>
                                      </template>
                                    </select>
                                    <label for="companyCity">City</label>
                                </div>
                            </div>
                            <!-- Company Postal Code -->
                            <div class="col-md-6">
                                <div class="input-container">
                                    <input type="text" id="companyPostalCode" v-model="form.CompanyAddress.Postal"
                                        placeholder=" " @input="handlePostalInput($event, 'CompanyAddress')" required />
                                    <label for="companyPostalCode">ZIP Code</label>
                                </div>
                                <div v-if="formErrors.companyPostal" class="error-message">{{ formErrors.companyPostal }}</div>
                            </div>
                            <div class="col-12 text-end" v-if="isCompanyAddressSectionDirty">
                                <button
                                  class="btn-reset"
                                  @click="resetCompanyAddressSection"
                                  :disabled="isSaving"
                                >
                                  Reset
                                </button>
                                <button
                                  class="btn-save"
                                  @click="saveForm"
                                  :disabled="isSaving"
                                >
                                  {{ isSaving ? 'Saving...' : 'Save' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="accountSecurity" class="card-box">
                <div class="section-header">ACCOUNT SECURITY</div>
                <div class="info-form form-grid section-content">
                    <div class="row">
                        <div class="col-lg-6">
                            <div class="input-container">
                                <input type="text" id="password" v-model="form.password" placeholder=" " required />
                                <label for="password">Old Password</label>
                            </div>
                            <div v-if="formErrors.password" class="error-message">{{ formErrors.password }}</div>
                        </div>
                        <div class="row">
                            <div class="col-lg-6 pt-2">
                                <div class="input-container">
                                  <input type="text" id="newPassword" v-model="form.new_password" placeholder=" "
                                      required />
                                  <label for="newPassword">New Password</label>
                                </div>
                                <div v-if="formErrors.new_password" class="error-message">
                                  {{ formErrors.new_password }}
                                </div>
                            </div>
                            <div class="col-lg-6 pt-2">
                              <div class="input-container">
                                <input type="text" id="conifrmPassword" v-model="form.conifrmPassword"
                                    placeholder=" " />
                                <label for="conifrmPassword">Confirm Password</label>
                              </div>
                              <div v-if="formErrors.conifrmPassword" class="error-message">
                                {{ formErrors.conifrmPassword }}
                              </div>                            </div>
                            <div class="col-12 text-end" v-if="isAccountSecuritySectionDirty">
                                <button
                                  class="btn-reset"
                                  @click="resetAccountSecuritySection"
                                  :disabled="isSaving"
                                >
                                  Reset
                                </button>
                                <button class="btn-save" :disabled="isUpdateDisabled || isSaving" @click="saveForm">{{ isSaving ? 'Updating...' : 'Update' }}</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="accountSecurity" class="card-box pt-4">
              <div class="section-header">ROLE ACCESS</div>
              <div class="info-form section-content">
                <div class="sub-header">
                    USER ACCESS
                </div>
                <div class="para">Assign Screen-Level Permissions To Control How This User Interacts With The
                    System.
                </div>
                <table class="role-access-table">
                  <thead>
                    <tr>
                      <th class="module-col">Module</th>
                      <th v-for="perm in permissions" :key="perm" class="perm-col">
                        {{ permLabels[perm] }}
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    <template v-for="module in modules" :key="module.name">

                      <!-- PARENT ROW -->
                      <tr class="parent-row">
                        <td class="moduleName" @click="toggleExpand(module)" style="cursor:pointer">
                          {{ module.name }}
                          <span v-if="module.submodules" class="tooltip-host" :data-tooltip="module.expanded ? 'Collapse' : 'Expand'">
                            <img
                              :src="module.expanded ? arrowDown : arrowUp"
                              style="cursor: pointer; width: 14px; height: 14px;"
                              alt="toggle"
                            />
                          </span>
                        </td>

                        <!-- Show checkboxes if NO submodules -->
                        <template v-if="!module.submodules">
                          <td v-for="perm in permissions" :key="perm">
                            <template v-if="module.screenAccessibility && module.screenAccessibility.includes(Object.keys(permMapping).find(key => permMapping[key] === perm))">
                              <label class="custom-checkbox">
                                <input type="checkbox" v-model="module[perm]" />
                                <span class="checkmark">
                                  <img src="@/assets/newIcons/tick.png" alt="tick" />
                                </span>
                              </label>
                            </template>
                          </td>
                        </template>

                        <!-- Empty cells for parent that has submodules -->
                        <template v-else>
                          <td v-for="perm in permissions" :key="perm"></td>
                        </template>
                      </tr>

                      <!-- SUBMODULE ROWS -->
                      <tr
                        v-for="sub in module.submodules || []"
                        :key="sub.name"
                        v-show="module.expanded"
                        class="sub-row"
                      >
                        <td class="moduleName submodule">
                          {{ sub.name }}
                        </td>

                        <td v-for="perm in permissions" :key="perm">
                          <template v-if="sub.screenAccessibility && sub.screenAccessibility.includes(Object.keys(permMapping).find(key => permMapping[key] === perm))">
                            <label class="custom-checkbox">
                              <input type="checkbox" v-model="sub[perm]" />
                              <span class="checkmark">
                                <img src="@/assets/newIcons/tick.png" alt="tick" />
                              </span>
                            </label>
                          </template>
                        </td>
                      </tr>

                    </template>
                  </tbody>

                </table>


                <div class="d-flex justify-content-end mt-2" v-if="isRoleAccessDirty">
                    <button
                      class="btn-reset"
                      @click="resetRoleAccessSection"
                    >
                      Reset
                    </button>
                    <button
                      class="btn-save"
                      @click="requestRole"
                    >
                      Request For Role
                    </button>
                    <!-- Include the modal component -->
                    <!-- <RoleRequest v-if="showRoleModal" @close="showRoleModal = false"
                        @submit="handleRoleSubmit" /> -->
                </div>
              </div>
            </div>
            <!-- <div id="recentSecurityActivity" class="card-box">
                <div class="section-header">RECENT SECURITY ACTIVITY</div>

                <div class="section-content activity-log">
                    <div class="activity-item d-flex align-items-center justify-content-between p-2">
                        <div class="activity-icon d-flex align-items-center">
                            <div class="sec-logo">
                                <img src="@/assets/newIcons/Frame.png" alt="logo" class="security_logo" />
                            </div>
                            <div class="">
                                <div class="activity-text">New Sign-In On An Unrecognized Device</div>
                                <div class="addresstext">Telangana, India</div>
                            </div>
                        </div>
                        <div class="activity-time">
                            August 19, 7:41 AM
                        </div>
                    </div>
                    <div class="activity-item d-flex align-items-center justify-content-between p-2">
                        <div class="activity-icon d-flex align-items-center">
                            <div class="sec-logo">
                                <img src="@/assets/newIcons/Frame.png" alt="logo" class="security_logo" />
                            </div>
                            <div class="">
                                <div class="activity-text">New Sign-In On An Unrecognized Device</div>
                                <div class="addresstext">Telangana, India</div>
                            </div>
                        </div>
                        <div class="activity-time">
                            August 19, 7:41 AM
                        </div>
                    </div>
                    <div class="activity-item d-flex align-items-center justify-content-between p-2">
                        <div class="activity-icon d-flex align-items-center">
                            <div class="sec-logo">
                                <img src="@/assets/newIcons/Frame.png" alt="logo" class="security_logo" />
                            </div>
                            <div class="">
                                <div class="activity-text">New Sign-In On An Unrecognized Device</div>
                                <div class="addresstext">Telangana, India</div>
                            </div>
                        </div>
                        <div class="activity-time">
                            August 19, 7:41 AM
                        </div>
                    </div>
                </div>

                <-- Repeat activity-item for multiple entries if needed ->
            </div> -->


        </div>
    </div>
    <RoleRequest v-if="showRoleModal"></RoleRequest>
</template>

<script setup>
import { reactive, computed, ref,onMounted,watch } from 'vue';
import RoleRequest from './processes/modals/RoleRequest.vue';
import { useProfileStore } from '@/store/profile/profileStore';
import arrowDown from '@/assets/newIcons/down-arrow.png';
import arrowUp from "@/assets/newIcons/top-arrow.png";
import { encryptPwd } from '@/utils/crypto';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import axios from 'axios';
import { postcodeValidator } from 'postcode-validator';

const userInfo = JSON.parse(localStorage.getItem('user_info'));
const router = useRouter()
// import axios from 'axios';
const showRoleModal = ref(false);
const uploadedImage = ref(null);
const profileStore = useProfileStore();
const activeSection = ref("basicInfo");
const user = {
  fullName: userInfo.username,
};
function toggleExpand(module) {
  module.expanded = !module.expanded
}
const profile = computed(() => profileStore.data[0] || {});
onMounted(async () => {
  await profileStore.loadData();
  if (profileStore.data[0]) {
    const p = profileStore.data[0];

    // Ensure Address and CompanyAddress are objects
    if (!p.Address) p.Address = {
      Street: '',
      City: '',
      State: '',
      Postal: '',
      Country: '',
      Landmark: ''
    };

    if (!p.CompanyAddress) p.CompanyAddress = {
      Street: '',
      City: '',
      State: '',
      Postal: '',
      Country: '',
      Landmark: '',
      CompanyName: ''
    };

    populateForm(p);

    // Take deep-copy snapshots AFTER the form and modules are populated.
    initialFormSnapshot.value = JSON.parse(JSON.stringify(form));
    initialModulesSnapshot.value = JSON.stringify(modules.value);
  }
});

const initials = computed(() =>
    user.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
);
const fullName = computed(() => {
  const p = profile.value;
  if (!p) return '';
  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';
  return `${capitalize(p.FirstName)} ${capitalize(p.LastName)}`.trim();
});

// Format role type with spaces between words (e.g., "SuperAdmin" -> "Super Admin")
const formattedRoleType = computed(() => {
  const roleType = profile.value?.roleType;
  if (!roleType) return '';
  return roleType.replace(/([a-z])([A-Z])/g, '$1 $2');
});

const form = reactive({
  FirstName: '',
  MiddleName: '',
  LastName: '',
  email: '',
  Address: {
    Street: '',
    City: '',
    State: '',
    Postal: '',
    Country: '',
    Landmark: ''
  },
  CompanyAddress: {
    Street: '',
    City: '',
    State: '',
    Postal: '',
    Country: '',
    Landmark: '',
    CompanyName: ''
  },
  password: '',
  new_password: '',
  conifrmPassword: '',
  modifiedBy: userInfo.username,
  organizationId: userInfo.organizationId,
  organizationName: userInfo.organizationName,
});

// Keep an immutable snapshot of the form as loaded from the API.
// We use this to know if a particular section has been changed.
const initialFormSnapshot = ref(null);

// function scrollToSection(sectionId) {
//   const section = document.getElementById(sectionId);
//   const container = document.querySelector('.card-Height');

//   if (section && container) {
//     container.scrollTo({
//       top: section.offsetTop - container.offsetTop,
//       behavior: "smooth",
//     });
//   }
// }
const scrollToSection = (id) => {
  const section = document.getElementById(id);
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  activeSection.value = id; // Highlight only on click
};
const formErrors = reactive({
  password: '',
  new_password: '',
  conifrmPassword: '',
  addressPostal: '',
  companyPostal: ''
});

// ---- Per‑section dirty tracking ----

const isBasicSectionDirty = computed(() => {
  if (!initialFormSnapshot.value) return false;
  const init = initialFormSnapshot.value;

  return (
    form.FirstName !== init.FirstName ||
    form.MiddleName !== init.MiddleName ||
    form.LastName !== init.LastName ||
    form.email !== init.email ||
    // Address fields that belong to the first "Basic / Address" card
    form.Address.Street !== init.Address.Street ||
    form.Address.City !== init.Address.City ||
    form.Address.State !== init.Address.State ||
    form.Address.Postal !== init.Address.Postal ||
    form.Address.Country !== init.Address.Country ||
    form.Address.Landmark !== init.Address.Landmark
  );
});

const isCompanyAddressSectionDirty = computed(() => {
  if (!initialFormSnapshot.value) return false;
  const init = initialFormSnapshot.value;

  return (
    form.organizationName !== init.organizationName ||
    form.CompanyAddress.Street !== init.CompanyAddress.Street ||
    form.CompanyAddress.City !== init.CompanyAddress.City ||
    form.CompanyAddress.State !== init.CompanyAddress.State ||
    form.CompanyAddress.Postal !== init.CompanyAddress.Postal ||
    form.CompanyAddress.Country !== init.CompanyAddress.Country ||
    form.CompanyAddress.Landmark !== init.CompanyAddress.Landmark ||
    form.CompanyAddress.CompanyName !== init.CompanyAddress.CompanyName
  );
});

const isAccountSecuritySectionDirty = computed(
  () => !!(form.password || form.new_password || form.conifrmPassword)
);

// Track whether Role Access table has been modified.
const initialModulesSnapshot = ref(null);

const isRoleAccessDirty = computed(() => {
  if (!initialModulesSnapshot.value) return false;
  const current = JSON.stringify(modules.value);
  const initial = initialModulesSnapshot.value;
  return current !== initial;
});

const passwordsMatch = computed(
  () => form.new_password && form.conifrmPassword && form.new_password === form.conifrmPassword
);

const passwordDifferent = computed(
  () => form.password && form.new_password && form.password !== form.new_password
);

const isUpdateDisabled = computed(() => {
  // Disable if nothing has been typed in this section OR any validation rule fails
  return (
    !isAccountSecuritySectionDirty.value ||
    !form.password ||
    !form.new_password ||
    !form.conifrmPassword ||
    !passwordsMatch.value ||
    !passwordDifferent.value
  );
});
// const allSame = computed(() =>
//   form.password && form.new_password && form.conifrmPassword &&
//   form.password === form.new_password && form.new_password === form.conifrmPassword
// );
//  Watch for validation messages dynamically
// Watch for password field changes to clear API errors
watch(
  [() => form.password, () => form.new_password, () => form.conifrmPassword],
  () => {
    // Clear previous API or validation errors
    formErrors.password = '';
    formErrors.new_password = '';
    formErrors.conifrmPassword = '';

    const passwordsMatch = form.new_password && form.conifrmPassword && form.new_password === form.conifrmPassword;
    const allSame = form.password && form.new_password && form.conifrmPassword &&
      form.password === form.new_password && form.new_password === form.conifrmPassword;

    // Validation logic
    if (form.new_password && !form.conifrmPassword) {
      formErrors.conifrmPassword = 'Confirm Password is required';
    }  if (form.new_password && form.conifrmPassword && !form.password ) {
      formErrors.password = 'Password is required';
    } else if (form.new_password && form.conifrmPassword && !passwordsMatch) {
      formErrors.new_password = 'New Password and Confirm Password must match';
      formErrors.conifrmPassword = 'New Password and Confirm Password must match';
    } else if (allSame) {
      formErrors.new_password = 'New Password must be different from Old Password';
      formErrors.password = 'New Password must be different from Old Password';
    }
  }
);

// Loading state to prevent multiple clicks
const isSaving = ref(false);

async function saveForm() {
  // Prevent multiple clicks
  if (isSaving.value) return;
  
  isSaving.value = true;
  try {
     // Clear previous errors
    formErrors.password = '';
    formErrors.new_password = '';
    formErrors.conifrmPassword = '';
    // Encrypt passwords if present
    const encryptedPassword = form.password ? await encryptPwd(form.password) : '';
    const encryptedNewPassword = form.new_password ? await encryptPwd(form.new_password) : '';
    const encryptedConfirmPassword = form.conifrmPassword ? await encryptPwd(form.conifrmPassword) : '';

    // Merge original profile data with updated form
    const reqObj = {
      ...profile.value,        // original profile data (contains phoneNumber, userId, roleType, screens, etc.)
      ...form,                 // updated form fields (overwrites matching fields in profile.value)
      password: encryptedPassword,
      new_password: encryptedNewPassword,
      conifrmPassword: encryptedConfirmPassword,
      modifiedBy: userInfo.username,
      organizationId: userInfo.organizationId,
      organizationName: userInfo.organizationName,
    };

    console.log('Payload to send:', reqObj);
    const response = await profileStore.updatedData(reqObj);
    console.log('Response from store:', response);

    // ✅ Check response and show toaster
    if (response === 'ok') {
      toast.success('Profile updated successfully!', { autoClose: 1500 });

      // Refresh the initial snapshot so all section save buttons
      // go back to disabled until the next change.
      initialFormSnapshot.value = JSON.parse(JSON.stringify(form));
    } // If the API returns a specific message
    else if (typeof response === 'string') {
      formErrors.password = response; // directly assign string
    } else {
      toast.error('Failed to update profile. Please try again.', { autoClose: 1500 });
    }

    console.log('Profile updated successfully');
  } catch (err) {
    console.error('Profile update error:', err);
  } finally {
    isSaving.value = false;
  }
}

// Reset functions for each section
const resetBasicSection = () => {
  if (!initialFormSnapshot.value) return;
  const init = initialFormSnapshot.value;
  
  form.FirstName = init.FirstName || '';
  form.MiddleName = init.MiddleName || '';
  form.LastName = init.LastName || '';
  form.email = init.email || '';
  form.Address.Street = init.Address?.Street || '';
  form.Address.City = init.Address?.City || '';
  form.Address.State = init.Address?.State || '';
  form.Address.Postal = init.Address?.Postal || '';
  form.Address.Country = init.Address?.Country || '';
  form.Address.Landmark = init.Address?.Landmark || '';
  formErrors.addressPostal = '';
};

const resetCompanyAddressSection = () => {
  if (!initialFormSnapshot.value) return;
  const init = initialFormSnapshot.value;
  
  form.organizationName = init.organizationName || '';
  form.CompanyAddress.Street = init.CompanyAddress?.Street || '';
  form.CompanyAddress.City = init.CompanyAddress?.City || '';
  form.CompanyAddress.State = init.CompanyAddress?.State || '';
  form.CompanyAddress.Postal = init.CompanyAddress?.Postal || '';
  form.CompanyAddress.Country = init.CompanyAddress?.Country || '';
  form.CompanyAddress.Landmark = init.CompanyAddress?.Landmark || '';
  form.CompanyAddress.CompanyName = init.CompanyAddress?.CompanyName || '';
  formErrors.companyPostal = '';
};

const resetAccountSecuritySection = () => {
  form.password = '';
  form.new_password = '';
  form.conifrmPassword = '';
  formErrors.password = '';
  formErrors.new_password = '';
  formErrors.conifrmPassword = '';
};

const resetRoleAccessSection = () => {
  if (!initialModulesSnapshot.value) return;
  modules.value = JSON.parse(initialModulesSnapshot.value);
};

// ZIP Code validation handler
const handlePostalInput = (event, section) => {
  // eslint-disable-next-line no-debugger
debugger;
  const selectedCountryName = form[section].Country;
  const matchedCountry = countries.find(
    (c) => c.name === selectedCountryName
  );
  const countryCode = matchedCountry?.code || "";
  let value = event.target.value.toUpperCase();

  // Determine which error field to update
  const errorField = section === 'Address' ? 'addressPostal' : 'companyPostal';

  if (!countryCode) {
    event.target.value = value;
    form[section].Postal = value;
    formErrors[errorField] = '';
    return;
  }

  // Countries that only allow numeric postal codes
  const numericOnlyCountries = ["IN", "AE", "SA", "DE", "FR", "ES", "IT", "CN"];

  if (numericOnlyCountries.includes(countryCode)) {
    value = value.replace(/\D/g, "");
  } else {
    value = value.replace(/[^A-Z0-9 -]/g, "");
  }

  event.target.value = value;
  form[section].Postal = value;

  if (!value) {
    formErrors[errorField] = "";
    return;
  }

  // Validate using postcodeValidator
  try {
    const isValid = postcodeValidator(value, countryCode);

    formErrors[errorField] = isValid
      ? ""
      : "Please enter valid ZIP code for selected country";
  } catch (err) {
    // Unsupported country - skip validation
    formErrors[errorField] = "";
  }
};

// const states = ref([]);
//     const onCountryChange = async () => {
//        // eslint-disable-next-line no-debugger
// debugger;
//       if (!form.CompanyAddress.Country) {
//         states.value = [];
//         form.CompanyAddress.State = '';
//         return;
//       }

//       try {
//         const reqObj = { CountryName: form.CompanyAddress.Country };
//         console.log(reqObj,'rrrrrrrrrrrr')
//         const headers = { 'Content-Type': 'text/plain' };
//         const response = await axios.post("https://dexa.archents.com/api/commonChannel/GeoNames", JSON.stringify(reqObj), { headers });
        
//         // Assuming response.data is an array of states like [{ code: '01', name: 'State1' }, ...]
//         states.value = response.data || [];
//         form.CompanyAddress.State = ''; // reset selected state
//       } catch (error) {
//         console.error('Error fetching states:', error);
//         states.value = [];
//       }
//     };


// const modules = reactive([
//     { name: 'DASHBOARD', view: true, edit: false, delete: false, upload: false, download: false, addNew: false ,Na:true},
//     {
//     name: 'PARTNER PROCESS HUB',
//     expanded: false, 
//     // 👇 add submodules
//     submodules: [
//       {name: 'Trading Partners',view: true,edit: false,delete: false,upload: false,download: false,addNew: false,Na:true},
//       {name: 'Connections', view: true,edit: true,delete: true,upload: true,download: true,addNew: true,Na:true},
//       {name: 'Data Handling',view: true, edit: false,delete: false,upload: false,download: true,addNew: false,Na:true},
//       {name: 'Transformations',view: true, edit: false,delete: false,upload: false,download: true,addNew: false,Na:true},
//       {name: 'End Points',view: true, edit: false,delete: false,upload: false,download: true,addNew: false,Na:true}
//     ]
//   },
//     { name: 'DOCUMENTS', view: true, edit: false, delete: false, upload: false, download: false, addNew: false,Na:true },
//     { name: 'MAPPINGS', view: true, edit: false, delete: false, upload: false, download: false, addNew: false ,Na:true},
//      {
//         name: 'Reports',
//         expanded: false, 
//         submodules: [
//           { name: 'Transaction Reports', view: true,edit: false,delete: false,upload: false,download: false,addNew: false,Na:true },
//           { name: 'Customer Reports',view: true,edit: false,delete: false,upload: false,download: false,addNew: false,Na:true }
//         ],
//       },
//     { name: 'INCIDENTS', view: true, edit: false, delete: false, upload: false, download: false, addNew: false,Na:true },
//     { name: 'USERS', view: true, edit: false, delete: false, upload: false, download: false, addNew: false,Na:true },
// ]);

function requestRole() {
    showRoleModal.value = true;
}

const fileInput = ref(null);

// Trigger file select dialog
function triggerFileInput() {
    fileInput.value.click();
}

// Handle image upload
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedImage.value = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}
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
    "name" : "Åland",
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
const initialLoad = reactive({
  Address: true,
  CompanyAddress: true,
});
// --- shared lists ---
const statesList = ref([]);
const citiesList = ref([]);
const companyStatesList = ref([]);
const companyCitiesList = ref([]);

// Loading states
const loadingStates = ref(false);
const loadingCities = ref(false);
const loadingCompanyStates = ref(false);
const loadingCompanyCities = ref(false);

// Computed flags for "N/A" - Address section
const showNAState = computed(
  () => form.Address.Country && !loadingStates.value && statesList.value.length === 0
);
const showNACity = computed(
  () => form.Address.State && !loadingCities.value && citiesList.value.length === 0
);

// Computed flags for "N/A" - Company Address section
const showNACompanyState = computed(
  () => form.CompanyAddress.Country && !loadingCompanyStates.value && companyStatesList.value.length === 0
);
const showNACompanyCity = computed(
  () => form.CompanyAddress.State && !loadingCompanyCities.value && companyCitiesList.value.length === 0
);

/**
 * Reusable watcher setup for address-like sections.
 * @param {('Address'|'CompanyAddress')} section - key on `form`
 * @param {Ref<Array>} statesRef - ref for states list
 * @param {Ref<Array>} citiesRef - ref for cities list
 * @param {Ref<boolean>} loadingStatesRef - ref for loading states
 * @param {Ref<boolean>} loadingCitiesRef - ref for loading cities
 */
function setupGeoCascade(section, statesRef, citiesRef, loadingStatesRef, loadingCitiesRef) {
  // Country -> fetch states
  watch(
    () => form[section].Country,
    async (countryName, oldCountry) => {
      if (!countryName) {
        statesRef.value = [];
        citiesRef.value = [];
        form[section].State = "";
        form[section].City  = "";
        return;
      }

      loadingStatesRef.value = true;
      try {
        const headers = { 'Content-Type': 'application/json' };
        const reqObj  = { CountryName: countryName };
        const res     = await axios.post(`${process.env.VUE_APP_STATE_URI}`, JSON.stringify(reqObj), { headers });

        const data = Array.isArray(res.data) ? res.data : [];
        statesRef.value = data.map(s => ({
          state: s.state || s.name || '',
cities: Array.isArray(s.cities)
  ? s.cities.map(c => {
      if (typeof c === 'string') return c.trim();        // e.g. "Hyderabad"
      return (c?.name || c?.city || '').trim();          // e.g. { name: "Hyderabad" }
    }).filter(Boolean)
  : []
        }));

        if (initialLoad[section]) {
          // ✅ first run: keep whatever came from profile, just hydrate city list
          const sel = statesRef.value.find(s => s.state === form[section].State);
          citiesRef.value = sel ? sel.cities : [];
          // keep city if still valid; else clear
          if (!citiesRef.value.includes(form[section].City)) {
            form[section].City = "";
          }
          initialLoad[section] = false;
        } else {
          // subsequent user-driven change: reset child fields
          const userChangedCountry = oldCountry && oldCountry !== countryName;
          if (userChangedCountry) {
            form[section].State = "";
            form[section].City  = "";
            citiesRef.value = [];
          } else {
            // if same country but current state is invalid, clear it
            if (!statesRef.value.some(s => s.state === form[section].State)) {
              form[section].State = "";
              form[section].City  = "";
              citiesRef.value = [];
            }
          }
        }
      } catch (e) {
        console.error(`❌ Error fetching states for ${section}:`, e);
        statesRef.value = [];
        citiesRef.value = [];
      } finally {
        loadingStatesRef.value = false;
      }
    },
    { immediate: true } // hydrate on load
  );

  // State -> cities
watch(() => form[section].State, (stateName, oldState) => {
  // Handle N/A selection
  if (!stateName || stateName === "N/A") {
    citiesRef.value = [];
    form[section].City = stateName === "N/A" ? "N/A" : '';
    return;
  }

  loadingCitiesRef.value = true;
  try {
    const selectedState = statesRef.value.find(s => s.state === stateName);
    const newCities = selectedState ? selectedState.cities : [];
    const prevCity = (form[section].City || '').trim();

    citiesRef.value = newCities;

    if (!newCities.includes(prevCity)) {
      if (oldState && oldState !== stateName) {
        form[section].City = '';
      }
    }
  } finally {
    loadingCitiesRef.value = false;
  }
});


  // optional: initialize lists on mount if values already exist
  onMounted(async () => {
    const { Country, State } = form[section];
    if (!Country) return;

    try {
      const headers = { 'Content-Type': 'application/json' };
      const reqObj = { CountryName: Country };
      const res = await axios.post(`${process.env.VUE_APP_STATE_URI}`, JSON.stringify(reqObj), { headers });

      const data = Array.isArray(res.data) ? res.data : [];
      statesRef.value = data.map(s => ({
        state: s.state || s.name || '',
cities: Array.isArray(s.cities)
  ? s.cities.map(c => {
      if (typeof c === 'string') return c.trim();        // e.g. "Hyderabad"
      return (c?.name || c?.city || '').trim();          // e.g. { name: "Hyderabad" }
    }).filter(Boolean)
  : []
      }));

      if (State) {
        const selectedState = statesRef.value.find(s => s.state === State || s.name === State);
        citiesRef.value = selectedState ? selectedState.cities : [];
      }
    } catch (err) {
      console.error(`❌ Init error for ${section}:`, err);
    }
  });
}

// ✅ use it for both sections
setupGeoCascade('Address', statesList, citiesList, loadingStates, loadingCities);
setupGeoCascade('CompanyAddress', companyStatesList, companyCitiesList, loadingCompanyStates, loadingCompanyCities);

// already have this for personal address
// const selectedCountry = computed(() =>
//   countries.find(c => c.name === form.Address.Country)
// );
// onMounted(async () => {
//   // if (route.value.path === PARTNERS_PATH) {
//     if (form.Address.Country || form.CompanyAddress.Country) {
//       try {
//         const headers = { "Content-Type": "application/json" };
//         const reqObj = { CountryName: form.Address.Country };
//         const res = await axios.post(`${process.env.VUE_APP_STATE_URI}`, JSON.stringify(reqObj), { headers });
//         statesList.value = res.data || [];

//         if (form.Address.State) {
//           const selectedState = statesList.value.find(
//             (s) => s.name === form.Address.State || s.state === form.Address.City
//           );
//           citiesList.value = selectedState ? selectedState.cities || [] : [];
//         }
//       } catch (error) {
//         console.error("❌ Error during onMounted state/city fetch:", error);
//       }
//     } else {
//       // 🧹 Ensure lists are reset if no country
//       statesList.value = [];
//       citiesList.value = [];
//       form.Address.State = "";
//       form.Address.City = "";
//     }
//   // }
// });

// const selectedState = computed(() =>
//   selectedCountry.value?.states?.find(s => s.name === form.Address.State)
// );

// watch(() => form.Address.State, () => {
//   form.Address.City = '';
//   form.Address.Postal = '';
// });

// watch(() => form.Address.City, () => {
//   if (selectedState.value) {
//     const cityObj = selectedState.value.cities.find(c => c.name === form.Address.City);
//     form.Address.Postal = cityObj ? cityObj.postalCode : '';
//   }
// });
function populateForm(user) {
  form.FirstName = user.FirstName;
  form.LastName = user.LastName;
  form.email = user.email;
  form.phoneNumber = user.phoneNumber;
   // Populate nested Address safely
  form.Address = user.Address ? { ...user.Address } : {
    Street: '',
    City: '',
    State: '',
    Postal: '',
    Country: '',
    Landmark: ''
  };

  // Populate nested CompanyAddress safely
  form.CompanyAddress = user.CompanyAddress ? { ...user.CompanyAddress } : {
    Street: '',
    City: '',
    State: '',
    Postal: '',
    Country: '',
    Landmark: '',
    CompanyName: ''
  };

  // Populate nested Address
  form.Address = { ...user.Address };

  // Populate nested CompanyAddress
  form.CompanyAddress = { ...user.CompanyAddress };
}

// Example: populate first user from your payload
// populateForm(profile.value);

// Company
// const selectedCompanyCountry = computed(() =>
//   countries.find(c => c.name === form.CompanyAddress.Country)
// );

// const selectedCompanyState = computed(() =>
//   selectedCompanyCountry.value?.states?.find(s => s.name === form.CompanyAddress.State)
// );

// watch(() => form.CompanyAddress.State, () => {
//   form.CompanyAddress.City = '';
//   form.CompanyAddress.Postal = '';
// });

// watch(() => form.CompanyAddress.State, () => {
//   form.CompanyAddress.City = '';
//   form.CompanyAddress.Postal = '';
// });
// watch(() => form.CompanyAddress.City, () => {
//   if (selectedCompanyState.value) {
//     const cityObj = selectedCompanyState.value.cities.find(c => c.name === form.CompanyAddress.City);
//     form.CompanyAddress.Postal = cityObj ? cityObj.postalCode : '';
//   }
// });
const permMapping = {
  Read: 'view',
  Write: 'edit',
  Delete: 'delete',
  Import: 'upload',
  Export: 'download',
  ReProcess: 'reProcess',
  CreateNew: 'addNew',
  NA: 'noAccess'
};
const permissions = [
  "view",
  "edit",
  "delete",
  "upload",
  "download",
  "reProcess",
  "addNew",
  "noAccess",
];
const permLabels = {
  view: "View",
  edit: "Edit",
  delete: "Delete",
  upload: "Upload",
  download: "Download",
  reProcess: "Re Process",
  addNew: "Add New",
  noAccess: "No Access",
};
// function handleRoleSubmit(submittedData) {
//     console.log('Role request submitted:', submittedData);
//     showRoleModal.value = false;
// }
const modules = ref([]);

// Call this after fetching user API data
const displayNameMapping = {
  dashboard: "Dashboard",
  processes: "Partner Process Hub",
  partners: "Trading Partners",
  source: "Connections",
  manipulate: "Data Handling",
  translate: "Transformations",
  destination: "End Points",
  showDocuments: "Documents",
  mappings: "Mappings",
  reports: "Reports",
  transactionReport: "Transaction Reports",
  customerReport: "Customer Reports",
  incidents: "Incidents",
  users: "Users",
  userguide: "User Guide",
};
const screenAccessibilities = {
  dashboard: ["Read", "NA"],
  processes: ["Read","Write","Delete","Import","Export","CreateNew","NA"],
  partners: ["Read","Write","Delete","Import","Export","CreateNew","NA"],
  source: ["Read","Write","Delete","Import","Export","CreateNew","NA"],
  manipulate: ["Read","Write","Delete","Import","Export","CreateNew","NA"],
  translate: ["Read","Write","Delete","Import","Export","CreateNew","NA"],
  destination: ["Read","Write","Delete","Import","Export","CreateNew","NA"],
  showDocuments: ["Read","Write","Export","Import","ReProcess","NA"],
  mappings: ["Read","Write","Import","Export","NA"],
  reports: ["Read","Write","NA"],
  transactionReport: ["Read","Write","NA"],
  customerReport: ["Read","Write","NA"],
  incidents: ["Read","Write","NA"],
  users: ["Read","Write","Delete","CreateNew","NA"],
  userguide: ["Read","Download","NA"]
};
const transformScreens = (screensData) => {
  const order = [
    "dashboard",
    "processes",
    "showDocuments",
    "mappings",
    "reports",
    "incidents",
    "users",
    "userguide"
  ];

  // define desired submodule order (only for relevant modules)
  const submoduleOrder = {
    processes: ["partners", "source", "manipulate", "translate","destination"],
    reports: ["transactionReport", "customerReport"],
    // add others if needed
  };

  const result = [];

  order.forEach((key) => {
    if (!screensData[key]) return; // skip if not in API

    const value = screensData[key];
    const moduleName = displayNameMapping[key] || key;

    if (typeof value === "string") {
      // No submodules
      const moduleObj = { 
        name: moduleName, 
        expanded: false, 
        screenAccessibility: screenAccessibilities[key] || [] 
      };
      value.split(",").forEach((p) => {
        const mappedKey = permMapping[p.trim()];
        if (mappedKey) moduleObj[mappedKey] = true;
      });
      permissions.forEach((p) => {
        if (!(p in moduleObj)) moduleObj[p] = false;
      });
      result.push(moduleObj);

    } else if (typeof value === "object") {
      // Has submodules
      const submodules = [];

      // ✅ Apply submodule order (fallback to natural order if not defined)
      const subKeys = submoduleOrder[key]
        ? submoduleOrder[key].filter((subKey) => subKey in value)
        : Object.keys(value);

      subKeys.forEach((subKey) => {
        const subValue = value[subKey];
        const subObj = { 
          name: displayNameMapping[subKey] || subKey,
          screenAccessibility: screenAccessibilities[subKey] || []
        };
        subValue.split(",").forEach((p) => {
          const mappedKey = permMapping[p.trim()];
          if (mappedKey) subObj[mappedKey] = true;
        });
        permissions.forEach((p) => {
          if (!(p in subObj)) subObj[p] = false;
        });
        submodules.push(subObj);
      });

      result.push({ name: moduleName, expanded: false, submodules });
    }
  });

  modules.value = result;
  console.log("Transformed modules with screenAccessibility:", modules.value);
};



watch(
  () => profile.value.screens,
  (newScreens) => {
    if (newScreens) {
      transformScreens(newScreens);
    }
  },
  console.log(profile.value.screens,'ssssssssssssssssssssssss'),
  { immediate: true }
);
const signOut = () => {
  localStorage.removeItem('user_info')
  // Redirect to login page
  router.push({ name: 'Login' })
   window.location.reload();
}
</script>

<style scoped>
.error-message {
    color: #dc3545;
    font-size: 12px;
    margin-top: 4px;
    padding-left: 10px;
}

.container {
    max-width: 800px;
    margin: 20px auto;
    font-family: 'Poppins', sans-serif;
}

.profile-card {
    background: #FFFFFF;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    position: relative;
    margin-bottom: 15px;
}

.cover {
    background: #f5f5f5;
    height: 130px;
}

.profile-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    position: relative;
    padding-top: 35px;
}

.avatar {
    width: 70px;
    height: 70px;
    background: #e9ecef;
    color: #374151;
    font-weight: 700;
    font-size: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.details h3 {
    margin: 0;
    font-size: 18px;
}

.email {
    font-size: 13px;
    color: #6b7280;
}

.meta {
    margin-top: 4px;
    display: flex;
    gap: 12px;
}

.role {
    background: #f1f5f9;
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 12px;
    color: #3A506B;
}

.userid {
    font-size: 12px;
    color: #000000;
}

.profile-right {
    text-align: right;
}

.camera-btn {
    position: absolute;
    bottom: 200px;
    right: 20px;
    background: #fff;
    border: none;
    /* padding: 8px; */
    padding: 5px; 
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
}
.camera-btn:hover{
  transform: scale(1.1);
}
.btn-save {
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #3A506B !important;
    color: #FFFFFF;
    /* padding: 10px 20px; */
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;
    margin-left: 10px;
}

.btn-reset {
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #fff;
    color: #6B7280;
    border: 1px solid #D1D5DB;
    padding: 6px 20px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.btn-reset:hover {
    background-color: #F9FAFB;
    border-color: #9CA3AF;
}

.btn-save:hover {
    background-color: #2d4054;
}

.info-form {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    /* border-radius: 8px; */
    padding: 20px;
}

.info-form h5 {
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 12px;
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 12px;
    margin-bottom: 16px;
}

input {
    padding: 10px;
    border-radius: 6px;
    border: 1px solid #d1d5db;
    font-size: 14px;
}

.section-header {
    font-family: 'poppins', sans-serif;
    background-color: #f5f5f5;
    /* Light gray background */
    padding: 12px 16px;
    font-weight: 600;
    font-size: 16px;
    border-bottom: 1px solid #cbd5e1;
    text-transform: uppercase;
    color: #3A506B;
    /* Darker text */
    /* border-radius: 10px 10px 0px 0px; */
}

.section-content {
    background-color: #ffffff;
    /* White background for form inputs */
    padding: 16px;
    /* display: grid; */
    /* grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); */
    /* gap: 16px; */
    border: 1px solid #FFFFFF;
    border-top: none;
}

/* .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
} */

.btn-save {
    /* margin-top: 20px; */
    padding: 6px 20px;
    /* Blue */
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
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
    /* padding: 0 6px; */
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

.activity-text {
    margin-left: 15px;
    font-family: 'poppins', sans-serif;
    color: #3A506B;
    font-weight: 600;
    font-size: 16px;
}

.addresstext {
    margin-left: 15px;
    font-family: 'poppins', sans-serif;
    color: #263238;
    font-weight: 400;
    font-size: 14px;
}

.security_logo {
    width: 25px;
    height: 25px;
}

.activity-time {
    margin-left: 20px;
    font-family: 'poppins', sans-serif;
    color: #263238;
    font-weight: 400;
    font-size: 16px;
}

.card-Height {
    height: calc(100vh - 164px);
    overflow-y: auto;
    padding: 20px;
}

.profile_div {
    position: absolute;
    bottom: 90px;
}

.companyName {
    font-size: 16px;
    font-weight: 600;
    color: #263238;
}

.location {
    font-size: 13px;
    font-weight: 400;
    color: #263238;
}

.fullName {
    font-family: 'Poppins', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: #263238;
}

.sec-logo {
    padding: 10px;
    background: #F4F4F4;
    border-radius: 50%;
}

.role-access {
    padding: 20px;
    border-radius: 10px;
    background: #fff;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.sub-header {
    font-family: 'poppins', sans-serif;
    font-size: 15px;
    color: #263238;
    font-weight: 600;
}

.para {
    font-family: 'poppins', sans-serif;
    font-size: 13px;
    color: #828688;
    margin-bottom: 10px;
}

.role-access-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 20px;
}

.role-access-table th,
.role-access-table td {
    font-size: 14px;
    padding: 12px;
    border-bottom: 1px solid #e5e7eb;
}

.role-access-table th {
    background: #f3f4f6;
    font-weight: bold;
}

.btn-request-role {
    background-color: #1f2937;
    color: #fff;
    padding: 10px 24px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.moduleName {
    text-align: left !important;
    font-weight: 500 !important;
    color: #3A506B !important;
    font-size: 13px !important;
    font-family: 'poppins', sans-serif !important;
}

.moduleLabel {
    text-align: left !important;
    font-weight: 500;
    color: #475569;
    font-family: 'poppins', sans-serif;
    font-size: 14px;
}

.viewLabel {
    font-weight: 500;
    color: #475569;
    font-family: 'poppins', sans-serif;
    font-size: 14px;
}

.custom-checkbox {
    position: relative;
    display: inline-block;
    width: 24px;
    height: 24px;
}

.custom-checkbox input {
    opacity: 0;
    width: 0;
    height: 0;
}

.checkmark {
    position: absolute;
    top: 0;
    left: 0;
    height: 20px;
    width: 20px;
    background-color: #fff;
    border: 1.5px solid #6b7280;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.custom-checkbox input:checked+.checkmark {
    background-color: #EDF4FF;
    border-color: #3A506B;
}

.checkmark img {
    display: none;
    width: 10px;
    height: 10px;
}

.custom-checkbox input:checked+.checkmark img {
    display: block;
}

.upload_icon {
  cursor: pointer;
    position: absolute;
    top: 40px;
    left: 50px;
}
.upload_icon:hover{
  transform: scale(1.1);
}
.upload_image{
    width: 70px;
    height: 70px;
    object-fit: cover;
    border-radius: 50%;
}
.profile-layout {
  display: flex;
  /* height: 100vh; */
  /* height: calc(85vh - 52px); */
  height: calc(100vh - 145px);
}

/* Sidebar */
.sidebar {
  width: 90px;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  /* height: calc(85vh - 50px); */
   /* Fill 100% of parent height to match content area */
   height: 100%;
}

.sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
  width: 100%;
}

.sidebar li {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 10px 3px;
  cursor: pointer;
  transition: background 0.2s ease;
  padding: 10px 0;
}

.sidebar li:hover {
  background: #f3f4f6;
  border-radius: 8px;
}

.sidebar-icon {
  width: 24px;
  height: 24px;
}

/* Profile main content */
.profile-main {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* Section styles */
.profile-section {
  margin-bottom: 50px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.logout-section {
  margin-bottom: 20px;
  text-align: center;
  cursor: pointer;
}

.logout-icon {
  width: 24px;
  height: 24px;
  transition: transform 0.2s ease;
}
.sidebar li.active {
    background: #e0f2fe;
    border-radius: 8px;
    color: #3a506b;
    font-weight: 600;
}
.sidebar-icon:hover {
  transform: scale(1.1);
}
.btn-save:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  opacity: 0.7;
}

.btn-save:disabled:hover {
  background-color: #ccc;
}

/* Tooltip styles - positioned beside icons (on the right) */
.tooltip-host {
  position: relative;
  display: inline-flex;
}

.tooltip-host::after {
  content: attr(data-tooltip);
  position: absolute;
  /* top: 50%; */
  left: calc(100% + 8px);
  transform: translateY(-50%);
  background: #4a4a4a;
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  z-index: 9999;
}

.tooltip-host:hover::after {
  opacity: 1;
}

/* Camera button tooltip - show on the left to avoid cutoff */
.camera-btn .tooltip-host::after {
  left: auto;
  right: calc(100% + 8px);
  /* top: 50%; */
  transform: translateY(-50%);
}
</style>
