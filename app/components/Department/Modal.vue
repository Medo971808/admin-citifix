<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
    initialData?: {
        id?: string | number;
        departmentId?: string | number;
        name: { en: string, ar: string };
        description: { en: string, ar: string };
    };
}>();

const emit = defineEmits(['close', 'save']);

const form = ref({
    id: null as string | number | null,
    name: { en: '', ar: '' },
    description: { en: '', ar: '' },
});

watch(() => props.isOpen, (newVal) => {
    if (newVal) {
        if (props.initialData) {
            // Edit Mode
            form.value = {
                id: props.initialData.id || props.initialData.departmentId || null,
                name: {
                    en: props.initialData.name?.en || '',
                    ar: props.initialData.name?.ar || ''
                },
                description: {
                    en: props.initialData.description?.en || '',
                    ar: props.initialData.description?.ar || ''
                },
            };
        } else {
            // Create Mode (Reset form)
            form.value = {
                id: null,
                name: { en: '', ar: '' },
                description: { en: '', ar: '' }
            };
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
                class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">

                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all border border-slate-100 my-8">

                    <div
                        class="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 sticky top-0 z-10">
                        <h3 class="text-xl font-bold text-slate-800 tracking-tight">
                            {{ form.id ? $t('departments.modal.titleEdit') : $t('departments.modal.titleAdd') }}
                        </h3>
                        <button @click="closeModal"
                            class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                            <span class="text-xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-6 space-y-6">

                        <div class="space-y-4">
                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('departments.modal.nameLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">EN</span>
                                </label>
                                <input v-model="form.name.en" type="text" dir="ltr"
                                    :placeholder="$t('departments.modal.namePlaceholder') + ' (English)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300 font-medium text-slate-800" />
                            </div>

                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('departments.modal.nameLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">AR</span>
                                </label>
                                <input v-model="form.name.ar" type="text" dir="rtl"
                                    :placeholder="$t('departments.modal.namePlaceholder') + ' (عربي)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300 font-medium text-slate-800" />
                            </div>
                        </div>

                        <hr class="border-slate-100" />

                        <div class="space-y-4">
                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('departments.modal.descLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">EN</span>
                                </label>
                                <textarea v-model="form.description.en" rows="2" dir="ltr"
                                    :placeholder="$t('departments.modal.descPlaceholder') + ' (English)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none placeholder:text-gray-300 text-slate-800"></textarea>
                            </div>

                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('departments.modal.descLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">AR</span>
                                </label>
                                <textarea v-model="form.description.ar" rows="2" dir="rtl"
                                    :placeholder="$t('departments.modal.descPlaceholder') + ' (عربي)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none placeholder:text-gray-300 text-slate-800"></textarea>
                            </div>
                        </div>

                    </div>

                    <div
                        class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 sticky bottom-0 z-10">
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