<template>
  <div v-if="isToastOpen">
    <div class="modal fade d-block show modal-process modal-toast">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content" style="height: 350px; width: 325px">
          
          <!-- Body -->
          <div class="modal-body">
              <!-- <img  v-if="confirmMode"  src="@/assets/newIcons/delete-popup.png"  alt="Delete Warning"  class="img-fluid d-block mx-auto" style="max-height: 180px;"  /> -->
              <img  :src="toastImage"  alt=""  class="img-fluid d-block mx-auto" style="max-height: 180px;"  />
          </div>
          
          <!-- Text Section -->
          <div class="mx-3">
            <div 
              class="modal-text text-center" 
              style="color: #64748B; font-size: 14px; font-weight: 500;">
              {{toastTitle}}
            </div>
            <p class="text-center" style="font-size: 12px; color: #64748B;">
              {{ toastSubTitle }}
            </p>
          </div>

          <!-- Footer -->
          <div class="modal-footer d-flex justify-content-center" style="background-color: #F8FAFC;">
            <template v-if="confirmMode">
              <button class="btn cancel-btn" @click="closeModal">Cancel</button>
              <button class="btn grant-btn" @click="confirmDelete">Continue</button>
            </template>
            <template v-else>
              <button class="btn grant-btn" @click="closeModal">OK</button>
            </template>
          </div>

        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits,computed } from "vue";

const props = defineProps({
  isToastOpen: Boolean,
  toastTitle: String,
  toastSubTitle:String,
  confirmMode: { type: Boolean, default: false } // true=delete confirm, false=info/exists
});

const emits = defineEmits(["closeToast", "confirmYes"]);

const closeModal = () => {
  emits("closeToast");
};

const confirmDelete = () => {
  emits("confirmYes");
};
const toastImage = computed(() => {
   // eslint-disable-next-line no-debugger
debugger;
  const title = props.toastTitle|| "";
if (title.includes("Partner Already Exists")) {
    return require("@/assets/newIcons/partneralreadyexists-img.png");
  } 
  else if (title.includes("Details Already Exist") || title.includes("User ID Already Exists")) {
    return require("@/assets/newIcons/detailsexists-img.png");
  } else if (props.confirmMode) {
    // Only show delete image when explicitly a delete popup
    return require("@/assets/newIcons/delete-popup.png");
  }
  else{
    // no image
    return null
  }
});

</script>

<style scoped>
.cancel-btn {
  color: #455A64;
  background-color: #F4F4F4;
  font-size: 12px;
  width: 120px;
}
.grant-btn {
  background-color: #3A506B;
  color: #ffffff;
  font-size: 12px;
  width: 120px;
}
</style>
