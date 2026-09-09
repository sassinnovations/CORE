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
                                <img src="@/assets/newIcons/core-logo.jpeg" alt="logo" class="mb-5 logo-login" />
                                <h5 class="exo-bold">
                                    {{!state.forgotPasswordSent ? pageData.title : pageData.otpTitle}}
                                </h5>
                                <p class="mb-4 raleway-medium w-subtitle-330" :class="[!state.forgotPasswordSent ? 'text-muted' : 'text-muted fw-semibold']">
                                    {{!state.forgotPasswordSent ? pageData.subTitle : pageData.otpSubtitle}} 
                                </p>
                                <form @submit.prevent="submitForm" id="login-form">
                                    <!-- Forgot Password -->
                                        <div class="input-container" v-if="!state.forgotPasswordSent">
                                            <input type="text" placeholder="" @input="state.errors.username = false,state.errors.invalid = false; validateEmail()"
                                                autofocus="" class=""  @blur="validateUsername"
                                                v-model="state.username" :class="{ 'is-invalid': state.errors.username }">
                                            <label class="raleway-semibold mb-2">Email</label>
                                        </div>
                                        <div v-if="!state.forgotPasswordSent">
                                            <div v-if="state.errors.username" class="text-danger">
                                                {{ state.errors.username }}
                                            </div>
                                            <div v-if="state.errors.invalid" class="text-danger">
                                                {{ state.errors.invalid }}
                                            </div>
                                            </div>
                                        <!-- OTP -->
                                        <div class="input-container" v-if="state.forgotPasswordSent">
                                            <input type="text" @input="state.errors.otp = false,state.errors.invalid = false"
                                                autofocus="" class="" placeholder=" "
                                                v-model="state.otp" :class="{ 'is-invalid': state.errors.otp }" maxlength="4" @keypress="handleKeyPress">
                                            <label class="raleway-semibold mb-2">Enter OTP</label>
                                        </div>
                                        <div v-if="state.forgotPasswordSent">
                                            <div v-if="state.errors.otp" class="text-danger">
                                                {{ state.errors.otp }}
                                            </div>
                                            <div v-if="state.errors.invalid" class="text-danger">
                                                {{ state.errors.invalid }}
                                            </div>
                                            </div>
                                        <span v-if="state.forgotPasswordSent" class="btn btn-link p-0 re-send" :disabled="state.timer > 0">
                                            <span v-if="state.timer > 0" class="resend-otp-link">
                                                Resend OTP <span class="resend-otp-timer">in {{ state.timer }}s</span>
                                            </span>
                                            <span v-else >
                                                <span style="color: black; text-decoration: none;cursor: default;">Didn't receive OTP ?</span>
                                                <span class="resend-otp" @click="resendOtp()" >Resend OTP</span>
                                            </span>
                                        </span>
                                        <!-- <span v-if="state.forgotPasswordSent" @click="resendOtp()" class="btn btn-link p-0" :disabled="state.timer > 0">
                                            {{ state.timer > 0 ? `Resend OTP in ${state.timer}s` : 'Resend OTP' }}
                                        </span>  -->
                                    <!-- Forgot Password ends -->
                                    <div class="d-flex flex-column">
                                        <div class="custom-control text-end mb-2">
                                            <router-link :to="pageData.redirectRoute" class="custom-control-label text-primary-custom text-decoration-none raleway-medium">
                                                {{pageData.redirectText}}
                                            </router-link>
                                        </div>
                                        <button type="submit"
                                          class="btn btn-secondary btn-block text-uppercase rounded-pill-5px shadow-sm w-100 raleway-bold my-3"
                                         :disabled="state.loading || !isEmailValid">
                                            <span v-if="state.loading">Loading
                                                <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
                                            </span>
                                            <span v-else>{{ pageData.submitText }}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        <p class="text-center my-5 raleway-semibold">{{ pageData.additionalInfo }}</p>
                    </div><!-- End -->
                </div>
            </div><!-- End -->
        </div>
    </div>
</template>
<script setup>
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {faCircleNotch,faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons'
import {ref,reactive,computed,watch } from 'vue';
import {LOGIN_PATH} from '@/routepaths.js';
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useUserInfoStore } from '@/store/userManagement/UserInfoStore';
library.add(faCircleNotch,faCheckCircle, faTimesCircle)
const router = useRouter()
const store = useUserInfoStore()
// Define page data based on the route
const state = reactive({
    errors: {},
    loading: false,
    username: '',
    otp:'',    
    forgotPasswordSent:false,
    timer: 0,
    otpAttemptCount: 0, // Track failed attempts
    maxOtpAttempts: 3,  // Limit attempts per OTP
    otpExpired: false
});

const pageData = ref({
    title: 'Forgot your password?',
    subTitle: "Enter your email, we will reset your password.",
    redirectRoute: LOGIN_PATH,
    redirectText: 'Back to login',
    submitText: 'Submit',
    additionalInfo: 'If you are a new user, please contact archents support team.',
    otpTitle:'Well done.' ,
    otpSubtitle:"You've got an OTP to your email to reset your password. Let's make it happen"
});

// Check if email is valid
const isEmailValid = computed(() => {
  if (state.forgotPasswordSent) {
    // If OTP is sent, check if OTP is entered (for OTP submission)
    return state.otp && state.otp.trim().length === 4;
  }
  
  // For email submission, check if email is valid
  const emailValue = state.username?.trim();
  if (!emailValue) {
    return false;
  }
  
  const emailPattern = /^[a-zA-Z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,}$/;
  return emailPattern.test(emailValue);
})
const handleKeyPress=(event)=> {
    const char = String.fromCharCode(event.charCode);
    if (!/\d/.test(char)) {
      event.preventDefault();
    }
  }
// Email validation function - similar to AddNewProcess
const validateEmail = () => {
  if (state.forgotPasswordSent) return; // Don't validate if OTP is sent
  
  const emailValue = state.username?.trim();
  const emailPattern = /^[a-zA-Z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,}$/;

  // 1️⃣ Empty check - don't show error while typing, only clear errors
  if (!emailValue) {
    state.errors.username = false;
    return;
  }

  // 2️⃣ Syntax validation
  if (!emailPattern.test(emailValue)) {
    state.errors.username = 'Invalid email';
    return;
  }
  // 3️⃣ If valid
  state.errors.username = false;
};

const validateUsername = () => {

if (!state.forgotPasswordSent) {
    if (!state.username || !state.username.trim()) {
        state.errors.username = 'Email is required';
    } else {
        // Validate email format on blur
        validateEmail();
    }
}
};
const submitForm = async () => {
    // eslint-disable-next-line no-debugger
    debugger;
    state.username = state.username.trim();
    state.errors = {};

  // ✅ Validation first — before loading or API
  if (!state.forgotPasswordSent) {
    if (!state.username || !state.username.trim()) {
      state.errors.username = "Email is required";
      return; // stop here if no email
    }
    // Validate email format using the validateEmail function
    validateEmail();
    if (state.errors.username) {
      return; // stop here if email format is invalid
    }
  }

  if (state.forgotPasswordSent && !state.otp) {
    state.errors.otp = "Please enter OTP you received";
    return; // stop here if no OTP
  }

  state.loading = true;

  try {
    const headers = { "Content-Type": "text/plain" };

    // 🧩 Step 1: Send OTP
    if (!state.forgotPasswordSent) {
      const reqObj = { userName: state.username, otp: "" };
      const response = await axios.post(
        process.env.VUE_APP_FORGOT_PASSWORD_URI,
        JSON.stringify(reqObj),
        { headers }
      );

      if (response.status === 200) {
        state.forgotPasswordSent = true;
        state.otpAttemptCount = 0;
      } else {
        state.errors.invalid = "Entered user name is wrong. Please try again";
      }

    } else {
      // 🧩 Step 2: Verify OTP
      if (state.otpAttemptCount >= state.maxOtpAttempts) {
        state.errors.invalid =
          "You have exceeded maximum invalid OTP attempts. Tap 'Resend OTP' to get a new code.";
        return;
      }

      const reqObj = { userName: state.username, otp: state.otp };
      const response = await axios.post(
        process.env.VUE_APP_FORGOT_PASSWORD_URI,
        JSON.stringify(reqObj),
        { headers }
      );

   if (response.data === true || response.data === "true") {
    sessionStorage.setItem('otpVerified', '1');
    sessionStorage.setItem('otpUser', state.username);   
    router.replace({ name: 'ResetPassword' });  
    return;
    }
    else {
            state.otpAttemptCount += 1;
            const remaining = state.maxOtpAttempts - state.otpAttemptCount;
            state.errors.invalid =
            remaining > 0
                ? `Invalid OTP. Please try again. (${remaining} attempts left)`
                : "You have exceeded maximum OTP attempts. Tap 'Resend OTP' to get a new code.";
        }
        }
    } catch (error) {
        console.error("Authentication error:", error);
        state.errors.invalid = "Request failed! Please try again.";
    } finally {
        state.loading = false;
    }
};



const resendOtp = async () => {
    if (state.timer > 0) {
        return; // Do not proceed if the timer is still running
    }
    state.errors = {};
    state.loading = true;
    try {
        const headers = { 'Content-Type': 'text/plain' };
        const reqObj = {
            userName: state.username,
            otp: ""
        }
        const response = await axios.post(process.env.VUE_APP_FORGOT_PASSWORD_URI, JSON.stringify(reqObj), { headers });
        if (response.status === 200) {
            const otp = response.data.toString()
            store.storeOtpInfo(otp)
            startTimer();
            // Reset OTP attempts each time a new OTP is sent
            state.otpAttemptCount = 0;
        } else {
            state.errors.invalid = 'Failed to resend OTP. Please try again';
        }
    } catch (error) {
        console.error('Resend OTP error:', error);
        state.errors.invalid = 'Request failed! Please try again.';
    } finally {
        state.loading = false;
    }
}
const startTimer = () => {
    state.timer = 120;
    const countdown = setInterval(() => {
        if (state.timer > 0) {
            state.timer--;
        } else {
            clearInterval(countdown);
        }
    }, 1000);
}
// Watcher for forgotPasswordSent to start the timer
watch(() => state.forgotPasswordSent, (newValue) => {
    if (newValue) {
        startTimer();
    }
});
</script>
<style scoped>
@import "@/assets/styles/login-styles.css";

.resend-otp-timer {
    color: red;
}

.resend-otp-link {
    cursor: not-allowed !important;
}
.re-send{
    text-decoration: none;
    margin-left: 9px;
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
</style>