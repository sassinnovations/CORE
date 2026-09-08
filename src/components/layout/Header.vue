<template lang="">
    <header class="navbar sticky-top flex-md-nowrap p-0 shadow">
      <div class="brand_logo" :class="[isSideBarHide ? 'brand_logo_w' : '']">
         <img class="menu-icon" alt="" src="@/assets/integration-img-icons/menu_12786855.png" @click="toggelSideMenu()">
          <a class="col-md-3 col-lg-2 me-0 px-2 fs-6" href="#" :style="{'display':isSideBarHide ? 'none' : null}">
              <!-- <img class="archents_logo" alt="Archents logo" src="@/assets/images/archents_intergration_logo.png"> -->
              <img class="archents_logo" alt="Archents logo" src="@/assets/images/dexa_logo.png">
          </a>  
      </div>
        <button @click="toggelClass" class="navbar-toggler position-absolute d-md-none collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#sidebarMenu" aria-controls="sidebarMenu" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="flex-shrink-0 dropdown user-profile mx-1">
            <a href="#" class="d-block link-light text-decoration-none dropdown-toggle show" data-bs-toggle="dropdown" aria-expanded="true">
              <img src="@/assets/integration-img-icons/profile.png" alt="mdo" width="33" height="33" class="rounded-circle">
              <span class="text-user">{{state.userInfo.username}}</span>
            </a>
            <ul class="dropdown-menu text-small">
              <li class="dropdown-item" @click="myProfile">
                <img class="mx-2" src="@/assets/integration-img-icons/edit-profile_active.png"/> 
                <span class="raleway-semibold mx-2">My Profile</span>
              </li>
              <li class="dropdown-item"  @click="changePassword">
                <img class="mx-2" src="@/assets/integration-img-icons/logout_active.png"/>
                <span class="mx-2 raleway-semibold">Change Password</span>
              </li>
              <li class="dropdown-item">
                <img class="mx-2" src="@/assets/integration-img-icons/037-discount.png" /> 
                <span class="mx-2 raleway-semibold">Support</span>
              </li>
              <!-- <li class="dropdown-item">
                <img class="mx-2" src="@/assets/integration-img-icons/mypatients_active.png"/>
                <span class="mx-2 raleway-semibold">Settings</span>
              </li> -->
              <li class="dropdown-item"  @click="signOut">
                <img class="mx-2" src="@/assets/integration-img-icons/logout_active.png"/>
                <span class="mx-2 raleway-semibold">Logout</span>
              </li>
              <!-- <li>
                <p class="dropdown-item">Signed in as {{ state.userInfo.username }}</p>
                <span>System Time: {{ formattedTime }}</span>
              </li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item"  @click="signOut">Sign out</a></li> -->
            </ul>
         </div>
    </header>
</template>
<script setup>
import { inject,onMounted,reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const {toggelClass,isSideBarHide,toggelSideMenu} = inject('isShow')
// const formattedTime = ref('')
const state = reactive({
  userInfo: {},
})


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

const myProfile = () => {
  router.push({ name: 'Profile Info' })
}
const signOut = () => {
  localStorage.removeItem('user_info')
  // Redirect to login page
  router.push({ name: 'Login' })
   window.location.reload();
}
const changePassword=()=>{
  router.push({name: 'ResetPassword'})
}
// const updateTime = () => {
//   const now = new Date();
//   const options = { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' };
//   formattedTime.value = now.toLocaleDateString('en-US', options);
// }
</script>
<style scoped>
@import "@/assets/styles/variables.css";


.navbar .navbar-toggler {
  top: .25rem;
  right: 1rem;
}
header.navbar{
    background-color: var( --blue-secondary);
    height:55px;
}
.brand_logo{
  background-color: var(--white-color);
  width: 215px;
  height: 55px;
}
.brand_logo_w{
  width: 60px;
}
.archents_logo{
    /* width: 65%; */
    width: 83px;
    top: 13px;
    left: 20px;
    position: relative;
}
.brand_logo .menu-icon{
  width: 32px;
  height: 32px;
  top: 12px;
  left: 13px;
  position: relative;
  cursor: pointer;
}
.link-dark,.link-dark:focus {
    color: rgba(255,255,255,0.5) !important;
}
 .link-dark:hover {
    color: rgba(255,255,255,0.8) !important
}
.user-profile{
  width:314px;
  border-left-color: var(--white-color);
  border-left-style: solid;
  border-left-width: 1px;
  padding: 0 10px;
}
@media (max-width: 767.98px) {
  .archents_logo {
    /* width: 45%; */
    width: 83px;
  }
  .navbar .navbar-toggler{
    top: 0.2rem;
    right: 0rem;
    z-index: 99;
  }
  .navbar-toggler-icon{
    /* width: 1em; */
    height: 2em;
    background-image: url("@/assets/integration-img-icons/menu_icon_white.png") !important;
  }
  .navbar-toggler:focus{
    box-shadow: 0 0 0 0.001rem;
  }
  .user-profile.mx-4{
    position: relative;
    right: 14%;
    margin: 0 !important;
    width:auto !important;
  }
  .brand_logo{
    width:125px;
  }
  .brand_logo img.menu-icon{
    display: none;
  }
  header.navbar{
    position: relative;
  }
  header .user-profile{
    position: absolute;
    left: 30%;
  }
  header .user-profile .dropdown-toggle::after{
    left: 2%;
  }
}
.text-user{
  padding: 0 5%;
  color: var(--white-color);
  font-family: 'Raleway-Medium';
  font-size: 16px;
}
.dropdown-toggle::after{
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
}
.dropdown-menu{
  width:295px;
  height: 187px;
  background: var(--white-color) 0% 0% no-repeat padding-box;
  box-shadow: 0px 2px 15px var(--black-border-shadow);
  border: 1px solid var(--gray-border-color);
  transform: translate(-2px, 5px);
  border-radius: 0;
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
</style>