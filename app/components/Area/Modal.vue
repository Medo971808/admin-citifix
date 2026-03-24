<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
    areaData?: {
        id?: string | number,
        name: { en: string, ar: string },
        description: { en: string, ar: string }
    }; // تم التعديل لدعم اللغتين
}>();

const emit = defineEmits(['close', 'save']);

// تعديل الـ form ليكون جاهز لاستقبال اللغتين
const form = ref({
    name: { en: '', ar: '' },
    description: { en: '', ar: '' }
});

// تحديث الـ watcher ليتعامل مع الهيكل الجديد للبيانات
watch(() => props.isOpen, (newVal) => {
    if (newVal) {
        if (props.areaData) {
            form.value = {
                name: {
                    en: props.areaData.name?.en || '',
                    ar: props.areaData.name?.ar || ''
                },
                description: {
                    en: props.areaData.description?.en || '',
                    ar: props.areaData.description?.ar || ''
                }
            };
        } else {
            form.value = {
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
    // إرسال البيانات بالتنسيق الجديد
    emit('save', { ...form.value, id: props.areaData?.id });
    closeModal();
};
</script>

<template>
    <Teleport to="body">
        <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">

            <div v-if="isOpen" @click.self="closeModal"
                class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 my-8">

                    <div
                        class="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-white sticky top-0 z-10">
                        <div>
                            <h3 class="text-xl font-bold text-slate-800">
                                {{ areaData ? $t('areas.modal.titleEdit') : $t('areas.modal.titleAdd') }}
                            </h3>
                            <p class="text-xs text-gray-400 mt-0.5">
                                {{ areaData ? $t('areas.modal.subtitleEdit') : $t('areas.modal.subtitleAdd') }}
                            </p>
                        </div>
                        <button @click="closeModal"
                            class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
                            <span class="text-2xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-8 space-y-6">

                        <div class="space-y-4">
                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-primary-700 uppercase mb-1.5 tracking-widest">
                                    {{ $t('areas.modal.nameLabel') }} <span
                                        class="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[9px]">EN</span>
                                </label>
                                <input v-model="form.name.en" type="text" dir="ltr"
                                    :placeholder="$t('areas.modal.namePlaceholder') + ' (English)'"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300" />
                            </div>

                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-primary-700 uppercase mb-1.5 tracking-widest">
                                    {{ $t('areas.modal.nameLabel') }} <span
                                        class="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[9px]">AR</span>
                                </label>
                                <input v-model="form.name.ar" type="text" dir="rtl"
                                    :placeholder="$t('areas.modal.namePlaceholder') + ' (عربي)'"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300" />
                            </div>
                        </div>

                        <hr class="border-gray-100" />

                        <div class="space-y-4">
                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">
                                    {{ $t('areas.modal.descLabel') }} <span
                                        class="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[9px]">EN</span>
                                </label>
                                <textarea v-model="form.description.en" rows="2" dir="ltr"
                                    :placeholder="$t('areas.modal.descPlaceholder') + ' (English)'"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none"></textarea>
                            </div>

                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-widest">
                                    {{ $t('areas.modal.descLabel') }} <span
                                        class="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[9px]">AR</span>
                                </label>
                                <textarea v-model="form.description.ar" rows="2" dir="rtl"
                                    :placeholder="$t('areas.modal.descPlaceholder') + ' (عربي)'"
                                    class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none"></textarea>
                            </div>
                        </div>

                    </div>

                    <div
                        class="px-8 py-5 bg-gray-50/50 border-t border-gray-100 flex justify-end items-center gap-4 sticky bottom-0 z-10">
                        <button @click="closeModal"
                            class="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">
                            {{ $t('common.discard') }}
                        </button>
                        <button @click="handleSave"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/25 transition-all active:scale-95">
                            {{ areaData ? $t('common.saveChanges') : $t('areas.modal.saveArea') }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>