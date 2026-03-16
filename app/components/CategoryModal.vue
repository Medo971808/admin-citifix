<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
    initialData?: any; // Fixes the Vue extraneous prop warning
    currentdepartmentname?: any;
}>()

const emit = defineEmits(['close', 'save'])

const departmentsStore = useState<any>("departmentsItems", () => [])
// 1. Single form state for both Creating and Editing
const form = ref({
    id: null as string | number | null,
    name: '',
    description: '',
    departmentId: '',
})

const currentDepartmentName = computed(() => props.currentdepartmentname);

const currentDepartmentId = computed(() => {
    if (!currentDepartmentName.value) return '';

    const foundDept = departmentsStore.value.find((dept: any) =>
        dept.name === currentDepartmentName.value
    );

    return foundDept ? foundDept.id : '';
});

// 2. Filter out the current department so it doesn't duplicate in the list
const filteredDepartments = computed(() => {
    if (!currentDepartmentName.value) return departmentsStore.value;

    return departmentsStore.value.filter((dept: any) =>
        dept.name !== currentDepartmentName.value
    );
});

const isDropdownOpen = ref(false)
const searchQuery = ref('')

// What to display in the closed dropdown box
const selectedDepartmentName = computed(() => {
    if (form.value.departmentId === currentDepartmentId.value) return currentDepartmentName.value;

    const found = departmentsStore.value.find((d: any) => d.id === form.value.departmentId);
    return found ? found.name : 'Choose a department...';
});

// Filter the dropdown list based on the user's search query
const searchableDepartments = computed(() => {
    if (!searchQuery.value) return filteredDepartments.value;

    return filteredDepartments.value.filter((dept: any) =>
        dept.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
});

// Handle user clicking an option
const selectDepartment = (id: string) => {
    form.value.departmentId = id;
    isDropdownOpen.value = false;
    searchQuery.value = ''; // Reset search
};

// 2. Watch for modal open to populate or clear the form
watch(() => props.isOpen, (newVal) => {
    if (newVal) {
        if (props.initialData) {
            form.value = {
                id: props.initialData.id,
                name: props.initialData.name,
                description: props.initialData.description,
                // Fall back to our computed ID!
                departmentId: props.initialData.departmentId || currentDepartmentId.value || '',
            };
        } else {
            form.value = { id: null, name: '', description: '', departmentId: '' };
        }
    }
})

const closeModal = () => {
    emit('close')
}

const handleSave = () => {
    // 3. Single save handler
    emit('save', { ...form.value })
    closeModal()
}
</script>

<template>
    <Teleport to="body">
        <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">

            <div v-if="isOpen" @click.self="closeModal"
                class="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">

                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-md h-full overflow-hidden transform transition-all border border-slate-100">

                    <div class="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 class="text-xl font-bold text-slate-800 tracking-tight">
                            {{ form.id ? 'Edit Category' : 'Add New Category' }}
                        </h3>
                        <button @click="closeModal"
                            class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                            <span class="text-xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-6 space-y-5">
                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                Category Name
                            </label>
                            <input v-model="form.name" type="text" placeholder="e.g. Central Park East"
                                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" />
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                Description (Optional)
                            </label>
                            <textarea v-model="form.description" rows="3"
                                placeholder="Briefly describe the area boundaries..."
                                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none placeholder:text-slate-400 text-slate-800"></textarea>
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                Select Department
                            </label>

                            <div class="relative w-full z-50">

                                <div @click="isDropdownOpen = !isDropdownOpen"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition-all flex items-center justify-between cursor-pointer"
                                    :class="{ 'ring-4 ring-primary-500/10 border-primary-500 bg-white': isDropdownOpen }">
                                    <span :class="form.departmentId ? 'text-slate-800 font-medium' : 'text-slate-400'">
                                        {{ selectedDepartmentName || 'Choose a department' }}
                                    </span>
                                    <span class="text-[10px] text-slate-400 transition-transform duration-200"
                                        :class="{ 'rotate-180': isDropdownOpen }">
                                        ▼
                                    </span>
                                </div>

                                <div v-if="isDropdownOpen" @click="isDropdownOpen = false" class="fixed inset-0 z-40">
                                </div>

                                <div v-if="isDropdownOpen"
                                    class="absolute left-0 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-xl z-50 overflow-hidden">
                                    <div class="p-2 bg-slate-50/50 border-b border-slate-100">
                                        <input v-model="searchQuery" type="text" placeholder="Search departments..."
                                            class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 text-sm bg-white text-slate-800"
                                            @click.stop />
                                    </div>

                                    <ul class="max-h-48 overflow-y-auto py-1">

                                        <li v-if="currentDepartmentId && !searchQuery"
                                            class="px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed bg-slate-50/50">
                                            {{ currentDepartmentName }}
                                        </li>

                                        <li v-for="dept in searchableDepartments" :key="dept.id"
                                            @click="selectDepartment(dept.id)"
                                            class="px-4 py-2.5 text-sm cursor-pointer transition-colors"
                                            :class="form.departmentId === dept.id ? 'bg-primary-50 text-primary-700 font-bold' : 'text-slate-700 hover:bg-slate-50 hover:text-primary-600'">
                                            {{ dept.name }}
                                        </li>

                                        <li v-if="searchableDepartments.length === 0"
                                            class="px-4 py-4 text-sm text-slate-400 text-center">
                                            No departments match "{{ searchQuery }}"
                                        </li>
                                    </ul>
                                </div>
                            </div>

                        </div>

                        <div v-if="!form.id"
                            class="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex gap-3 mt-5">
                            <span class="text-blue-500 text-lg">💡</span>
                            <p class="text-xs text-blue-800 leading-relaxed pt-0.5">
                                New categories are set to <strong>Active</strong> by default and will be visible to all
                                managers immediately.
                            </p>
                        </div>
                    </div>

                    <div class=" absolute bottom-0 w-full px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-end justify-end gap-3">
                        <button @click="closeModal"
                            class="px-5 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-xl transition-colors">
                            Discard
                        </button>
                        <button @click="handleSave"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-md shadow-primary-500/20 transition-all flex items-center gap-2">
                            <span>{{ form.id ? 'Save Changes' : 'Create Category' }}</span>
                        </button>
                    </div>
                </div>

            </div>
        </Transition>
    </Teleport>
</template>