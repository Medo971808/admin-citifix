<script setup lang="ts">
const props = defineProps<{
    isOpen: boolean;
    initialData?: {
        id?: string | number;
        name: { en: string, ar: string };
        description: { en: string, ar: string };
        departmentId?: string | number;
    };
    currentdepartmentname?: any;
}>()

const emit = defineEmits(['close', 'save'])

const departmentsStore = useState<any>("departmentsItems", () => [])

const form = ref({
    id: null as string | number | null,
    name: { en: '', ar: '' },
    description: { en: '', ar: '' },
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

const filteredDepartments = computed(() => {
    if (!currentDepartmentName.value) return departmentsStore.value;
    return departmentsStore.value.filter((dept: any) =>
        dept.name !== currentDepartmentName.value
    );
});

const isDropdownOpen = ref(false)
const searchQuery = ref('')
const isTyping = ref(false)

const searchableDepartments = computed(() => {
    if (!searchQuery.value || !isTyping.value) return filteredDepartments.value;

    return filteredDepartments.value.filter((dept: any) =>
        dept.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
});

const selectDepartment = (dept: any) => {
    form.value.departmentId = dept.id;
    isTyping.value = false;
    searchQuery.value = dept.name;
    isDropdownOpen.value = false;
};

const handleInput = () => {
    isTyping.value = true;
};

watch(() => props.isOpen, (newVal) => {
    if (newVal) {
        isTyping.value = false;

        if (props.initialData) {
            const resolvedDeptId = props.initialData.departmentId || currentDepartmentId.value || '';

            form.value = {
                id: props.initialData.id || null,
                name: {
                    en: props.initialData.name?.en || '',
                    ar: props.initialData.name?.ar || ''
                },
                description: {
                    en: props.initialData.description?.en || '',
                    ar: props.initialData.description?.ar || ''
                },
                departmentId: resolvedDeptId,
            };

            if (resolvedDeptId) {
                const found = departmentsStore.value.find((d: any) => d.id === resolvedDeptId);
                searchQuery.value = found ? found.name : '';
            } else {
                searchQuery.value = '';
            }

        } else {
            form.value = {
                id: null,
                name: { en: '', ar: '' },
                description: { en: '', ar: '' },
                departmentId: ''
            };
            searchQuery.value = '';
        }
    } else {
        isDropdownOpen.value = false;
    }
})

watch(searchQuery, (newVal) => {
    if (isTyping.value && (!newVal || newVal.trim() === '')) {
        form.value.departmentId = '';
    }
});

const closeModal = () => {
    emit('close')
}

const handleSave = () => {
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
                class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">

                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-visible transform transition-all border border-slate-100 my-8 flex flex-col max-h-[90vh]">

                    <div
                        class="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 sticky top-0 z-20">
                        <h3 class="text-xl font-bold text-slate-800 tracking-tight">
                            {{ form.id ? $t('categories.modal.titleEdit') : $t('categories.modal.titleAdd') }}
                        </h3>
                        <button @click="closeModal"
                            class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                            <span class="text-xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-6 space-y-6 overflow-y-auto relative z-10 custom-scrollbar">

                        <div class="space-y-4">
                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('categories.modal.nameLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">EN</span>
                                </label>
                                <input v-model="form.name.en" type="text" dir="ltr"
                                    :placeholder="$t('categories.modal.namePlaceholder') + ' (English)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" />
                            </div>

                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('categories.modal.nameLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">AR</span>
                                </label>
                                <input v-model="form.name.ar" type="text" dir="rtl"
                                    :placeholder="$t('categories.modal.namePlaceholder') + ' (عربي)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" />
                            </div>
                        </div>

                        <hr class="border-slate-100" />

                        <div class="space-y-4">
                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('categories.modal.descLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">EN</span>
                                </label>
                                <textarea v-model="form.description.en" rows="2" dir="ltr"
                                    :placeholder="$t('categories.modal.descPlaceholder') + ' (English)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none placeholder:text-slate-400 text-slate-800"></textarea>
                            </div>

                            <div>
                                <label
                                    class="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                    {{ $t('categories.modal.descLabel') }} <span
                                        class="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">AR</span>
                                </label>
                                <textarea v-model="form.description.ar" rows="2" dir="rtl"
                                    :placeholder="$t('categories.modal.descPlaceholder') + ' (عربي)'"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all resize-none placeholder:text-slate-400 text-slate-800"></textarea>
                            </div>
                        </div>

                        <hr class="border-slate-100" />

                        <div class="relative z-30">
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">
                                {{ $t('categories.modal.deptLabel') }}
                            </label>

                            <div class="relative w-full">
                                <input type="text" v-model="searchQuery" @focus="isDropdownOpen = true"
                                    @input="handleInput" :placeholder="$t('categories.modal.deptPlaceholder')"
                                    class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition-all focus:outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 text-slate-800 font-medium relative z-40"
                                    :class="{ 'ring-4 ring-primary-500/10 border-primary-500 bg-white': isDropdownOpen }" />

                                <span
                                    class="absolute right-4 rtl:right-auto rtl:left-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none transition-transform duration-200 z-40"
                                    :class="{ 'rotate-180': isDropdownOpen }">
                                    ▼
                                </span>

                                <div v-if="isDropdownOpen" @click="isDropdownOpen = false" class="fixed inset-0 z-30">
                                </div>

                                <Transition enter-active-class="transition duration-200 ease-out"
                                    enter-from-class="opacity-0 -translate-y-2"
                                    enter-to-class="opacity-100 translate-y-0"
                                    leave-active-class="transition duration-150 ease-in"
                                    leave-from-class="opacity-100 translate-y-0"
                                    leave-to-class="opacity-0 -translate-y-2">
                                    <div v-if="isDropdownOpen"
                                        class="absolute left-0 rtl:left-auto rtl:right-0 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-xl z-50 overflow-hidden">

                                        <ul class="max-h-48 overflow-y-auto py-1 relative z-50">
                                            <li v-if="currentDepartmentId && !searchQuery"
                                                class="px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed bg-slate-50/50">
                                                {{ currentDepartmentName }}
                                            </li>

                                            <li v-for="dept in searchableDepartments" :key="dept.id"
                                                @click="selectDepartment(dept)"
                                                class="px-4 py-2.5 text-sm cursor-pointer transition-colors"
                                                :class="form.departmentId === dept.id ? 'bg-primary-50 text-primary-700 font-bold' : 'text-slate-700 hover:bg-slate-50 hover:text-primary-600'">
                                                {{ dept.name }}
                                            </li>

                                            <li v-if="searchableDepartments.length === 0"
                                                class="px-4 py-4 text-sm text-slate-400 text-center">
                                                {{ $t('categories.modal.noDeptMatch', [searchQuery]) }}
                                            </li>
                                        </ul>
                                    </div>
                                </Transition>
                            </div>
                        </div>

                        <div v-if="!form.id"
                            class="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex gap-3 mt-5">
                            <span class="text-blue-500 text-lg">💡</span>
                            <i18n-t keypath="categories.modal.infoActive" tag="p"
                                class="text-xs text-blue-800 leading-relaxed pt-0.5">
                                <template #strong>
                                    <strong>{{ $t('categories.modal.strongActive') }}</strong>
                                </template>
                            </i18n-t>
                        </div>
                    </div>

                    <div
                        class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 sticky bottom-0 z-20">
                        <button @click="closeModal"
                            class="px-5 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-xl transition-colors">
                            {{ $t('common.discard') }}
                        </button>
                        <button @click="handleSave"
                            class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-md shadow-primary-500/20 transition-all flex items-center gap-2">
                            <span>{{ form.id ? $t('categories.modal.saveChanges') : $t('categories.modal.createCat')
                                }}</span>
                        </button>
                    </div>
                </div>

            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
/* إضافة ستايل خفيف للـ Scrollbar عشان يبقى شكله متناسق مع التصميم */
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 20px;
}
</style>