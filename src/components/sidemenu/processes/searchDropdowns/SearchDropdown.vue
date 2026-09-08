<template lang="">
    <div class="input-container">
        <div v-if="isSelectField">
            <select 
                class="input-protocol segoeui-regular form-select" placeholder=""
                :id="'select-' + fieldIndex" 
                :value="searchText" 
                @change="selectOption($event.target.value)"
            >
                <option value="" style="padding: 30px;">Select</option>
                <option v-for="(option, index) in labelOptions[label]" :key="index" :value="option">{{ option }}</option>
            </select>
            <label for="protocol" class="segoeui-semibold" placeholder="select">{{label}}</label>

        </div>
        <div v-else>
            <input   type="text" class="input-protocol segoeui-regular" placeholder=" "
                :id="'search-' + fieldIndex"
                :value="searchText" 
                @input="filterOptions($event), checkPattern($event, label)"  :pattern="getPattern(label)"
            />
            <span v-if="patternError" class="error-message">{{ patternErrorMessage }}</span>
            <label for="protocol" class="segoeui-semibold" placeholder="">{{label}}</label>
            <div class="dropdown protocol" v-if="isDropdown">
                <ul>
                    <li v-for="(option, index) in filteredOptions" :key="index" @click="selectOption(option)">{{ option }}</li>
                </ul>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, defineProps,defineEmits,watch,computed} from 'vue';
import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore'

const props = defineProps({
    options: {
      type: Array,
      required: true,
    },
    label:{
        type: String,
        required: true,
    },
    fieldIndex: {
      type: Number,
      required: true,
    },
    reset: {
      type: Boolean,
      required: true,
    },

})
const emits = defineEmits(['updateSearchTerm','patternError'])
const searchText = ref('')
const isDropdown = ref(false)
const filteredOptions = ref([])
const docStore = useShowDocumentsStore()                                     

/* ① first render */
if (props.label === 'Message ID' && docStore.filterRecordNum) {              
  searchText.value = String(docStore.filterRecordNum)                        
  emits('updateSearchTerm', {                                                
    type: 'basic',                                                           
    index: props.fieldIndex,                                                 
    value: searchText.value                                                  
  })                                                                         
}

/* ② keep in sync if store value changes while component is alive */
watch(searchText, (val) => {
  emits('updateSearchTerm', { type: "basic", index: props.fieldIndex, value: val });

  // ✅ If this is "Message ID" field and user cleared it manually, reset store filter
  if (props.label === 'Message ID' && val === '' && docStore.filterRecordNum) {
    docStore.clearFilterRecordNum(); // trigger normal data load next time
  }
});
const isSelectField = computed(() => {
    return props.label === 'Protocol Type' || props.label === 'Message Type' || props.label === 'Split required' || props.label === '80Bit Required' || props.label === 'Batch OutputFiles Required';
});
const labelOptions = {
    'Protocol Type': ['FTP', 'SFTP', 'HTTP', 'AS2','AS2_orgLevel'],
    'Message Type': ['X12', 'EDIFACT', 'CSV', 'XML', 'JSON', 'FLAT FILE'],
    'Split Required': ['TRUE', 'FALSE'],
    '80Bit Required': ['True', 'False'],
    'Batch OutputFiles Required': ['TRUE', 'FALSE']
};

const filterOptions = (e)=>{
    searchText.value = e.target.value;
    e.target.value.length > 0 ? isDropdown.value = true : isDropdown.value = false
    filteredOptions.value = props.options.filter(option => {
            if(typeof option === 'number'){
                return option.toString().toLowerCase().includes(searchText.value.toLowerCase())
            }else{
                return option.toLowerCase().includes(searchText.value.toLowerCase())
            }
        }
    );
}
const  selectOption = (option)=> {
    searchText.value = option;
    filteredOptions.value = [];
    emits('updateSearchTerm',{ type:"basic",index: props.fieldIndex, value: searchText.value })
}  

watch(searchText, () => {
      emits('updateSearchTerm', {type:"basic", index: props.fieldIndex, value: searchText.value });
    });
watch(
    () => props.reset,
    reset => {
        if (reset) {
          searchText.value = '';
          checkPattern({ target: { value: '' } }, props.label); //checks the checkPattern method & clears the error msg if any exists
          filteredOptions.value = []; // Clear the dropdown options
          isDropdown.value = false; // Close the dropdown
        }
      }
)
const getPattern = (label) => {
    if(label === 'Message ID') {
        return '^[0-9]+$'; // pattern for numeric digits only
    }else {
        return ''; // no pattern for other fields
    }
}
const patternError = ref(false)
  const patternErrorMessage = ref('')
const checkPattern = (event, label) => {
    const input = event.target;
    const pattern = input.pattern;
    const inputValue = input.value;
    const regex = new RegExp(pattern);
    if (inputValue.length >= 1) { // Check if the input value has at least 1 character
        if (!regex.test(inputValue)) {
            patternError.value = true
            if (label === 'Message ID') {
            patternErrorMessage.value = 'Message Id must be Numbers'
            } else {
            patternErrorMessage.value = 'Invalid input'
            }
            emits('patternError', true)

        }else {
            patternError.value = false
            patternErrorMessage.value = ''
            // Emit an event to the parent component
            emits('patternError', false)
        }
    }else { // If the input value is empty, reset the error message
      patternError.value = false
      patternErrorMessage.value = ''
      // Emit an event to the parent component
    emits('patternError', false)
    }
};
// console.log(patternError.value,'searchhhhhhhhhhhhhhhhhhh')
  
</script>
<style scoped>
    /* Style for the input field */
    .input-container input,.input-container select {
        width: 100%;
        padding: 10px;
        border: 1px solid var(--search-input-border);
        border-radius: 5px;
        font-size: 16px;
        height:36px;
    }
    .input-container:focus-within  {
     border-bottom: 1px solid #3A506B !important;
   }
    .input-container input:focus-visible,.input-container select:focus-visible{
        outline: 0;
    }
    /* Style for the focus outline label */
    .input-container label {
        position: absolute;
        top: 0;
        left: 10px;
        pointer-events: none;
        padding: 8px;
        transition: 0.2s;
        font-size: 14px;
        color: var(--dark-color);
        position: absolute;
        font-weight: normal;
    }
    /* Style for the focus outline label when the input field is focused or has a value */
    .input-container input:focus ~ label,
    .input-container input:not(:placeholder-shown) ~ label,
    .input-container select:focus ~ label,
    .input-container select:not(:placeholder-shown) ~ label {
        top: -13px;
        left: 8PX;
        background-color: var(--white-color);
        font-size: 12px;
        padding: 0px 5px;
        font-weight: 700;
    }

    /* search dropdown */
    /* .input-protocol:focus ~ .dropdown.protocol{
        display: none;
    } */
    /* .input-protocol:not(:focus) ~ .dropdown.protocol{
        display: none;
    } */
    .dropdown {
    position: relative;
    bottom: 1px;
    /* display: inline-block; */
    }

    .dropdown ul {
    list-style-type: none;
    padding: 0;
    margin: 0;
    /* border: 1px solid #ccc; */
    border-radius: 0px 0px 7px 7px;
    border-top-width: 0px;
    border-top-color: transparent;
    max-height: 200px;
    overflow-y: auto;
    width:auto;
    position: absolute;
    width: 100%;
    background-color: whitesmoke;
    z-index: 999;
    }

    .dropdown ul li {
    padding: 10px;
    cursor: pointer;
    }

    .dropdown ul li:hover {
    background-color: #f2f2f2;
    }
    /* search dropdown ends */
</style>