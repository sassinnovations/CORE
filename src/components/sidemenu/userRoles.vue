

<template>
  <div>
    <!-- First modal: Confirmation modal -->
    <div 
      class="modal fade" 
      :class="{ 'show': showConfirmModal }" 
      tabindex="-1" 
      role="dialog" 
      v-if="showConfirmModal" 
      style="display: block;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content" style="    height: 385px;
    width: 325px">
    <div class="modal-body m-3" style="">
      <img src="@/assets/newIcons/givemoreaccess-img.png"  alt="" class="givemoreaccess-img" style="width: 113px; margin: 0px 75px;"/>
    </div>
     <!-- <img src="@/assets/newIcons/givemoreaccess-img.png"  alt="" class="modal-body m-3"/> -->
          <div class="m-3">
          <div class="modal-text text-center" style="color: #263238;font-size: 14px;font-weight: 500;">Give More Access to This User?</div>
          <p class="text-center" style="font-size: 12px; color: #64748B;">This will let the user manage partners, documents, and mappings.</p>
          </div>
          <div class="modal-footer" style="background-color: #F8FAFC;">
            <button class="btn cancel-btn" @click="handleCancel">Cancel</button>
            <button class="btn grant-btn" @click="openRoleAccessModal">Grant Access</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Second modal: Role access modal -->
    <div 
      class="modal fade" 
      :class="{ 'show': showRoleAccessModal }" 
      tabindex="-1" 
      role="dialog" 
      v-if="showRoleAccessModal" 
      style="display: block;">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-white d-flex justify-content-between align-items-center p-2">
  <div>
    <h5 class="modal-title mb-1">MANAGE USER ACCESS</h5>
    <span class="para">Assign Screen-Level Permissions To Control How This User Interacts With The System.</span>
  </div>
  <a type="button" class="btn-close-icon" @click="closeRoleAccessModal">
    <img src="@/assets/newIcons/close-icon.png" alt="close" />
  </a>
</div>

         <div class="modal-body p-0">
  <div class="scrollable-tbody-wrapper">
    <table class="role-access-table">
      <thead>
        <tr>
          <th class="module-col">Module</th>
          <th v-for="perm in permissions" :key="perm" class="perm-col">
            {{ permLabels[perm] }}
          </th>
        </tr>
      </thead>

      <tbody>
        <template v-for="screen in selectedRole?.screens" :key="screen.value">
          <!-- Parent module with subScreens -->
          <template v-if="screen.subScreens">
            <tr class="parent-row">
              <td class="moduleName" :colspan="permissions.length + 1">
                {{ screen.name }}
                <img 
                  :src="expandedModules.includes(screen.value) ? arrowDown : arrowUp" 
                  class="ms-2"
                  style="cursor: pointer; width: 14px; height: 14px;"
                  @click="toggleModule(screen.value)"
                />
              </td>
            </tr>
            <tr v-for="sub in screen.subScreens" 
                :key="sub.value" 
                v-show="expandedModules.includes(screen.value)">
              <td class="sub-module">{{ sub.name }}</td>
              <td v-for="perm in permissions" :key="perm" class="perm-cell">
                <label v-if="sub.screenAccesibility?.some(sa => permMapping[sa] === perm)"
                       class="custom-checkbox">
                  <input type="checkbox"
                        :value="perm"
                        :checked="sub.access.some(a => permMapping[a] === perm)"

                        @change="handleCheckboxChange($event, screen.value, sub.value, perm)" />
                  <span class="checkmark">
                    <img src="@/assets/newIcons/tick.png" alt="tick" />
                  </span>
                </label>
              </td>
            </tr>
          </template>

          <!-- Module without subScreens -->
          <template v-else>
            <tr>
              <td class="moduleName">{{ screen.name }}</td>
              <td v-for="perm in permissions" :key="perm" class="perm-cell">
                <label v-if="screen.screenAccesibility?.some(sa => permMapping[sa] === perm)"
                       class="custom-checkbox">
                  <input type="checkbox"
                        :value="perm"
                         :checked="screen.access.some(a => permMapping[a] === perm)"

                        @change="handleCheckboxChange($event, screen.value, null, perm)" />
                  <span class="checkmark">
                    <img src="@/assets/newIcons/tick.png" alt="tick" />
                  </span>
                </label>
              </td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </div>

  <div class="d-flex justify-content-end m-2">
    <button class="btn update-btn" @click="handleUpdate">Update</button>

  </div>
</div>

        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { defineProps,computed,watch,ref,defineEmits,onMounted} from 'vue';
import arrowDown from '@/assets/newIcons/down-arrow.png';
import arrowUp from "@/assets/newIcons/top-arrow.png";
const showConfirmModal = ref(true)  // First modal shows by default
const showRoleAccessModal = ref(false) // Second modal hidden initially
const expandedModules = ref([]); // store open module keys

const toggleModule = (moduleValue) => {
  if (expandedModules.value.includes(moduleValue)) {
    expandedModules.value = expandedModules.value.filter(m => m !== moduleValue);
  } else {
    expandedModules.value.push(moduleValue);
  }
};
const openRoleAccessModal = () => {
  // eslint-disable-next-line no-debugger
debugger;
  showConfirmModal.value = false
  showRoleAccessModal.value = true
}

const closeRoleAccessModal = () => {
  const screensData = transformData();
  emit("updateScreens", screensData);
   emit("closeModal");

  showRoleAccessModal.value = false
}
const props = defineProps( {
    showModal: { type: Boolean, required: false },
    roleType: { type: String, required: false },
    screens: Array
  });
  console.log(props.screens,'screens from editeditem')
  const accessValues = ref({});
watch(() => props.roleType, (newRole) => {
  const role = roles[newRole];
  selectedRoleScreens.value = role ? JSON.parse(JSON.stringify(role.screens)) : [];

  expandedModules.value = [];
  accessValues.value = {};

  initializeAccessValues(); 
});



const permMapping = {
  Read: 'view',
  Write: 'edit',
  Delete: 'delete',
  Import: 'upload',
  Export: 'download',
  ReProcess: 'reProcess',
  CreateNew: 'addNew',
  NA: 'noAccess'
};
  const permissions = [
  "view",
  "edit",
  "delete",
  "upload",
  "download",
  "reProcess",
  "addNew",
  "noAccess",
];
  const permLabels = {
  view: "View",
  edit: "Edit",
  delete: "Delete",
  upload: "Upload",
  download: "Download",
  reProcess: "Re Process",
  addNew: "Add New",
  noAccess: "No Access",
};
const roles = {
    SuperAdmin: {
    screens: [
      { name: 'Dashboard', value: 'dashboard', screenAccesibility: ['Read','NA'],
       access: ['Read']
        },
      {
        name: 'Partner&Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
       access: ['Read','Write','Delete','Import','Export','CreateNew']
        },
          { name: 'Connections', value: 'source', screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
          access: ['Read','Write','Delete','Import','Export','CreateNew']
         },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew']
           },
          { name: 'Tranformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
        },
          { name: 'EndPoints', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
          },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','Export','ReProcess'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Export','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read','Write','Delete','CreateNew']
     },
      { name: 'Incidents', value: 'incidents', screenAccesibility: ['Read','Write','NA'],
      access: ['Read', 'Write']
     },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'],
      //  access: ['Read']
      //  },

    ],
  },
  Admin: {
    screens: [
      { name: 'Dashboard', value: 'dashboard', screenAccesibility: ['Read','NA'],
       access: ['Read']
        },
      {
        name: 'Partner&Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
       access: ['Read','Write','Delete','Import','Export','CreateNew']
        },
          { name: 'Connections', value: 'source', screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
          access: ['Read','Write','Delete','Import','Export','CreateNew']
         },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew']
           },
          { name: 'Tranformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
        },
          { name: 'EndPoints', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'],
           access: ['Read','Write','Delete','Import','Export','CreateNew'] 
          },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','Export','ReProcess'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Export','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'],
           access: ['Read', 'Write']
           }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['Read','Write','Delete','CreateNew','NA'],
      access: ['Read','Write','Delete','CreateNew']
     },
      { name: 'Incidents', value: 'incidents', screenAccesibility: ['Read','Write','NA'],
      access: ['Read', 'Write']
     },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'],
      //  access: ['Read']
      //  },

    ],
  },
  Developer: {
    screens: [
      { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['Read'] },
     
      {
        name: 'Partners & Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Connections', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'Transformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
          { name: 'EndPoints', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read', 'Write'] },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','ReProcess','Export'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Download','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['NA'],
      access: ['NA']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      // { name: 'UserGuide', value: 'userguide', screenAccesibility: ['Read'],access: ['Read'] },
    ],
  },
  BA: {
    screens: [
    { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['NA'] },
     
      {
        name: 'Partners & Processes Hub',
        value: 'processes',
        subScreens: [
           { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Connections', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'Transformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
          { name: 'End Points', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['NA'] },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','Export','ReProcess','NA'], access: ['Read', 'Write','Import','ReProcess','Export'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Download','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read','Write'] },
          { name: 'Customer Reports', value: 'customerReport',screenAccesibility: ['Read','Write','NA'], access: ['Read','Write'] }
        ],
      },
      { name: 'Users', value: 'users', screenAccesibility: ['NA'],
      access: ['NA']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'], access: ['Read'] },
    ],
  },
  SupportRole: {
    screens: [
    { name: 'Dashboard', value: 'dashboard',screenAccesibility: ['Read','NA'], access: ['Read'] },
      
      {
        name: 'Partners & Processes Hub',
        value: 'processes',
        subScreens: [
          { name: 'Trading Partners', value: 'partners',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Connections', value: 'source',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Data Handling', value: 'manipulate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'Transformations', value: 'translate',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
          { name: 'End Points', value: 'destination',screenAccesibility: ['Read','Write','Delete','Import','Export','CreateNew','NA'], access: ['Read'] },
        ],
      },
      { name: 'Documents', value: 'showDocuments',screenAccesibility: ['Read','Write','Import','ReProcess','Export','NA'], access: ['Read', 'Write','Import','ReProcess','Export'] },
      { name: 'Mappings', value: 'mappings', screenAccesibility: ['Read','Write','Import','Download','NA'],
        access: ['Read','Write','Import','Export']
      },
      {
        name: 'Reports',
        value: 'reports',
        subScreens: [
          { name: 'Transaction Reports', value: 'transactionReport',screenAccesibility: ['Read','Write','NA'], access: ['Read'] },
          { name: 'Customer Reports', value: 'customerReport', screenAccesibility: ['Read','Write','NA'], access: ['Read'] }
        ],
      },
     { name: 'Users', value: 'users', screenAccesibility: ['NA'],
      access: ['NA']
     },
      { name: 'Incidents', value: 'incidents',screenAccesibility: ['Read','Write','NA'], access: ['Read', 'Write'] },
      // { name: 'UserGuide', value: 'userguide',screenAccesibility: ['Read'], access: ['Read'] },
    ],
  },
};
const selectedRole = computed(() => {
  const role = roles[props.roleType];
  if (!role) return null;

  return {
    roleType: props.roleType,
    // 💥 Use the real screens for this role
    screens: JSON.parse(JSON.stringify(role.screens))
  };
});


// const flatScreensToNested = (flatScreensWrapper, roleScreens) => {
//   const flatScreens = flatScreensWrapper?.screens || {}; 

//   if (!roleScreens) return [];

//   return roleScreens.map(screen => {
//     if (screen.subScreens) {
//       const subScreens = screen.subScreens.map(sub => {
//         const key = `${screen.value}.${sub.value}`;
//         let access = flatScreens[key] || sub.access;

//         // Convert string to array if needed
//         if (typeof access === "string") access = access.split(",").map(a => a.trim());

//         return { ...sub, access };
//       });
//       return { ...screen, subScreens };
//     } else {
//       let access = flatScreens[screen.value] || screen.access;
//       if (typeof access === "string") access = access.split(",").map(a => a.trim());
//       return { ...screen, access };
//     }
//   });
// };
const normalizeAccess = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') return value.split(',').map(v => v.trim());
  if (typeof value === 'object') {
    // Sometimes nested like { sub1: 'Read, Write' }
    return [];
  }
  return [];
};

const selectedRoleScreens = computed(() => {
  const role = roles[props.roleType];
  if (!role) return [];

  // Ensure props.screens is an object
  const propScreens = props.screens || {};

  // Deep clone role screens to avoid mutating base roles
  const roleScreens = JSON.parse(JSON.stringify(role.screens));

  roleScreens.forEach(screen => {
    const propScreen = propScreens[screen.value];

    if (screen.subScreens && typeof propScreen === 'object') {
      // Handle subScreens
      screen.subScreens.forEach(sub => {
        const subAccess = propScreen?.[sub.value];
        sub.access = normalizeAccess(subAccess || sub.access);
      });
    } else {
      // Handle top-level screens
      screen.access = normalizeAccess(propScreen || screen.access);
    }
  });

  return roleScreens;
});


// const selectedRoleScreens = computed(() => {
//   const role = roles[props.roleType];
//   console.log("selectedRoleScreens computed role:", role);
//   if (!role) return [];
//   const nested = flatScreensToNested(props.screens, role.screens);
//   console.log("selectedRoleScreens value:", nested);
//   return nested;
// });

// Initialize accessValues with default values from the roles array
const initializeAccessValues = () => {
  // eslint-disable-next-line no-debugger
debugger;
  if (!selectedRole.value?.screens) return;

  const accessObj = {};
  selectedRole.value.screens.forEach(screen => {
    if (screen.subScreens) {
      screen.subScreens.forEach(sub => {
        const key = `${screen.value}.${sub.value}`;
        const accessArray = Array.isArray(sub.access) ? sub.access : [sub.access].filter(Boolean);
        accessObj[key] = accessArray.map(a => permMapping[a]);
      });
    } else {
      const accessArray = Array.isArray(screen.access) ? screen.access : [screen.access].filter(Boolean);
      accessObj[screen.value] = accessArray.map(a => permMapping[a]);
    }
  });

  accessValues.value = accessObj;
  console.log("accessValues initialized:", accessValues.value);
};


watch(selectedRole, () => {
  console.log("selectedRole changed, initializing accessValues...");
  initializeAccessValues();
}, { immediate: true });

const handleCheckboxChange = (event, screenValue, subScreenValue, perm) => {
  // eslint-disable-next-line no-debugger
debugger;
  const isChecked = event.target.checked;
  const key = subScreenValue ? `${screenValue}.${subScreenValue}` : screenValue;

  if (!Array.isArray(accessValues.value[key])) {
    accessValues.value[key] = [...(subScreenValue 
      ? selectedRole.value.screens.find(s => s.value === screenValue)
          .subScreens.find(ss => ss.value === subScreenValue).access.map(a => permMapping[a])
      : selectedRole.value.screens.find(s => s.value === screenValue).access.map(a => permMapping[a])
    )];
  }

  if (perm === "noAccess") {
    accessValues.value[key] = isChecked ? ["noAccess"] : [];
  } else {
    // remove "noAccess" if another perm is checked
    accessValues.value[key] = accessValues.value[key].filter(p => p !== "noAccess");

    if (isChecked) {
      if (!accessValues.value[key].includes(perm)) {
        accessValues.value[key].push(perm);
      }
    } else {
      accessValues.value[key] = accessValues.value[key].filter(p => p !== perm);
    }
  }
};

const reversePermMapping = Object.fromEntries(
  Object.entries(permMapping).map(([k, v]) => [v, k])
);

const transformData = () => {
   // eslint-disable-next-line no-debugger
debugger;
  if (!selectedRole.value) return {};

  const result = {};

  selectedRole.value.screens.forEach(screen => {
    if (screen.subScreens) {
      // Create nested object for subScreens
      const subObj = {};
      screen.subScreens.forEach(subScreen => {
        const key = `${screen.value}.${subScreen.value}`;
        const updatedPerms = accessValues.value[key]
          ? accessValues.value[key].map(p => reversePermMapping[p])
          : subScreen.access;

        subObj[subScreen.value] = updatedPerms.join(", "); // convert array to string
      });
      result[screen.value] = subObj;
    } else {
      const key = screen.value;
      const updatedPerms = accessValues.value[key]
        ? accessValues.value[key].map(p => reversePermMapping[p])
        : screen.access;

      result[key] = updatedPerms.join(", "); // screens without subScreens
    }
  });

  return result ;
};

const handleUpdate = () => {
  // eslint-disable-next-line no-debugger
  debugger;

  // --- Validation before update ---
  const screensToCheck = selectedRole.value?.screens || [];

  for (const screen of screensToCheck) {
    if (screen.subScreens) {
      for (const sub of screen.subScreens) {
        const key = `${screen.value}.${sub.value}`;
        const perms = accessValues.value[key] || [];

        // If any non-NA permission is selected, 'view' (Read) must be selected
        const hasNonNA = perms.some(p => p !== "noAccess" && p !== "view");
        const hasView = perms.includes("view");

        if (hasNonNA && !hasView) {
          alert(`Please check "Read" for ${sub.name} under ${screen.name} before granting other permissions.`);
          return; // Stop the update
        }
      }
    } else {
      const key = screen.value;
      const perms = accessValues.value[key] || [];

      const hasNonNA = perms.some(p => p !== "noAccess" && p !== "view");
      const hasView = perms.includes("view");

      if (hasNonNA && !hasView) {
        alert(`Please check "Read" for ${screen.name} before granting other permissions.`);
        return; // Stop the update
      }
    }
  }

  // --- If validation passes, continue update ---
  const screensData = transformData();
  console.log("Emitting Screens Data:", screensData);
  emit("updateScreens", screensData);
  closeRoleAccessModal();
};

const emit = defineEmits(["updateScreens", "close", "exposeTransform"]);

onMounted(() => {
  emit("exposeTransform", transformData);
});
const handleCancel = () => {
  
  // Emit the transformed data even if user cancels
  const screensData = transformData();
  emit("updateScreens", screensData);
   emit("closeModal");

  // Close the modal
  showConfirmModal.value = false;
  showRoleAccessModal.value = false;
};

</script>
<style scoped>
.role-access-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.role-access-table th,
.role-access-table td {
  padding: 8px;
  text-align: left;
  white-space: nowrap;
}
.role-access-table .module-col {
  width: 300px;
  text-align: left;
}
.role-access-table .perm-col {
  width: 80px;
}

.scrollable-tbody-wrapper {
  max-height: 400px; /* Or any desired height */
  overflow-y: auto;
  overflow-x: auto;
}

/* Optional: Sticky table header */
thead th {
  position: sticky;
  top: 0;
  background-color: white;
  z-index: 1;
}

.modal-title{
  font-size: 16px;
  font-weight: 500;
}
.para{
  font-size: 13px;
}
.role-access-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 20px;
}

.role-access-table th,
.role-access-table td {
    text-align: left;
    padding: 12px 8px;
    /* border-bottom: 1px solid #e5e7eb; */
}
.role-access-table tr{
  border-bottom: 1px solid #e5e7eb;
}

.role-access-table th {
    background: #F8FAFC;
  color: #475569;
    font-size: 14px;
    font-weight: 500;
}
.custom-checkbox {
    position: relative;
    display: inline-block;
    width: 24px;
    height: 24px;
}

.custom-checkbox input {
    opacity: 0;
    width: 0;
    height: 0;
}

.checkmark {
    position: absolute;
    top: 0;
    left: 0;
    height: 20px;
    width: 20px;
    background-color: #fff;
    border: 1.5px solid #6b7280;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.custom-checkbox input:checked+.checkmark {
    background-color: #EDF4FF;
    border-color: #3A506B;
}

.checkmark img {
    display: none;
    width: 10px;
    height: 10px;
}

.custom-checkbox input:checked+.checkmark img {
    display: block;
}
.cancel-btn{
  color:#455A64;
  background-color: #F4F4F4;
  font-size: 12px;
}
.grant-btn{
  background-color: #F4F4F4;
  color: #3C678C;
  font-size: 12px;
}
.update-btn{
  background-color: #3A506B;
  color: #FFFFFF;
  font-size: 12px;
}
.moduleName{
  font-size: 14px;
  font-weight: 500;
  color: #3A506B;
  text-transform: uppercase;
}
</style>