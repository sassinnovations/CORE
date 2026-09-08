import CryptoJS from 'crypto-js'
// Vue CLI exposes envs via process.env
const SECRET =
  process.env.VUE_APP_PWD_SECRET || null;

if (!SECRET) {
  console.error('[crypto] VUE_APP_PWD_SECRET is missing - password will not be encrypted');
}

export const encryptPwd = raw =>
  SECRET ? CryptoJS.AES.encrypt(raw, SECRET).toString() : raw;
