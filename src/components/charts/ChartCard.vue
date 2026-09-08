<template>
    <div class="col-md-6 mb-4">
      <div class="card">
        <h5 class="card-header bg-navy text-white">{{ title }}</h5>
        <div class="card-body">
            <slot></slot>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { defineProps } from 'vue';
  defineProps({
    title: String,
  });
  </script>
  
  <style scoped>
  .bg-navy {
    background-color: #000080;
  }
  </style>