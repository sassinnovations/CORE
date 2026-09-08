<template>
    <div>
        <div class="modal fade modal-process" :class="{ 'd-block': showViewModal,'show':showViewModal  }">
        <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                <div class="modal-content">
                    <div class="modal-header bg-secondary text-white">
                        <h1 class="modal-title">File data</h1>
                    </div>
                    <div class="modal-body">
                        <table v-if="fileData.length" class="table">
                            <thead>
                                <tr>
                                    <th v-for="(col, index) in fileData[0]" :key="index">{{ col }}</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(row, rowIndex) in fileData.slice(1)" :key="rowIndex">
                                    <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
                                </tr>
                            </tbody>
                        </table>
                        <p v-else>No data available to display.</p>
                    </div>
                    <div class="modal-footer justify-content-start gap-2 d-flex justify-content-end">
                        <button type="button" class="btn btn-download" @click="downloadMrsFle">Download</button>
                        <button type="button" class="btn btn-cancel" @click="closeModal">Cancel</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="modal-backdrop fade show" v-if="showViewModal"></div>
    </div>
</template>
<script setup>
import { ref,defineProps,defineEmits } from 'vue'
import * as XLSX from 'xlsx';

const props = defineProps({
    showViewModal: {
        type: Boolean,
        required: true
    },
    fileData: {
        type: Array,
        required: true
    },
    originalFileName: {
        type: String,
        required: true 
    } 
})
const emit = defineEmits(['close']);

const viewedItem = ref({ ...props.value })
console.log(props.originalFileName,'originalfilename')
console.log('viewedItem',viewedItem)
const closeModal = () => {
    emit('close');
}
// const dynamicMappingDetails = ref({ ...props.selectedItem })
const downloadMrsFle = () => {
  if (props.fileData) {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(props.fileData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const fileName = props.originalFileName.endsWith('.xlsx') ? props.originalFileName : `${props.originalFileName}.xlsx`;
    link.download = fileName; // Change the file name as needed
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link); // Clean up after download
  }
};

</script>
<style scoped>
  @import "@/assets/styles/global-styles.css";
  .btn-download{
    background-color: var(--blue-secondary);
    color: #fff;
  }
.modal-dialog{
    width: 65%;
}
</style>