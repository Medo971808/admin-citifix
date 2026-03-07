<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean
}>();

const emit = defineEmits(['close', 'save']);

const form = ref({
    name: '',
    id: '',
    icon: '📁',
    status: 'ACTIVE'
});

const closeModal = () => {
    emit('close');
};

const handleSave = () => {
    emit('save', { ...form.value });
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

                    <div class="p-6 space-y-4">
                        <div>
                            <label class="block text-xs font-bold text-gray-400 uppercase mb-1 tracking-wider">Category
                                Name</label>
                            <input v-model="form.name" type="text" placeholder="e.g. Graphic Design"
                                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all" />
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    class="block text-xs font-bold text-gray-400 uppercase mb-1 tracking-wider">Reference
                                    ID</label>
                                <input v-model="form.id" type="text" placeholder="CAT-000"
                                    class="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all" />
                            </div>
                            <div>
                                <label
                                    class="block text-xs font-bold text-gray-400 uppercase mb-1 tracking-wider">Default
                                    Icon</label>
                                <select v-model="form.icon"
                                    class="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all bg-white">
                                    <option>📁</option>
                                    <option>🎨</option>
                                    <option>💻</option>
                                    <option>🚀</option>
                                </select>
                            </div>
                        </div>

                        <div class="bg-primary-50 p-4 rounded-xl border border-primary-100">
                            <p class="text-xs text-primary-700 leading-relaxed">
                                <strong>Note:</strong> New categories are set to <span class="font-bold">Active</span>
                                by default and will be visible to all managers immediately.
                            </p>
                        </div>
                    </div>

                    <div class="px-6 py-4 bg-gray-50 flex justify-end gap-3">
                        <button @click="closeModal"
                            class="px-5 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors">
                            Cancel
                        </button>
                        <button @click="handleSave"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-lg font-bold shadow-md shadow-primary-500/20 transition-all">
                            Create Category
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>