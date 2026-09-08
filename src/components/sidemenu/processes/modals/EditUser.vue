<template>
    <div class="pt-1 h-100 d-flex flex-column" style="padding-left: 0 !important;">
        <div class="content-block">
            <form @submit.prevent="submitForm" class="">
                <!-- User Info -->
                <div class="">
                    <div class="section-title">User Information</div>
                </div>
                <div class="row g-3 mb-3">
                    <div class="col-md-12">
                        <div class="input-container">
                            <input type="text" id="firstName" v-model="form.firstName" placeholder=" " required />
                            <label for="firstName">Enter First Name</label>
                        </div>
                    </div>
                    <div class="col-md-12">
                        <div class="input-container">
                            <input type="text" id="lastName" v-model="form.lastName" placeholder=" " required />
                            <label for="lastName">Enter Last Name</label>
                        </div>
                    </div>
                    <div class="col-md-12">
                        <div class="input-container">
                            <input type="email" id="email" v-model="form.email" placeholder=" " required />
                            <label for="email">Enter Email</label>
                        </div>
                    </div>
                    <!-- Country and Mobile Number -->
                    <div class="">
                        <div class="row g-3 align-items-end">

                            <!-- Country Select -->
                            <div class="col-md-5">
                                <div class="input-container">
                                    <select id="country" v-model="form.country" placeholder=" " required>
                                        <option value="">Select</option>
                                        <option v-for="country in countries" :key="country.code" :value="country.code">
                                            {{ country.name }}
                                        </option>
                                    </select>
                                    <label for="country">Select Country</label>
                                </div>
                            </div>

                            <!-- Mobile Number Input -->
                            <div class="col-md-7">
                                <div class="input-container">
                                    <input type="text" id="mobile" v-model="form.mobile" placeholder=" " required />
                                    <label for="mobile">Enter Mobile Number</label>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                <!-- Organization -->
                <div class="">
                    <div class="section-title">Organization Details</div>
                </div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: form.organization === 'Archents' }"
                            @click="form.organization = 'Archents'">
                            Archents
                        </div>
                        <div class="chip" :class="{ active: form.organization === 'RXO' }"
                            @click="form.organization = 'RXO'">
                            RXO
                        </div>
                        <div class="chip" :class="{ active: form.organization === 'STG Logistic' }"
                            @click="form.organization = 'STG Logistic'">
                            STG Logistic
                        </div>
                        <div class="chip" :class="{ active: form.organization === 'LTL' }"
                            @click="form.organization = 'LTL'">
                            LTL
                        </div>
                    </div>
                    <div class="d-flex align-items-center justify-content-end mb-2">
                        <button type="button" class="btn btn-sm search-btn" @click="showOrgInput = true">
                            Add
                        </button>
                    </div>
                </div>
                <div class="input-container" v-if="showOrgInput">
                    <input type="text" id="firstName" v-model="form.organizationName" placeholder=" " required />
                    <label for="firstName">Enter Organization Name</label>
                </div>
                <div class="" style="padding-left: 10px;font-size: 16px;font-weight: 500;">Created By</div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" :class="{ active: form.createdBy === 'Admin' }"
                            @click="form.createdBy = 'Admin'">
                            Admin
                        </div>
                        <div class="chip" :class="{ active: form.createdBy === 'Developer' }"
                            @click="form.createdBy = 'Developer'">
                            Developer
                        </div>
                    </div>
                </div>
                <div class="">
                    <div class="section-title">Access & Role</div>
                </div>
                <!-- Roles -->
                <div class="" style="padding-left: 10px;font-size: 16px;font-weight: 500;">Select Role</div>
                <div class="input-container protocol-container">
                    <div class="protocol-chips">
                        <div class="chip" v-for="role in roles" :key="role" :class="{ active: form.role === role }"
                            @click="form.role = role">
                            {{ role }}
                        </div>
                    </div>
                </div>

                <div class="">
                    <div class="section-title">ADDRESS</div>
                </div>
                <!-- Address -->
                <div class="input-container">
                    <input type="text" id="addressId" v-model="form.addressId" placeholder=" " required />
                    <label for="addressId">Enter Street Address</label>
                </div>
                <div class="input-container">
                    <input type="text" id="Landmark" v-model="form.Landmark" placeholder=" " required />
                    <label for="Landmark">Landmark</label>
                </div>

                <div class="">
                    <div class="row g-3 align-items-end">
                        <div class="col-md-6">
                            <div class="input-container">
                                <select id="country" class="" v-model="form.country" placeholder=" " required>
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
                                <select id="city" v-model="form.city" placeholder=" " required>
                                    <option value="">Select</option>
                                    <option v-for="country in countries" :key="country.code" :value="country.code">
                                        {{ country.name }}
                                    </option>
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
                                <select id="addcountry" class="" v-model="form.addresscountry" placeholder=" " required>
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
                                <input type="text" id="postalCode" v-model="form.postalCode" placeholder=" " required />
                                <label for="postalCode">Enter Postal Code</label>
                            </div>
                        </div>

                    </div>
                </div>

                <div class="">
                    <div class="section-title">COMPANY ADDRESS</div>
                </div>
                <!-- Company Address -->
                 <div class="input-container">
                    <input type="text" id="cmpName" v-model="form.companyName" placeholder=" " required />
                    <label for="cmpName">Enter Company Name</label>
                </div>
                <div class="input-container">
                    <input type="text" id="caddressId" v-model="form.companyStreet" placeholder=" " required />
                    <label for="caddressId">Enter Street Name</label>
                </div>
                <div class="input-container">
                    <input type="text" id="cLandmark" v-model="form.companyLandmark" placeholder=" " required />
                    <label for="cLandmark">Landmark</label>
                </div>

                <div class="">
                    <div class="row g-3 align-items-end">
                        <div class="col-md-6">
                            <div class="input-container">
                                <select id="country" class="" v-model="form.companyState" placeholder=" " required>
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
                                <select id="city" v-model="form.companyCity" placeholder=" " required>
                                    <option value="">Select</option>
                                    <option v-for="country in countries" :key="country.code" :value="country.code">
                                        {{ country.name }}
                                    </option>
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
                                <select id="addcountry" class="" v-model="form.companyCountry" placeholder=" " required>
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
                                <input type="text" id="postalCode" v-model="form.companyPostalCode" placeholder=" " required />
                                <label for="postalCode">Enter Postal Code</label>
                            </div>
                        </div>

                    </div>
                </div>

                <!-- <div class="d-flex flex-wrap gap-2 mb-3">
            <div v-for="role in roles" :key="role" class="form-check">
                <input class="btn-check" type="radio" v-model="form.role" :id="role" :value="role" />
                <label class="btn btn-outline-primary" :for="role">{{ role }}</label>
            </div>
        </div> -->
            </form>
        </div>
        <!-- Fixed footer -->
        <div class="row align-items-center justify-content-end px-3 py-2 popup-footer">
            <button class="btn btn-secondary clear-btn clear-btn-w me-2" type="button" aria-label="Close"
                @click="closeAddProcess" title="reset">Cancel</button>
            <button class="btn btn-secondary search-btn " type="submit" @click="onSearch"
                :disabled="isSearchButtonDisabled">Add</button>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { defineEmits } from 'vue';

const emit = defineEmits(["save", "close"]);

const roles = ["Business Analyst", "Admin", "Developer", "Support"];
const showOrgInput = ref(false);
const form = reactive({
    firstName: "",
    lastName: "",
    email: "",
    country: "",
    phone: "",
    password: "",
    userId: "",
    organization: "",
    organizationName: "",
    createdBy: "",
    role: "",
    addressId: "",
    Landmark: "",
    city: "",
    addresscountry: "",
    postalCode: "",
    companyName: "",
    companyStreet: "",
    companyLandmark: "",
    companyState: "",
    companyCity: "",
    companyCountry: "",
    companyPostalCode: "",
});

function submitForm() {
    emit("save", { ...form });
    emit("close");
}
const countries = [
    { code: 'IN', name: 'India' },
    { code: 'US', name: 'United States' },
    { code: 'UK', name: 'United Kingdom' }
];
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
    background-color: #FFFFFF;
    cursor: pointer;
    font-size: 14px;
    /* border: 1px solid #ccc; */
    user-select: none;
    transition: background-color 0.3s;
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

.content-block {
    height: 100%;
    overflow-y: auto;
}
</style>