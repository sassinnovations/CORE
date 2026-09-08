import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router/router.js'
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@/assets/styles/global-styles.css";
import '@fontsource/poppins'; 
import 'highlight.js/styles/vs2015.css';
const pinia = createPinia()

const app = createApp(App);
app.use(pinia);
app.use(router);
app.mount('#app');
