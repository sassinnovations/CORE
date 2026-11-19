<template>
    <div class="container-fluid">
        <div class="row no-gutter">
            <div class="col-md-5">
                <div class="login-class d-flex align-items-center py-3">
                    <!-- Demo content-->
                    <div class="container">
                        <div class="row">
                            <div class="col-lg-12 col-xl-9 mx-auto">
                                <!-- <img src="@/assets/images/archents_intergration_logo.png" alt="logo" class="mb-5" /> -->
                                <img src="@/assets/newIcons/core-logo.jpeg" alt="logo" class="logo-login" />
                                <!-- <div class="login_heading font_poppins">
                                    {{ pageData.title }}
                                </div> -->
                                <!-- <p class="my-3 font_poppins para w-subtitle-360 text-muted">
                                    {{ pageData.subTitle }}
                                </p> -->
                                <form @submit.prevent="submitForm" id="login-form">
                                    <!-- Login -->
                                    <!-- <div class="input-container">
                                        <input type="text" id="username"
                                            @input="state.errors.username = false; state.errors.invalid = false"
                                            autofocus="" @blur="validateUsername" v-model="state.username"
                                            :class="{ 'is-invalid': state.errors.username }" />
                                        <label for="username">User name</label>
                                    </div>
                                    <div class="input-container">
                                        <input :type="showPassword ? 'text' : 'password'" id="password"
                                            @input="state.errors.password = false; state.errors.invalid = false"
                                            @blur="validatePassword" v-model="state.password"
                                            :class="{ 'is-invalid': state.errors.password }">
                                        <i v-if="state.password.length > 0"
                                            :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }"
                                            class="password-eye" @click="showPassword = !showPassword;">
                                        </i>
                                        <label for="password">Password</label>
                                    </div> -->
                                    <div class="input-container mb-4">
                                        <input type="text" placeholder=""
                                            @input="state.errors.username = false; state.errors.invalid = false"
                                            autofocus="" class="emailtext"
                                            @blur="validateUsername" v-model="state.username"
                                            :class="{ 'is-invalid': state.errors.username }">
                                        <label class="raleway-semibold mb-2">Email</label>
                                    </div>
                                        <div v-if="state.errors.username" class="error-message">
                                            {{ state.errors.username }}
                                        </div>
                                    <div class="input-container">
                                        <!-- <div class="input-wrapper"> -->
                                            <input :type="showPassword ? 'text' : 'password'"
                                                placeholder=""
                                                @input="state.errors.password = false; state.errors.invalid = false"
                                                class="pswdtext"
                                                @blur="validatePassword" v-model="state.password"
                                                :class="{ 'is-invalid': state.errors.password }">
                                        <label class="raleway-semibold mb-2">Password</label>
                                            <!-- <i v-if="state.password.length > 0"
                                                :class="{ 'fas fa-eye': showPassword, 'fas fa-eye-slash': !showPassword }"
                                                class="password-eye" @click="showPassword = !showPassword;">
                                            </i> -->
                                            <FontAwesomeIcon v-if="state.password.length > 0"
                                                :icon="showPassword ? ['fas', 'eye-slash'] : ['fas', 'eye'] "
                                                class="password-eye" @click="showPassword = !showPassword"
                                            />
                                        <!-- </div> -->
                                    </div>
                                        <div v-if="state.errors.password" class="error-message">
                                            {{ state.errors.password }}
                                        </div>
                                        <div v-if="state.errors.invalid" class="error-message">
                                            {{ state.errors.invalid }}
                                        </div>
                                    <!-- Login ends -->
                                    <div class="d-flex flex-column">
                                        <div class="custom-control text-end mb-3">
                                            <router-link :to="pageData.redirectRoute"
                                                class="custom-control-label text-primary-custom text-decoration-none  raleway-medium">
                                                {{ pageData.redirectText }}
                                            </router-link>
                                        </div>
                                        <button type="submit"
                                            class="btn btn-secondary btn-block text-uppercase rounded-pill-5px shadow-sm w-100 raleway-bold mb-2"
                                            :disabled="state.loading && isErrors">
                                            <span v-if="state.loading && isErrors">Loading
                                                <font-awesome-icon icon="fa-solid fa-circle-notch" spin-pulse />
                                            </span>
                                            <span v-else>{{ pageData.submitText }}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        <!-- <p class="text-center my-3 raleway-semibold">{{ pageData.additionalInfo }}</p> -->
                    </div><!-- End -->
                </div>
            </div><!-- End -->
            <!-- The image half -->
            <div class="col-md-7 d-none d-md-flex bg-info bg-image-login">
            </div>
            <!-- The content half -->

        </div>
    </div>
</template>
<script setup>
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faEye, faEyeSlash, faCircleNotch, faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons'
import { ref, reactive, computed } from 'vue';
import { FORGOT_PASSWORD_PATH } from '@/routepaths.js';
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useUserInfoStore } from '@/store/userManagement/UserInfoStore';
import { encryptPwd } from '@/utils/crypto'
library.add(faEye, faEyeSlash,faCircleNotch, faCheckCircle, faTimesCircle)
const router = useRouter()
// const route = ref(useRoute())
const store = useUserInfoStore()
const showPassword = ref(false);

// Define page data based on the route
const state = reactive({
    errors: {},
    loading: false,
    username: '',
    password: '',
});
const pageData = ref({
    title: 'LOGIN',
    subTitle: 'Welcome To Archents Integration, Please Login Using Username And Password',
    redirectRoute: FORGOT_PASSWORD_PATH,
    redirectText: 'Forgot Password?',
    submitText: 'Sign in',
    additionalInfo: 'If you are a new user, please contact archents support team.',
})
const isErrors = computed(() => {
    return Object.keys(state.errors).length === 0
})

// Helper function to get screen key from path
const getScreenKeyFromPath = (path) => {
    if (path === '/dashboard') return 'dashboard';
    if (path === '/documents') return 'showDocuments';
    if (path === '/users') return 'users';
    if (path.startsWith('/reports')) return 'reports';
    if (path === '/mappings' || path === '/new-mapping') return 'mappings';
    if (path === '/incidents') return 'incidents';
    if (path.startsWith('/partnerProcessHub')) return 'processes';
    return null;
};

const validateUsername = () => {
    if (!state.username) {
state.errors.username = 'Email is required';
    }
};
const validatePassword = () => {
    if (!state.password) {
        state.errors.password = 'Password is required';
    }
};
const submitForm = async () => {
    // eslint-disable-next-line no-debugger
debugger;
    state.username = state.username.trim();    // removing leading & tailing white space for username.
    state.errors = {};
    state.loading = true;
    console.log(state.loading, 'sssssssssssss')
    console.log('secret loaded →', process.env.VUE_APP_PWD_SECRET);
    if (!state.username) {
        state.errors.username = 'Email is required';
    }
    if (!state.password) {
        state.errors.password = 'Password is required';
    }

    if (!state.username || !state.password) {
        return; // Stop here if either username or password is empty
    }

    try {
        const headers = { 'Content-Type': 'text/plain' };
        const reqObj = {
            userName: state.username,
            // password: state.password,
            password: encryptPwd(state.password)
        }
        console.log(reqObj, 'reqobj')
        const response = await axios.post(process.env.VUE_APP_LOGIN_URI, JSON.stringify(reqObj), { headers });
        console.log(response, 'response')
     if (response.data != 'False') {
  const userInfo = {
    username: state.username,
    roleType: response.data[0].roleType,
    screens: response.data[0].screens,
    organizationId: response.data[0].organizationId,
    organizationName: response.data[0].organizationName,
  };

  console.log(userInfo, 'userinfo');
  store.storeUserInfo(userInfo);
  localStorage.setItem('user_info', JSON.stringify(store.getuserInfo));
// eslint-disable-next-line no-debugger
debugger;
  const screens = userInfo.screens;
  
  // Get default landing page from settings, fallback to '/dashboard'
  let redirectPath = '/dashboard';
  const savedSettings = localStorage.getItem('generalSettings');
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings);
      if (parsed.defaultLandingPage) {
        redirectPath = parsed.defaultLandingPage;
      }
    } catch (e) {
      console.error('Error loading default landing page:', e);
    }
  }

  // ✅ Check if selected landing page has access, if not find first accessible module
  const landingPageKey = getScreenKeyFromPath(redirectPath);
  if (!landingPageKey || !screens[landingPageKey] || screens[landingPageKey] === 'NA') {
    // If dashboard access is missing or "NA", find the first accessible module
    if (!screens.dashboard || screens.dashboard === 'NA') {
      const availableScreens = [
        { key: 'showDocuments', path: '/documents' },
        { key: 'users', path: '/users' },
        { key: 'reports', path: '/reports/transactionReport' },
        { key: 'mappings', path: '/mappings' },
        { key: 'incidents', path: '/incidents' },
        { key: 'processes', path: '/partnerProcessHub/tradingPartners' },
      ];

      for (const screen of availableScreens) {
        const access = screens[screen.key];
        if (access && access !== 'NA') {
          redirectPath = screen.path;
          break;
        }
      }
    } else {
      // If dashboard is accessible but selected page is not, use dashboard
      redirectPath = '/dashboard';
    }
  }

  // ✅ Redirect based on last login or accessible screen
  if (response.lastLogin === null) {
    router.push('/profile');
  } else {
    router.push(redirectPath);
  }

} else {
  state.errors.invalid = 'Invalid Credentials';
}

    } catch (error) {
        console.error('Authentication error:', error);
        state.errors.invalid = 'Login Failed! Please try again.'
    } finally {
        state.loading = false; // Set loading to false after the API call completes
    }
};
</script>
<style scoped>
@import "@/assets/styles/login-styles.css";

.password-eye {
    position: absolute;
    top: 51%;
    right: 5%;
    transform: translateY(-50%);
    cursor: pointer;
    color: var(--gray-secondary);
    ;
}

.input-wrapper {
    position: relative;
}

.invalid-feedback {
    display: block;
    /* margin-top: 0.25rem;  */
    /* font-size: 80%; */
    /* color: #dc3545;  */
}

.font_poppins {
    font-family: 'poppins', sans-serif;
}

.para {
    font-size: 16px;
    font-weight: 600;
    line-height: 22px;
    width: 530px;
}

.login_heading {
    font-weight: 600;
    font-size: 24px;
    line-height: 19px;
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
.pswdtext, .emailtext {
    padding: 10px 10px 8px 15px !important;
}
.error-message {
    padding: 0 10px 10px 15px !important;
}
:deep(input[type="password"]::-ms-reveal),
:deep(input[type="password"]::-ms-clear),
:deep(input[type="text"]::-ms-clear) {
  display: none;
}
</style>