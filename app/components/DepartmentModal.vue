<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
}>();

const emit = defineEmits(['close', 'save']);

const form = ref({
    name: '',
    description: ''
});

const closeModal = () => {
    emit('close');
};

const handleSave = () => {
    emit('save', { ...form.value });
    closeModal();
    form.value = { name: '', description: '' }; // Reset form
};
</script>

<template>
    <Teleport to="body">
        <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">

            <div v-if="isOpen" @click.self="closeModal"
                class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                <div class="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100">

                    <div class="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-white">
                        <div>
                            <h3 class="text-xl font-bold text-slate-800">Add New Department</h3>
                            <p class="text-xs text-gray-400 mt-0.5">Define a new operational branch.</p>
                        </div>
                        <button @click="closeModal"
                            class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
                            <span class="text-2xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-8 space-y-5">
                        <div>
                            <label class="block text-[10px] font-bold text-[#5E9182] uppercase mb-1.5 tracking-widest">
                                Department Name
                            </label>
                            <input v-model="form.name" type="text" placeholder="e.g. Public Health"
                                class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-300" />
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">
                                Description (Optional)
                            </label>
                            <textarea v-model="form.description" rows="3"
                                placeholder="Briefly describe the department's responsibilities..."
                                class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all resize-none"></textarea>
                        </div>
                    </div>

                    <div class="px-8 py-5 bg-gray-50/50 border-t border-gray-100 flex justify-end items-center gap-4">
                        <button @click="closeModal"
                            class="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">
                            Discard
                        </button>
                        <button @click="handleSave"
                            class="bg-[#5E9182] hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-500/25 transition-all active:scale-95">
                            Save Department
                        </button>
                    </div>
                </div>
            </div>

        </Transition>
    </Teleport>
</template>