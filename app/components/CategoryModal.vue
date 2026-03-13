<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean
}>();

const emit = defineEmits(['close', 'save']);

const departmentsStore = useState<any>("departmentsItems", () => []);

const createForm = ref({
    name: '',
    description: '',
    departmentId: '',
});

const editForm = ref({
    id: useRoute().params.id,
    name: '',
    description: '',
    departmentId: '',
});

const closeModal = () => {
    emit('close');
};

const handleSaveCreation = () => {
    emit('save', { ...createForm.value });
    closeModal();
};

const handleSaveEdition = () => {
    emit('save', { ...editForm.value });
    closeModal();
};
</script>

<template>
    <Teleport to="body">
        <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0"
            enter-to-class="opacity-100" leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="isOpen" @click.self="closeModal"
                class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
                    <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 class="text-xl font-bold text-slate-800">Add New Category</h3>
                        <button @click="closeModal" class="text-gray-400 hover:text-gray-600 transition-colors">
                            <span class="text-2xl">&times;</span>
                        </button>
                    </div>

                    <div class="space-y-4">
                        <div class="p-8 space-y-5" v-if="editForm.id">
                            <div>
                                <label
                                    class="block text-[10px] font-bold text-primary-700 uppercase mb-1.5 tracking-widest">Category
                                    Name</label>
                                <input v-model="editForm.name" type="text" placeholder="e.g. Central Park East"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300" />
                            </div>

                            <div>
                                <label
                                    class="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">Description
                                    (Optional)</label>
                                <textarea v-model="editForm.description" rows="3"
                                    placeholder="Briefly describe the area boundaries..."
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none"></textarea>
                            </div>
                            <div class="w-full">
                                <label
                                    class="block text-[10px] font-bold text-primary-700 uppercase mb-2 tracking-widest">
                                    Select Department
                                </label>

                                <select v-model="editForm.departmentId" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm
                                focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition">

                                    <option value="" disabled>Select Department</option>

                                    <option v-for="dept in departmentsStore" :key="dept.id" :value="dept.id">
                                        {{ dept.name }}
                                    </option>

                                </select>
                            </div>
                        </div>

                        <div class="p-8 space-y-5" v-else>
                            <div>
                                <label
                                    class="block text-[10px] font-bold text-primary-700 uppercase mb-1.5 tracking-widest">Category
                                    Name</label>
                                <input v-model="editForm.name" type="text" placeholder="e.g. Central Park East"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300" />
                            </div>

                            <div>
                                <label
                                    class="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">Description
                                    (Optional)</label>
                                <textarea v-model="editForm.description" rows="3"
                                    placeholder="Briefly describe the area boundaries..."
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none"></textarea>
                            </div>
                            <div class="w-full">
                                <label
                                    class="block text-[10px] font-bold text-primary-700 uppercase mb-2 tracking-widest">
                                    Select Department
                                </label>

                                <select v-model="editForm.departmentId" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm
                                focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition">

                                    <option value="" disabled>Select Department</option>

                                    <option v-for="dept in departmentsStore" :key="dept.id" :value="dept.id">
                                        {{ dept.name }}
                                    </option>

                                </select>
                            </div>
                        </div>


                        <div class="p-6">
                            <div class="bg-primary-50 p-4 rounded-xl border border-primary-100">
                                <p class="text-xs text-primary-700 leading-relaxed">
                                    <strong>Note:</strong> New categories are set to <span
                                        class="font-bold">Active</span>
                                    by default and will be visible to all managers immediately.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="px-6 py-4 bg-gray-50 flex justify-end gap-3" v-if="editForm.id">
                        <button @click="closeModal"
                            class="px-5 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors">
                            Discard
                        </button>
                        <button @click="handleSaveEdition"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-lg font-bold shadow-md shadow-primary-500/20 transition-all">
                            Create Category
                        </button>
                    </div>

                    <div class="px-6 py-4 bg-gray-50 flex justify-end gap-3" v-else>
                        <button @click="closeModal"
                            class="px-5 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors">
                            Discard
                        </button>
                        <button @click="handleSaveCreation"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-lg font-bold shadow-md shadow-primary-500/20 transition-all">
                            Create Category
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>