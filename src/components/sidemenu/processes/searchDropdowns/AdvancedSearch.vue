<template>
  <div class="input-container">

    <!-- 1️⃣ SELECT FIELD -->
    <div v-if="isSelectField" class="select-wrapper">
      <select class="input-protocol segoeui-regular " :id="'select-' + fieldIndex" v-model="searchText" @change="selectOption($event.target.value)">
        <option value="">Select</option>
        <option 
          v-for="(option, index) in labelOptions[label]" 
          :key="index" 
          :value="option">
          {{ option }}
        </option>
      </select>
      <img src="@/assets/newIcons/down-arrow.png" alt="Dropdown" class="select-arrow-icon"/>
      <label :for="'search-' + uniqueFieldIndex" class="segoeui-semibold">
        {{ label }}
      </label>
    </div>

    <!-- 2️⃣ CONTACT NUMBER FIELD -->
 <div v-else-if="label === 'Contact Number'">
    <div class="phone-number-container pt-2">
  <div class="country-select-wrapper">
    <div class="selected-flag" @click="showDropdown = !showDropdown">
      <img :src="selectedCountryObj.flag" class="flag-icon" />
      <span>{{ selectedCountryObj.name }}</span>
      <img  src="@/assets/newIcons/down-arrow.png"  alt="Dropdown"  class="down-arrow-icon"/>
    </div>

    <div class="dropdown-list" v-if="showDropdown">
      <div
        class="dropdown-item"
        v-for="country in countryCodes"
        :key="country.iso"
        @click="selectCountry(country)"
      >
        <div class="left-section">
          <img :src="country.flag" class="flag-icon" />
          <span class="country-name">{{ country.name }}</span>
        </div>
        <span class="country-code">{{ country.code }}</span>
      </div>
    </div>
  </div>

  <!-- ✅ Use prefix + input together -->
  <div class="phone-input-wrapper">
    <span class="country-prefix">{{ selectedCountryObj.code }}</span>
    <div class="phone-input-container">
      <input
        type="text"
        class="input-protocol segoeui-regular phone-input p-0"
        placeholder=" "
        :id="'search-' + uniqueFieldIndex"
        :value="searchText"
        @input="filterOptions($event), checkPattern($event, label)"
        :pattern="getPattern(label)"
        @keydown="onPhoneKeyDown($event)"
        @focus="showDropdown = false"
        @click="showDropdown = false"
      />
      <!-- 👇 Fake placeholder: shows only when phone number is empty -->
      <span
        v-if="!searchText || searchText === ''"
        class="fake-phone-placeholder"
      >
        {{ phonePlaceholder }}
      </span>
    </div>
  </div>

  <label :for="'search-' + uniqueFieldIndex" class="segoeui-semibold float-top-label phone-field">
    {{ label }}
  </label>
</div>

      <!-- <span v-if="patternError" class="error-message">{{ phoneNumberpatternErrorMessage }}</span> -->
    </div>


    <!-- 3️⃣ DEFAULT INPUT -->
    <div v-else class="input-wrapper">
      <input 
        :type="type === 'datetime-local' ? 'datetime-local' : 'text'"
        class="input-protocol segoeui-regular"
        placeholder=" "
        :id="'search-' + uniqueFieldIndex"
        v-model="searchText"
        @input="filterOptions($event), checkPattern($event, label)"
        @click="openDateSelector"
        :pattern="getPattern(label)"
        :min="getMinDateTime(label)"
        :max="getMaxDateTime()"
      />

      <label :for="'search-' + uniqueFieldIndex" class="segoeui-semibold">
        {{ label }}
      </label>

      <div class="dropdown protocol" v-if="isDropdown">
        <ul>
          <li 
            v-for="(option, index) in filteredOptions" 
            :key="index" 
            @click="selectOption(option, label)"
          >
            {{ option }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Error shown AFTER the border -->
    <div class="error-container" v-if="patternError || errorMessage">
      <span v-if="patternError" class="error-message">
        {{ patternErrorMessage }}
      </span>
      <span v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </span>
    </div>

  </div>
</template>

<script setup>
import { ref, defineProps,defineEmits,watch,watchEffect,computed,nextTick, onMounted} from 'vue';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

import { useShowDocumentsStore } from '@/store/documents/ShowDocumentsStore'

const docStore = useShowDocumentsStore()     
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
    type:{
      type:String
    },
    value: { type: [String, Object], default: '' }, 
    //  errorMessage: { type: String, default: '' }

})
const isSuperAdmin = ref(false);

onMounted(() => {
  const userInfoString = JSON.parse(localStorage.getItem('user_info'));
  if (userInfoString?.roleType === 'SuperAdmin') {
    isSuperAdmin.value = true;
  }
});
console.log(props.options,'optionsssssssssssss')
const emits = defineEmits(['updateSearchTerm','updatesearchTextDate','patternError'])
const uniqueFieldIndex = computed(() => `${props.fieldIndex}-${props.index}`);
const searchText = ref('')

const date = new Date();
// const searchTextDate = ref(date.toISOString().substring(0,16))
date.setDate(date.getDate() - 7); // Subtract 7 days from the current date
date.setHours(0, 0, 0, 0); // Set the time to 00:00 hours
const formattedDate = date.toISOString().slice(0, 10); // Get the date in 'YYYY-MM-DD' format
const formattedTime = '00:00'; // Set the time to '00:00' hours
const defaultSearchTextDate = `${formattedDate}T${formattedTime}`; // Default value: one week ago date and 00:00 hours
// const searchTextDate = ref(defaultSearchTextDate); // Initialize with default value
const searchTextDate = ref('');
const isDropdown = ref(false)
const filteredOptions = ref([])
const filterOptions = (e) => {
  // eslint-disable-next-line no-debugger
debugger;
  if (props.type === 'datetime-local' && props.label === 'Transaction Start Date&Time') {
    if (!e.target.value) {
      searchTextDate.value = defaultSearchTextDate;
    } else {
      searchText.value = e.target.value;
    }
 } else if (props.label === 'Contact Number') {
  searchText.value = e.target.value.replace(/\D/g, '');

  // ✅ selectedCountryCode.value is already the selected country object
  const selectedCode = selectedCountryCode.value;

  if (selectedCode && searchText.value.length > selectedCode.maxLength) {
    searchText.value = searchText.value.slice(0, selectedCode.maxLength);
  }
  isDropdown.value = false;
} else if (props.label === 'Connection Name') {
    isDropdown.value = false;            // ✅ hide dropdown
    filteredOptions.value = [];          // ✅ clear options
  } else {
    searchText.value = e.target.value;
    if (e.target.value.length > 0) {
      isDropdown.value = true;
      filteredOptions.value = props.options.filter(option =>
        option.toLowerCase().includes(searchText.value.toLowerCase())
      );
    } else {
      isDropdown.value = false;
    }
  }
};

const onPhoneKeyDown = (e) => {
  // Allow: backspace, delete, arrows, tab
  if (
    ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)
  ) return;

  // Only allow digits
  if (!/[0-9]/.test(e.key)) {
    e.preventDefault();
  }

  // Enforce max length
  const selectedCode = countryCodes.find(code => code.code === selectedCountryCode.value);
  if (selectedCode && searchText.value.length >= selectedCode.maxLength) {
    e.preventDefault();
  }
};

const isSelectField = computed(() => {
  return props.label === 'Protocol Type' || props.label === 'Message Type' || props.label === 'Split Required' || props.label === '80Bit Required' || props.label === 'Batch OutputFiles Required'|| props.label === 'Organization Name' || props.label === 'Role Type' || props.label === 'Status' || props.label === 'Priority';
});
// Mapping from display labels to API values for Protocol Type
const protocolTypeDisplayToApi = {
  'FTP': 'FTP',
  'SFTP': 'SFTP',
  'HTTP': 'HTTP',
  'AS2-Partner Level': 'AS2',
  'AS2-Organization Level': 'AS2_orgLevel'
};

// Reverse mapping from API values to display labels for Protocol Type
const protocolTypeApiToDisplay = {
  'FTP': 'FTP',
  'SFTP': 'SFTP',
  'HTTP': 'HTTP',
  'AS2': 'AS2-Partner Level',
  'AS2_orgLevel': 'AS2-Organization Level'
};

const labelOptions = computed(() => ({
  'Protocol Type': isSuperAdmin.value
    ? ['FTP', 'SFTP', 'HTTP', 'AS2-Partner Level', 'AS2-Organization Level'] // SuperAdmin sees all
    : ['FTP', 'SFTP', 'HTTP', 'AS2-Partner Level'],                // Others don't see AS2_orgLevel
  'Message Type': ['X12', 'EDIFACT', 'CSV', 'XML', 'JSON', 'FLAT FILE'],
  'Split Required': ['True', 'False'],
  '80Bit Required': ['True', 'False'],
  'Batch OutputFiles Required': ['True', 'False'],
  'Organization Name':['Archents','Aciana','Global organization','STG Logistics','RXO','LTL'],
  'Role Type': ['Admin', 'Developer', 'Support Role', 'BA'],
  'Status': ['To Do', 'In Progress', 'Done'],
  'Priority': ['Highest', 'High', 'Medium', 'Low', 'Lowest'],
}));

const getPattern = (label) => {
if (label === 'Contact Number') {
  return ''; // We'll handle phone number validation separately
}else if (label === 'Email') {
    return '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}'; // pattern for email
  }
  // else if (label === 'GS ID' || label === 'Partner GS ID' || label === 'Transaction Type') {
  //   return '^[a-zA-Z0-9]+$'; // pattern for gs_id (alphanumeric only)
  // }
    else if (label === 'Port' || label === 'Message ID') {
    return '^[0-9]+$'; // pattern for numeric digits only
  }else {
      return ''; // no pattern for other fields
  }
}
  const patternError = ref(false)
  const patternErrorMessage = ref('')
  const phoneNumberpatternErrorMessage = ref('');
  const showDropdown = ref(false);
const countryCodes = [
  { name: 'India', iso: 'IN', code: '+91', maxLength: 10,flag: require('@/assets/newIcons/india.png') },
  { name: 'United States', iso: 'US', code: '+1', maxLength: 10,flag: require('@/assets/newIcons/US.png') },
  { name: 'United Kingdom', iso: 'GB', code: '+44', maxLength: 10,flag: require('@/assets/newIcons/UK.png') },
  { name: 'China', iso: 'CN', code: '+86', maxLength: 11,flag: require('@/assets/newIcons/china.png') },
  { name: 'Germany', iso: 'DE', code: '+49', maxLength: 11,flag: require('@/assets/newIcons/germany.png') },
  { name: 'Canada', iso: 'CA', code: '+1', maxLength: 10,flag: require('@/assets/newIcons/canada.png') },
]; // Example country codes
 const DEFAULT_COUNTRY_CODE = '+1';

const selectedCountryCode = ref(DEFAULT_COUNTRY_CODE);

const selectedCountryObj = computed(() => {
  const codeToUse = selectedCountryCode.value || DEFAULT_COUNTRY_CODE;
  return countryCodes.find(c => c.code === codeToUse) || {};
});

// Phone placeholder based on selected country's maxLength
const phonePlaceholder = computed(() => {
  if (selectedCountryObj.value && selectedCountryObj.value.maxLength) {
    return "X".repeat(selectedCountryObj.value.maxLength);
  }
  return "XXXXXXXXXX"; // default fallback
});

const selectCountry = (country) => {
  const previousCountryCode = selectedCountryCode.value;
  const isDifferentCountry = previousCountryCode !== country.code;
  
  selectedCountryCode.value = country.code;
  showDropdown.value = false;
  
  // Clear contact number when country code changes
  if (isDifferentCountry && props.label === 'Contact Number') {
    searchText.value = '';
    // Emit update to parent with cleared value
    emits('updateSearchTerm', {
      type: "field.type",
      index: props.fieldIndex,
      value: { searchText: '', selectedCountryCode: country.code }
    });
  }
};

  const checkPattern = (event, label) => {
    console.log(patternError,'errrrrrrrrrrrrr')
    if (label === 'Contact Number') {
    validatePhoneNumber();
    }else{
    const input = event.target
    const pattern = input.pattern
    const inputValue = input.value
    const regex = new RegExp(pattern)
    if (inputValue.length >= 1) { // Check if the input value has at least 1 character
      if (!regex.test(inputValue)) {
        patternError.value = true
         if (label === 'Email') {
          patternErrorMessage.value = 'Please enter a valid email address (eg:dexa@gmail.com)'
        }else if (label === 'Port') {
          patternErrorMessage.value = 'Port num must be Numbers'
        }  else {
          patternErrorMessage.value = 'Invalid input'
        }
        // Emit an event to the parent component
      emits('patternError', true)
      } else {
        patternError.value = false
        patternErrorMessage.value = ''
        // Emit an event to the parent component
      emits('patternError', false)
      }
    }
    else { // If the input value is empty, reset the error message
      patternError.value = false
      patternErrorMessage.value = ''
      // Emit an event to the parent component
    emits('patternError', false)
    }
    emits('patternError', patternError.value);
    console.log(patternError.value,'eeeeeeeeeeeeeee')

  }

};
const validatePhoneNumber = () => {
  console.log('Selected Country Code:', selectedCountryCode.value);
  console.log('Contact Number:', searchText);
  if (!selectedCountryCode.value && searchText.value) {
    patternError.value = true;
    phoneNumberpatternErrorMessage.value = 'Please select a country code';
    emits('patternError', true)
  }else if (selectedCountryCode.value && !searchText.value) {
    patternError.value = true;
    phoneNumberpatternErrorMessage.value = 'Please enter phone number';
    emits('patternError', true)
  }else if (selectedCountryCode.value && searchText.value) {
    const phoneNumber = parsePhoneNumberFromString(selectedCountryCode.value + searchText.value);
    if (phoneNumber && phoneNumber.isValid()) {
      phoneNumberpatternErrorMessage.value = '';
      emits('patternError', false)
    } else {
      patternError.value = true;
      phoneNumberpatternErrorMessage.value = 'Please enter a valid phone number';
      emits('patternError', true)
    }
  } else if (!selectedCountryCode.value && !searchText.value) {
    // If no phone number is entered, clear the error message
    patternError.value = false;
    phoneNumberpatternErrorMessage.value = '';
    emits('patternError', false)
  }
};
watch([searchText, selectedCountryCode], () => {
     // eslint-disable-next-line no-debugger
debugger;
  // ✅ Sync startDateTime when Transaction Start Date&Time is selected
  if (props.label === 'Transaction Start Date&Time') {
    startDateTime.value = searchText.value;
  }
  // ✅ Sync endDateTime when Transaction End Date&Time is selected  
  if (props.label === 'Transaction End Date&Time') {
    endDateTime.value = searchText.value;
  }
  
  if (props.label === 'Contact Number') {
  validatePhoneNumber();
  emits('updateSearchTerm',{ 
      type:"advance",
      index: props.fieldIndex,
      value: {
      searchText: searchText.value,
      selectedCountryCode: selectedCountryCode.value
    }
    })
  } else if (props.label === 'Protocol Type') {
    // Convert display label to API value for Protocol Type
    const apiValue = protocolTypeDisplayToApi[searchText.value] || searchText.value;
    emits('updateSearchTerm', {type:'advance', index: props.fieldIndex, value: apiValue });
  } else {
    emits('updateSearchTerm', {type:'advance', index: props.fieldIndex, value: searchText.value });
  }
});
const  selectOption = (option,label)=> {
    searchText.value = option;
    filteredOptions.value = [];
  // Check if the selected option satisfies the pattern
  const pattern = getPattern(label)
  const regex = new RegExp(pattern)
  if (regex.test(option)) {
    patternError.value = false
    patternErrorMessage.value = ''
    emits('patternError', false)

  }
}
// watch(searchText, () => {
//       emits('updateSearchTerm', {type:'advance', index: props.fieldIndex, value: searchText.value });
//     });
watch(searchTextDate, (newVal) => {
    // If the date value is cleared, set it to an empty string
    // if (!newVal || newVal === defaultSearchTextDate) {
    if (!newVal || newVal === '') {
    searchTextDate.value = ''; // Set to an empty string
    }else if(newVal !==''){
      searchTextDate.value = newVal
    }
    console.log('newVal:', newVal); // Logging the value of newVal in the console
});
watchEffect(() => {
      emits('updatesearchTextDate');
    });
watch(
  () => props.reset,
  (reset) => {
     // eslint-disable-next-line no-debugger
debugger;
    console.log('AdvancedSearch: reset prop changed:', reset);

    if (reset) {
      searchText.value = '';
      searchTextDate.value = '';
     selectedCountryCode.value = null;
      patternErrorMessage.value = '';
      phoneNumberpatternErrorMessage.value = '';
      filteredOptions.value = [];
      isDropdown.value = false;

      console.log('AdvancedSearch: all fields cleared');
    }
  }
)
const startDateTime = ref("");
const endDateTime = ref('');
const today = new Date().toISOString().slice(0, 16);

// ✅ Calculate 2 months ago for minimum date limit
const twoMonthsAgo = (() => {
  const date = new Date();
  date.setMonth(date.getMonth() - 2);
  date.setHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 16);
})();

// 📅 Show native date/time picker
const openDateSelector = (e) => {
  if (
    props.type === "datetime-local" &&
    (props.label === "Transaction Start Date&Time" ||
      props.label === "Transaction End Date&Time")
  ) {
    e.target.showPicker?.();
  }
};

// ✅ Return minimum date for date inputs (limited to 2 months)
const getMinDateTime = (label) => {
  if (label === "Transaction Start Date&Time" || label === "Transaction End Date&Time") {
    return twoMonthsAgo; // Limit both date fields to 2 months ago
  }
  return null;
};

// ✅ Return today's date as the max limit
const getMaxDateTime = () => today;

// 🔄 Watch for changes in the start date input
watch(endDateTime, (val) => {
  if (val && startDateTime.value && new Date(val) < new Date(startDateTime.value)) {
    alert("End date cannot be earlier than start date!");
    endDateTime.value = ""; // clear invalid end date
  }
});

if (props.label === 'Message ID' && docStore.filterRecordNum) {              
  searchText.value = String(docStore.filterRecordNum);

  emits('updateSearchTerm', {                                                
    type: 'field.type',                                                           
    index: props.fieldIndex,                                                 
    value: searchText.value                                                  
  });

  // ✅ Trigger search right after prefill
  nextTick(() => {
    emits('triggerSearch');
  });
}

/* ② keep in sync if store value changes while component is alive */
watch(searchText, (val) => {
  emits('updateSearchTerm', { 
    type: "field.type", 
    index: props.fieldIndex,
    value: { searchText: searchText.value, selectedCountryCode: selectedCountryCode.value } 
  });

  // ✅ If this is "Message ID" field and user cleared it manually, reset store filter
  if (props.label === 'Message ID' && val === '' && docStore.filterRecordNum) {
    docStore.clearFilterRecordNum(); // trigger normal data load next time
  }
});
// sync parent value on mount & prop change
watch(
  () => props.value,
  (val) => {
    console.log('AdvancedSearch: prop value changed', val);
    if (val && typeof val === 'object') {
      // For Protocol Type, convert API value back to display label
      if (props.label === 'Protocol Type' && val.searchText) {
        searchText.value = protocolTypeApiToDisplay[val.searchText] || val.searchText;
      } else {
        searchText.value = val.searchText || '';
      }
      // selectedCountryCode.value = val.selectedCountryCode || '';
      selectedCountryCode.value = val?.selectedCountryCode || selectedCountryCode.value;

    } else {
      // For Protocol Type, convert API value back to display label
      if (props.label === 'Protocol Type' && val) {
        searchText.value = protocolTypeApiToDisplay[val] || val;
      } else {
        searchText.value = val || '';
      }
    }
  },
  { immediate: true }
);

// emits('searchText_txnSDT',searchTextDate.value)
</script>
<style scoped>
      /* Style for the input field */
  .input-container {
  position: relative;
  margin-bottom: 14px;
  padding-top: 4px;
  padding-bottom: 0;
}

.input-container > div:first-child {
  /* thin divider that looks like the screenshot */
  border-bottom: 1px solid #e9ecef;
}

.error-container {
  padding-top: 4px;
}

.select-wrapper {
  position: relative;
}

.select-wrapper select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  padding-right: 30px;
}

.select-arrow-icon {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 15px;
  pointer-events: none;
}

/* .input-container:focus-within  {
 border-bottom: 1px solid #3A506B !important;
} */
/* inputs & selects look like thin rows (no full box) */
.input-container input,
.input-container select {
  width: 100%;
  border: none;
  background: transparent;
  outline: none;
  font-size: 12px !important;
  /* top padding reserves space so label can sit inside first, and input text stays lower */
  padding: 10px 10px 8px 10px;
  height: auto;             /* allow multi-line or different input types */
  box-sizing: border-box;
  color: #3A506B;
  font-weight: 500;
}

/* label initially sits inside the row (vertically centered) */
.input-container label {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: #828688;
  font-weight: normal;
  background: white;        /* masks the underline when floated */
  /* padding: 0 6px; */
  transition: all .18s ease;
  pointer-events: none;
}

/* Float the label above the border when focus OR the field has a value */
.input-container input:focus ~ label,
.input-container input:not(:placeholder-shown) ~ label,
.input-container select:focus ~ label,
.input-container select:not([value=""]) ~ label {
  top: -8px;                /* sits above the bottom divider */
  transform: none;
  font-size: 12px;
  color: #828688;
}

/* slight stronger divider on focus */
.input-container input:focus,
.input-container select:focus {
  border-bottom-color: #cfcfcf;
}


    .phone-number-container {
      display: flex;
      align-items: center;
       gap:20px;
    }

    .country-code-dropdown {
      width: 50% !important;
      margin-right: 2px;
      padding-left: 5px !important;
    }

    .phone-number-input {
      width: 75% !important;
    }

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

.left-section {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;          /* ensures name uses available space */
}

.flag-icon {
  width: 20px;
  height: 16px;
}

.country-name {
  font-size: 12px;
  color: #222;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;   /* long names get "..." */
}

.country-code {
  font-size: 12px;
  text-align: right;
  color: #555;
}


.dropdown-item:hover {
  background: #f1f1f1;
}

.selected-flag {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  padding: 6px 4px;
  /* border-bottom: 1px solid #ccc; */
  
}

.flag-icon {
  width: 22px;
  height: 16px;
}
.down-arrow-icon{
  width: 15px;
  margin-left: auto;
}
.phone-input-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
  position: relative;
  /* padding-bottom: 6px; */
}

.country-prefix {
  font-size: 12px;
  color: #3A506B;
  flex-shrink: 0;
}

.phone-input-container {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.phone-input {
  border: none;
  outline: none;
  width: 100%;
  background: transparent;
  position: relative;
  padding-left: 0 !important; /* Ensure no left padding so text aligns with placeholder */
}
.float-top-label{
  top: 0px !important;
}
/* For this phone field only */
.input-container.phone-field label {
  top: -7px !important;        /* keep label floated */
  font-size: 12px !important;
}

/* Push typed text down so it stays near the underline */
.input-container.phone-field input {
  padding-top: 18px !important; /* adjust this until text and XXXXXX match */
  padding-bottom: 0px;
  line-height: 1.3;
}
.input-container.phone-field label {
  transform: none !important;
}
.phone-field {
  position: relative;
}

/* looks like a placeholder, but is just text */
.fake-phone-placeholder {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  opacity: 0.5;
  font-size: 12px;
  /* Position it at the start of the input (where cursor would be) */
  left: 0;
  color: #828688;
  white-space: nowrap;
}

.country-select-wrapper {
  /* existing styles */
  /* padding-bottom: 6px; */
  cursor: pointer;
  width: 40%;
  position: relative;
}
.dropdown-list {
  border: 1px solid #e2e2e2;
  border-radius: 8px;
  margin-top: 6px;
  padding: 8px 0;
  background: #fff;
  max-height: 180px;
  overflow-y: auto;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);

  /* ➕ add these */
  position: absolute;
  top: 85;   /* just below selected flag */
  left: 0;
  width: 220px; /* or 100% if you want it same width as wrapper */
  z-index: 999;
}

.dropdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 10px;
  cursor: pointer;
  gap: 10px;
}

.error-message {
  display: block;
  color: #dc3545;
  font-size: 12px;
  /* margin-left: 10px; */
  line-height: 1.4;
}
</style>