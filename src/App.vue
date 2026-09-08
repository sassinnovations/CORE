<template>
 <div>
  <router-view></router-view>
 </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { logEvent } from '@/utils/LogsUtilities'  // Make sure this is the correct path

function handleGlobalClick(event) {
  const userInfo = localStorage.getItem('user_info')
  if (!userInfo) return // only log after login

  // Target only buttons, links, and submit inputs
  const target = event.target.closest('[data-log],button, a, input[type="submit"]')
  if (target) {
    // Try to get a meaningful label
    const description =
      target.getAttribute('data-log') ||
      target.innerText?.trim() ||
      target.getAttribute('aria-label') ||
      target.getAttribute('title') ||
      'Unnamed Action'

    logEvent('Click', `User clicked: ${description}`)
  }
}

onMounted(() => {
  document.body.addEventListener('click', handleGlobalClick)
})

onBeforeUnmount(() => {
  document.body.removeEventListener('click', handleGlobalClick)
})

function updateFavicon() {
  const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const favicon = document.getElementById('favicon');
  if (darkMode) {
    favicon.href = '/assets/newIcons/favicon-white-bg.png';
  } else {
    favicon.href = '/assets/newIcons/favicon-blue-bg.png';
  }
}

// Initial check
updateFavicon();

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateFavicon);

</script>

<style>
@import '@/assets/styles/font-style.css';


</style>
