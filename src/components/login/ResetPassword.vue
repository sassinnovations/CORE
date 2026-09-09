<template>
    <div class="container-fluid">
        <div class="row no-gutter">
            <!-- The image half -->
            <div class="col-md-6 d-none d-md-flex bg-info bg-image-forgot-pwd">
            </div>
            <!-- The content half -->
            <div class="col-md-6">
                <div class="login-class d-flex align-items-center py-3">
                    <!-- Demo content-->
                    <div class="container">
                        <div class="row">
                            <div class="col-lg-12 col-xl-9 mx-auto">
                                <!-- <img src="@/assets/images/archents_intergration_logo.png" alt="logo" class="mb-5" /> -->
                                <img src="@/assets/newIcons/core-logo.jpeg" alt="logo" class="mb-5 logo-login" />
                                <h5 class="exo-bold" v-if="!state.resetPasswordSent">
                                    {{pageData.title}}
                                </h5>
                                <p class="mb-4 raleway-medium w-subtitle-330 text-muted" v-if="!state.resetPasswordSent">
                                    {{pageData.subTitle}}
                                </p>
                                <form @submit.prevent="submitForm" id="login-form">
                                    <!-- Reset Password -->
                                        <template v-if="!state.resetPasswordSent">
                                            <div class="input-container mb-4">
                                                <div class="input-wrapper">
                                                    <input :type="showNewPassword ? 'text' : 'password'" placeholder="" 
                                                        @input="validatePassword(); validateConfirmPassword()" 
                                                        @blur="validatePassword()"
                                                        class=""
                                                        v-model="state.newPassword" :class="{ 'is-invalid': state.errors.newPassword }"
                                                    />
                                                    <label class="raleway-semibold mb-2">New password</label>
                                                    <FontAwesomeIcon v-if="state.newPassword.length > 0"
                        :icon="showNewPassword ? ['fas', 'eye-slash'] : ['fas', 'eye'] "
                        class="newPassword-eye" :class="{ 'fas fa-eye': showNewPassword, 'fas fa-eye-slash': !showNewPassword }"
                        @click="showNewPassword = !showNewPassword;"/>
                                                    <!-- <i v-if="state.newPassword.length > 0" :class="{ 'fas fa-eye': showNewPassword, 'fas fa-eye-slash': !showNewPassword }" class="newPassword-eye"
                                                        @click="showNewPassword = !showNewPassword;">
                                                    </i> -->
                                                </div>
                                                
                                            </div>
                                            <div v-if="state.errors.newPassword" class="invalid-feedback">
                                                    {{ state.errors.newPassword }}
                                                </div>
                                            <div class="input-container mb-3">
                                                <div class="input-wrapper">
                                                    <input  :type="showConfirmPassword ? 'text' : 'password'" placeholder="" 
                                                        @input="validateConfirmPassword()" 
                                                        @blur="validateConfirmPassword()"
                                                        class=""
                                                        v-model="state.confirmPassword" :class="{ 'is-invalid': state.errors.confirmPassword }">
                                                    <label class="raleway-semibold mb-2">Confirm password</label>
                                                    <FontAwesomeIcon v-if="state.confirmPassword.length > 0"
                        :icon="showConfirmPassword ? ['fas', 'eye-slash'] : ['fas', 'eye'] "
                        class="confirmPassword-eye" :class="{ 'fas fa-eye': showConfirmPassword, 'fas fa-eye-slash': !showConfirmPassword }"
                        @click="showConfirmPassword = !showConfirmPassword;"/>
                                                    <!-- <i v-if="state.confirmPassword.length > 0" :class="{ 'fas fa-eye': showConfirmPassword, 'fas fa-eye-slash': !showConfirmPassword }" class="confirmPassword-eye"
                                                        @click="showConfirmPassword = !showConfirmPassword;">
                                                    </i> -->
                                                </div>
                                              
                                            </div>
                                              <div v-if="state.errors.confirmPassword" class="invalid-feedback">
                                                    {{ state.errors.confirmPassword }}
                                                </div>
                                                <div v-if="state.errors.invalid" class="text-danger">
                                                    {{ state.errors.invalid }}
                                                </div>
                                        </template>
                                        <div v-if="state.resetPasswordSent">
                                            <h3 class="exo-bold">Success</h3>
                                            <p class="raleway-medium mb-2 fw-semibold">Well done. You've got a brand new password! 😊</p>
                                        </div>                          
                                    <!-- Reset Password ends-->
                                    <div class="d-flex flex-column">
                                        <div class="custom-control text-end mb-2" :class="[state.resetPasswordSent ? 'd-flex flex-row': null]">
                                            <router-link :to="pageData.redirectRoute" class="custom-control-label text-primary-custom text-decoration-none raleway-medium">
                                                {{!state.resetPasswordSent ? pageData.redirectText : 'Back to login again' }}
                                            </router-link>
                                        </div>
                                        <button type="submit" v-if="!state.resetPasswordSent"
                                          class="btn btn-secondary btn-block text-uppercase rounded-pill-5px shadow-sm w-100 raleway-bold my-3"
                                         :disabled="!isFormValid || state.loading">
                                            <span v-if="state.loading">Loading
                                                <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
                                            </span>
                                            <span v-else>{{ pageData.submitText }}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        <p class="text-center my-5 raleway-semibold" v-if="$route.path !== RESET_PASSWORD_PATH">{{ pageData.additionalInfo }}</p>
                    </div><!-- End -->
                </div>
            </div><!-- End -->
        </div>
    </div>
</template>
<script setup>
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {faCircleNotch,faCheckCircle, faTimesCircle,faEyeSlash,faEye} from '@fortawesome/free-solid-svg-icons'
import { ref,reactive,computed } from 'vue';
import {LOGIN_PATH,RESET_PASSWORD_PATH} from '@/routepaths.js';
import axios from 'axios'
import { encryptPwd } from '@/utils/crypto'
library.add(faCircleNotch,faCheckCircle, faTimesCircle,faEye,faEyeSlash)
const showConfirmPassword = ref(false);
const showNewPassword = ref(false)

// Define page data based on the route
const state = reactive({
    errors: {},
    loading: false,
    newPassword: '',
    confirmPassword: '',
    resetPasswordSent:false, 
});
const pageData = ref({
    title: 'Reset Your Password',
    subTitle: '',
    redirectRoute: LOGIN_PATH,
    redirectText: 'Back to login',
    submitText: 'Reset Password',
    additionalInfo: 'If you are a new user, please contact archents support team.',
});
// Password validation pattern
const passwordPattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

// Check if password meets complexity requirements
const isPasswordValid = computed(() => {
    return state.newPassword && passwordPattern.test(state.newPassword);
});

// Check if confirm password matches
const isConfirmPasswordValid = computed(() => {
    return state.confirmPassword && state.newPassword === state.confirmPassword;
});

// Check if form is valid (both passwords valid and match)
const isFormValid = computed(() => {
    return isPasswordValid.value && isConfirmPasswordValid.value;
});

const validatePassword = () => {
    // Clear previous error
    delete state.errors.newPassword;
    
    // Only validate if password has a value
    if (!state.newPassword || state.newPassword.trim() === '') {
        return; // Don't show error if empty, just disable button
    }
    
    // Validate password complexity
    if (!passwordPattern.test(state.newPassword)) {
        state.errors.newPassword = 'Password must contain at least 8 characters, including one uppercase letter, one lowercase letter, one number, and one special character.';
    }
};

const validateConfirmPassword = () => {
    // Clear previous errors
    delete state.errors.confirmPassword;
    delete state.errors.invalid;
    
    // Only validate if confirm password has a value
    if (!state.confirmPassword || state.confirmPassword.trim() === '') {
        return; // Don't show error if empty, just disable button
    }
    
    // Check if passwords match
    if (state.newPassword !== state.confirmPassword) {
        state.errors.confirmPassword = 'Password and Confirm Password must match';
    }
};
const getOtpUser = () => sessionStorage.getItem('otpUser') || '';
const submitForm = async () => {
    state.errors = {};
    console.log(state.errors,'eeeeeeeeee')
    state.loading = true;
    console.log(state.loading,'llllllllllllll')
    validatePassword()
    validateConfirmPassword(); // Validate confirm password
    // Check for validation errors
    // if (Object.keys(state.errors).length > 0) {
    //         state.loading = false;
    //         console.log(state.loading,'llllllllllllll')
    //         return; // Stop if there are validation errors
    //     }
    if (!state.newPassword) {
        state.errors.newPassword = 'New Password is required';
        console.log(state.newPassword,'pppppppp')
    }
    if (!state.confirmPassword) {
        state.errors.confirmPassword = 'Confirm Password is required';
    }

    if (!state.newPassword || !state.confirmPassword) {
        return; // Stop here if either username or password is empty
    }
    if(state.newPassword !== state.confirmPassword){
        state.errors.invalid = 'Password and Confirm Password must match'
        return;
    }
      const otpUser = getOtpUser();
  if (!otpUser) {
    state.errors.invalid = 'Session expired. Please verify OTP again.';
    return;
  }

  try {
        // const storedUserName = sessionStorage.getItem('userID_info');
        if((state.newPassword === state.confirmPassword) && otpUser){
        const headers = {'Content-Type': 'text/plain'};
        const reqObj = {
            userName: otpUser,
            // password: state.newPassword
            password: encryptPwd(state.newPassword)
        }
        const response = await axios.post(process.env.VUE_APP_RESET_PASSWORD_URI,JSON.stringify(reqObj),{headers});
            if(response.status === 200){
                 // clear OTP session artifacts
      sessionStorage.removeItem('otpVerified');
      sessionStorage.removeItem('otpUser');
                state.resetPasswordSent = true;
            }
        }else{
            state.errors.invalid = 'Invalid Password entered';
        }
    } catch (error) {
        console.error('Authentication error:', error);
        state.errors.invalid = 'Request sent failed! Please try again.';
    } finally {
      state.loading = false; // Set loading to false after the API call completes
    }
};
</script>
<style scoped>
@import "@/assets/styles/login-styles.css";
.newPassword-eye {
  position: absolute;
  top: 49%;
  right: 6%; 
  transform: translateY(-50%);
  cursor: pointer;
  color: var(--gray-secondary);; 
}
.confirmPassword-eye {
  position: absolute;
  top: 49%;
  right: 6%;
  transform: translateY(-50%);
  cursor: pointer;
  color: var(--gray-secondary);; 
}
.text-danger{
    position: absolute;
}
.input-wrapper {
  position: relative;
}
.invalid-feedback {
 display: grid !important;
 margin: 5px 9px;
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
.btn-secondary, .btn-secondary:hover{
    background-color: #3A506B !important; 
}
:deep(input[type="password"]::-ms-reveal),
:deep(input[type="password"]::-ms-clear),
:deep(input[type="text"]::-ms-clear) {
  display: none;
}
</style>