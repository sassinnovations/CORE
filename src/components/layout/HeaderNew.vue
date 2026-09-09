<template lang="">
    <header class="navbar sticky-top flex-md-nowrap p-0">
      <div class="row w-100">
        <div class=" col-3 brand_logo " :class="[isSideBarHide ? 'brand_logo_w' : '']" style="padding: 0px 26px;">
          <a class="col-md-3 col-lg-2 me-0 px-2 fs-6" href="#" :style="{'display':isSideBarHide ? 'none' : null}">
              <!-- <img class="archents_logo" alt="Archents logo" src="@/assets/images/archents_intergration_logo.png"> -->
              <img class="archents_logo" alt="Archents logo" src="@/assets/newIcons/core-logo.jpeg">
          </a>  
        </div>
        <div class= "col-9 actionIconsdiv" style="padding: 0px 20px;">
          <button @click="toggelClass" class="navbar-toggler position-absolute d-md-none collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#sidebarMenu" aria-controls="sidebarMenu" aria-expanded="false" aria-label="Toggle navigation">
              <span class="navbar-toggler-icon"></span>
          </button>
          <!-- icons for notification settings etc -->
          <a
            class="icons-div me-2"
            :class="{ 'icon-active': isUserGuideActive }"
            @click="goToUserGuide"
            data-tooltip="User Guide"
          >
            <img src="@/assets/newIcons/userguide.png" alt="mdo" class="actionsIcon">
          </a>
          <a
            class="icons-div me-2"
            :class="{ 'icon-active': isSettingsActive }"
            @click="settings"
            data-tooltip="Settings"
          >
            <img src="@/assets/newIcons/settings.png" alt="mdo" class="rounded-circle actionsIcon">
          </a>
          <a class="icons-div me-2" data-tooltip="Notifications">
            <img src="@/assets/newIcons/notifications.png" alt="mdo" width="20" height="20" class="rounded-circle actionsIcon">
          </a>
          <!-- <div class="user-profile flex-shrink-0 dropdown user-profile mx-1 " > -->
            <a class="d-block link-light text-decoration-none dropdown-toggle show profile" @click="myProfile" style="height: 30px;">

            <span
              class="user-initials"
              :class="{ 'icon-active': isProfileActive }"
              :style="{ backgroundColor: getUserInitialsColor(state.userInfo.username) }"
              data-tooltip="Profile"
            >
                {{ getUserInitials(state.userInfo.username) }}
            </span>
            </a>
          <!-- </div> -->
          <!-- <div class="user-profile flex-shrink-0 dropdown user-profile mx-1 " >
            <a href="#" class="d-block link-light text-decoration-none dropdown-toggle show" data-bs-toggle="dropdown" aria-expanded="true" style="height: 30px;">

            <span class="user-initials" :style="{ backgroundColor: getUserInitialsColor(state.userInfo.username) }">
                {{ getUserInitials(state.userInfo.username) }}
            </span>
            </a>
            <ul class="dropdown-menu text-small">
              <li class="dropdown-item" @click="myProfile">
                <img class="mx-2" src="@/assets/integration-img-icons/edit-profile_active.png"/> 
                <span class="raleway-semibold mx-2">My Profile</span>
              </li>
               <li class="dropdown-item"  @click="signOut">
                <img class="mx-2" src="@/assets/integration-img-icons/logout_active.png"/>
                <span class="mx-2 raleway-semibold">Logout</span>
              </li>
            </ul>
          </div>  -->
        </div>
      </div>
    </header>
</template>
<script setup>
import { onMounted, reactive, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
// const {toggelClass,isSideBarHide,toggelSideMenu} = inject('isShow')
// const formattedTime = ref('')
const state = reactive({
  userInfo: {},
})

// Active-state helpers for header icons
const isUserGuideActive = computed(() => route.path.startsWith('/user-guide'))
const isSettingsActive = computed(() => route.path.startsWith('/settings'))
const isProfileActive = computed(() => route.path.startsWith('/profile'))
const goToUserGuide = () => {
  router.push({ name: 'User Guide' }); // navigate to the component
};
const settings = () => {
  router.push({ name: 'Settings' });
};
onMounted(() => {
  // Retrieve user info from localStorage and make it reactive
  const userInfoString = localStorage.getItem('user_info')
  if (userInfoString) {
    const userInfo = JSON.parse(userInfoString) 
    state.userInfo = userInfo
  }
  // Update logged-in time every minute
  // updateTime()
  // setInterval(updateTime, 60000);
})

const getUserInitials=(userId)=> {
  if (!userId) return '';
  return userId.charAt(0).toUpperCase();
}
const myProfile = () => {
  router.push({ name: 'Profile Info' })
}
// const signOut = () => {
//   sessionStorage.removeItem('user_info')
//   // Redirect to login page
//   router.push({ name: 'Login' })
//    window.location.reload();
// }

const getUserInitialsColor=(username) =>{
  if (!username) return '#f0f0f0';
  const hash = username.split('').reduce((hash, char) => hash + char.charCodeAt(0), 0);
  const hue = hash % 360;
  const saturation = 60; // moderate saturation
  const lightness = 85; // high lightness for pastel colors
  const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  return color;
}
</script>
<style scoped>
@import "@/assets/styles/variables.css";
.navbar{
  background: #fff;
  height: 50px;
  border-bottom: 1px solid #CBD5E1;
}
.archents_logo{
  height: 20px;
}
.actionIconsdiv{
  display: flex;
  justify-content: end;
  align-items: center;
}
.actionsIcon{
  height: 22px;
  width: 22px;
  cursor: pointer;
}
.user-initials{
    height: 30px;
    width: 30px;
    border-radius: 50%;
    align-items: center;
    justify-content: center;
    display: flex;
    font-weight: 500;
    color: #3C678C;
    cursor: pointer;
    transition: background-color 0.2s ease;
}
.icons-div{
    height: 35px;
    width: 35px;
    /* background: #F9F9F9; */
    align-items: center;
    display: flex;
    justify-content: center;
    border-radius: 10px;
    cursor: pointer;
    transition: background-color 0.2s ease;
}
.icons-div:hover{
    background: #EFF6FF; /* darker highlight on hover */
}
.icon-active {
    background: #E0F2FE;
}
.user-initials:hover{
    background-color: #EFF6FF; /* or keep your HSL color if you prefer */
}
/* .dropdown-toggle::after{
  border: none !important;
  width: 1.25em;
  line-height: 0;
  content: '';
  background-image: url("@/assets/integration-img-icons/chevron-down.png");
  background-size: contain;
  height: 1.5em;
  background-repeat: no-repeat;
  position: relative;
  top: 15px;
  left: 10%;
} */
.dropdown-menu{
  width:180px;
  height: 94px;
  background: var(--white-color) 0% 0% no-repeat padding-box;
  box-shadow: 0px 2px 15px var(--black-border-shadow);
  border: 1px solid var(--gray-border-color);
  transform: translate(-2px, 5px);
  border-radius: 0;
  top: 33px;
    left: -97px;
  /*  
  position: absolute; inset: 0px 0px auto auto; margin: 0px; transform: translate(0px, 34px);
  */
}
.dropdown-menu .dropdown-item{
  height: 37px;
  border-bottom: 1px solid var(--gray-border-color);
  /* margin: 10px 0; */
}
.dropdown-menu .dropdown-item:not(:first-child){
  margin: 10px 0;
}
.dropdown-menu .dropdown-item img{
  width: 24px;
  height: 24px;
}
.dropdown-item:focus, .dropdown-item:hover{
  background-color:var(--gray-border-shadow);;
  cursor: pointer;
}
.user-profile{
  /* width:314px; */
  border-left-color: var(--white-color);
  border-left-style: solid;
  border-left-width: 1px;
  padding: 0 10px;
}
.dropdown-toggle::after {
  display: none !important;
}
/* Tooltip wrapper */
/* Tooltip wrapper */
.icons-div,
.user-initials {
  position: relative;
}

/* Tooltip bubble */
.icons-div::after,
.user-initials::after {
  content: attr(data-tooltip);
  position: absolute;
  bottom: -36px;                    /* distance below icon */
  left: 50%;
  transform: translateX(-50%);
  background: #4a4a4a;              /* Gmail tooltip gray */
  color: #fff;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  z-index: 20;
}

/* Show tooltip on hover */
.icons-div:hover::after,
.user-initials:hover::after {
  opacity: 1;
}
</style>