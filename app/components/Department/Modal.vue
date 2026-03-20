<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
    initialData?: any; // Fixes the extraneous prop warning
}>();

const emit = defineEmits(['close', 'save']);

const form = ref({
    id: null as string | number | null,
    name: '',
    description: '',
});

watch(() => props.isOpen, (newVal) => {
    if (newVal) {
        if (props.initialData) {
            // Edit Mode
            form.value = {
                id: props.initialData.id || props.initialData.departmentId,
                name: props.initialData.name,
                description: props.initialData.description,
            };
        } else {
            // Create Mode (Reset form)
            form.value = { id: null, name: '', description: '' };
        }
    }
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
        <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">

            <div v-if="isOpen" @click.self="closeModal"
                class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">

                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all border border-slate-100">

                    <div class="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 class="text-xl font-bold text-slate-800 tracking-tight">
                            {{ form.id ? $t('departments.modal.titleEdit') : $t('departments.modal.titleAdd') }}
                        </h3>
                        <button @click="closeModal"
                            class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                            <span class="text-xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-6 space-y-5">
                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                {{ $t('departments.modal.nameLabel') }}
                            </label>
                            <input v-model="form.name" type="text"
                                :placeholder="$t('departments.modal.namePlaceholder')"
                                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300 font-medium text-slate-800" />
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                {{ $t('departments.modal.descLabel') }}
                            </label>
                            <textarea v-model="form.description" rows="3"
                                :placeholder="$t('departments.modal.descPlaceholder')"
                                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none placeholder:text-gray-300 text-slate-800"></textarea>
                        </div>
                    </div>

                    <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                        <button @click="closeModal"
                            class="px-5 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-xl transition-colors">
                            {{ $t('common.discard') }}
                        </button>
                        <button @click="handleSave"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-md shadow-primary-500/20 transition-all flex items-center gap-2">
                            <span>{{ form.id ? $t('departments.modal.saveChanges') : $t('departments.modal.createDept')
                                }}</span>
                        </button>
                    </div>
                </div>

            </div>
        </Transition>
    </Teleport>
</template>