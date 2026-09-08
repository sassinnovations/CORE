import { defineStore } from 'pinia'

export const useUserInfoStore = defineStore('UserInfoStore', {
  state: () => ({
    userInfo: null,
    userIdInfo: null,
    otpInfo: null,
    username:null,
  }),

  getters: {
    getuserInfo: (state) => state.userInfo,
    getuserIdInfo: (state) => state.userIdInfo,
    getOtpInfo: (state) => state.otpInfo,
    getUsername:(state) => state.username,

   getScreens: (state) => state.userInfo?.screens || {},

hasAccess: (state) => {
  
  return (screenKey) => {
    const screens = state.userInfo?.screens || {};
    console.log('scre',screens)
    // Parent can be a string or object
    if (!screens[screenKey]) return false;

    if (typeof screens[screenKey] === 'string') 
      return screens[screenKey] !== 'NA';

    if (typeof screens[screenKey] === 'object') 
      return Object.keys(screens[screenKey]).length > 0; // Check if there are any child keys

    return false;
  }
},
hasSubAccess: (state) => {
  return (mainKey, subKey) => {
    const screens = state.userInfo?.screens || {};
    return (
      screens[mainKey] &&
      typeof screens[mainKey] === 'object' &&
      screens[mainKey][subKey] &&
      screens[mainKey][subKey] !== 'NA'
    );
  }
}


  },

  actions: {
    storeUserInfo(user_info) {
      this.userInfo = user_info
    },
    storeUserIdInfo(userId_info) {
      this.userIdInfo = userId_info
    },
    storeOtpInfo(otp_info) {
      this.otpInfo = otp_info
    },
    storeUsername(username){
      this.username = username
    }
  },
})
