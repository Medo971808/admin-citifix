<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
    initialData?: any; // Fixes the Vue extraneous prop warning
    currentDepartmentId?: any;
    currentDepartmentName?: any;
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

const currentDepartmentId = computed(() => props.currentDepartmentId);
const currentDepartmentName = computed(() => props.currentDepartmentName);

// 2. Watch for modal open to populate or clear the form
watch(() => props.isOpen, (newVal) => {
    if (newVal) {
        if (props.initialData) {
            // Edit Mode: Populate data
            form.value = {
                id: props.initialData.id,
                name: props.initialData.name,
                description: props.initialData.description,
                departmentId: props.initialData.departmentId || '',
            };
        } else {
            // Create Mode: Reset form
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
                class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">

                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all border border-slate-100">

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

                            <select v-model="form.departmentId"
                                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all text-slate-800 font-medium appearance-none cursor-pointer">

                                <option :disabled="!form.id" :value="form.id ? currentDepartmentId : ''">
                                    {{ form.id ? currentDepartmentName : 'Choose a department...' }}
                                </option>

                                <option v-for="dept in departmentsStore.departments" :key="dept.id" :value="dept.id">
                                    {{ dept.name }}
                                </option>
                            </select>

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

                    <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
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