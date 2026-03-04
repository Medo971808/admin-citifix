<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
    regions: { id: string, name: string }[];
}>();

const emit = defineEmits(['close', 'save']);

const form = ref({
    name: '',
    regionId: '',
    type: 'URBAN',
    description: ''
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
        <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">
            <div v-if="isOpen"
                class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                <div class="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100">
                    <div class="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-white">
                        <div>
                            <h3 class="text-xl font-bold text-slate-800">Add New Area</h3>
                            <p class="text-xs text-gray-400 mt-0.5">Define a specific zone within a region.</p>
                        </div>
                        <button @click="closeModal"
                            class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
                            <span class="text-2xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-8 space-y-5">
                        <div>
                            <label
                                class="block text-[10px] font-bold text-primary-700 uppercase mb-1.5 tracking-widest">Area
                                Name</label>
                            <input v-model="form.name" type="text" placeholder="e.g. Central Park East"
                                class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300" />
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    class="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">Assign
                                    to Region</label>
                                <select v-model="form.regionId"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none bg-white appearance-none cursor-pointer">
                                    <option value="" disabled>Select Region</option>
                                    <option v-for="region in regions" :key="region.id" :value="region.id">
                                        {{ region.name }}
                                    </option>
                                </select>
                            </div>
                            <div>
                                <label
                                    class="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">Area
                                    Type</label>
                                <select v-model="form.type"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none bg-white appearance-none">
                                    <option value="URBAN">Urban</option>
                                    <option value="SUBURBAN">Suburban</option>
                                    <option value="INDUSTRIAL">Industrial</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label
                                class="block text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">Description
                                (Optional)</label>
                            <textarea v-model="form.description" rows="3"
                                placeholder="Briefly describe the area boundaries..."
                                class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none"></textarea>
                        </div>
                    </div>

                    <div class="px-8 py-5 bg-gray-50/50 border-t border-gray-100 flex justify-end items-center gap-4">
                        <button @click="closeModal"
                            class="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">
                            Discard
                        </button>
                        <button @click="handleSave"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/25 transition-all active:scale-95">
                            Save Area
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>