<template>
    <div class="modal fade d-block show modal-process modal-import">
        <div class="modal-dialog modal-dialog-centered modal-md">
            <div class="modal-content border-0 shadow-lg rounded-lg">

                <!-- Header -->
                <div class="modal-header bg-white border-0 pb-0 d-flex justify-content-end">
                    <div class="modal-title text-sm fw-bold">REQUEST ACCESS FOR MODULE / FEATURE</div>
                    <div class="btn-close-icon" @click="closeModal">
                        <img src="@/assets/newIcons/close-icon.png" alt="close" />
                    </div>
                </div>

                <div class="mb-2 text-select">
                    Select the modules and permissions you need.
                </div>

                <!-- Body -->
                <div class="modal-body">
                    <div class="section">
                        <label class="label_field">Current Role</label>
                        <div class="roles">
                            <span class="role-chip" :class="{ active: selectedRole === role }" v-for="role in roles"
                                :key="role" @click="selectedRole = role">
                                {{ role }}
                            </span>
                        </div>
                    </div>

                    <div class="section">
                        <label class="label_field">Select Module</label>
                        <div class="modules">
                            <span class="module-chip" :class="{ active: selectedModule === module }"
                                v-for="module in modules" :key="module" @click="selectedModule = module">
                                {{ module }}
                            </span>
                        </div>
                    </div>

                    <div class="section">
                        <label class="label_field">Select Partner Process Hub Sub Module</label>
                        <div class="sub-modules">
                            <span class="submodule-chip" :class="{ active: selectedSubModule === subModule }"
                                v-for="subModule in subModules" :key="subModule" @click="selectedSubModule = subModule">
                                {{ subModule }}
                            </span>
                        </div>
                    </div>

                    <div class="section">
                        <textarea v-model="reason" placeholder="Select Priority"></textarea>
                    </div>

                    <div class="section">
                        <label class="label_field">Select Permission Type</label>
                        <div class="permissions">
                            <span class="permission-chip" :class="{ active: selectedPermission === permission }"
                                v-for="permission in permissions" :key="permission"
                                @click="selectedPermission = permission">
                                {{ permission }}
                            </span>
                        </div>
                    </div>

                    <div class="section">
                        <!-- <label class="label_field">Enter Reason For Request</label> -->
                        <textarea v-model="reason" placeholder="Enter your reason"></textarea>
                    </div>
                </div>

                <!-- Footer -->
                <div class="modal-footer">
                    <button class="btn btn-save" @click="submitRequest">Submit</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const showModal = ref(false);
const selectedRole = ref('');
const selectedModule = ref('');
const selectedSubModule = ref('');
const selectedPermission = ref('');
const reason = ref('');

const roles = ['Developer', 'Business Analyst', 'Support', 'Admin'];
const modules = ['Dashboard', 'Partner Process Hub', 'Documents', 'Incidents', 'Mapping', 'Report'];
const subModules = ['Trading Partner', 'Connections', 'Data Handling', 'End Point', 'Transformation'];
const permissions = ['View', 'Edit', 'Delete', 'Upload', 'Download', 'Add New'];

// function openModal() {
//   showModal.value = true;
// }

function closeModal() {
    showModal.value = false;
}

function submitRequest() {
    const requestData = {
        role: selectedRole.value,
        module: selectedModule.value,
        subModule: selectedSubModule.value,
        permission: selectedPermission.value,
        reason: reason.value,
    };

    console.log('Submitted Data:', requestData);
    closeModal();
}
</script>


<style scoped>
.modal-dialog {
    max-width: 800px;
    /* Adjust the width as needed */
}

.modal-process {
    background: rgba(0, 0, 0, 0.5);
}

.modal-content {
    background: white;
    padding: 20px;
    border-radius: 12px;
}

.roles,
.modules,
.sub-modules,
.permissions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 5px;
}

.role-chip,
.module-chip,
.submodule-chip,
.permission-chip {
    padding: 8px 16px;
    border-radius: 20px;
    background-color: #f0f0f0;
    cursor: pointer;
    user-select: none;
    font-size: 14px;
    font-weight: 500;
    font-family: 'poppins', sans-serif;
}

.role-chip.active,
.module-chip.active,
.submodule-chip.active,
.permission-chip.active {
    background-color: #E6F1FF;
    color: #3A506B;
    font-size: 14px;
    font-weight: 500;
    font-family: 'poppins', sans-serif;
}

textarea {
    width: 100%;
    min-height: 80px;
    padding: 10px;
    border-radius: 5px;
}

.btn-save {
    border-radius: 7px;
    font-size: 12px !important;
    text-transform: uppercase;
    background-color: #3A506B !important;
    color: #FFFFFF;
}

.label_field {
    font-size: 14px;
    font-weight: 600;
    color: #000000;
    font-family: 'poppins', sans-serif;
    margin-bottom: 5px;
}

.text-select {
    margin-left: 15px;
    font-size: 12px;
    color: #263238;
    font-family: 'poppins', sans-serif;
}
</style>
