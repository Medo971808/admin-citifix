<script setup lang="ts">
const router = useRouter()

definePageMeta({
    ssr: false
})

const { getDepartmentsList } = useAdminDepartment()
const { getCategoryById, editCategoryById, deleteCategoryById, updateCategoryStatus } = useAdminCategory()

const snackbar = ref({
    show: false,
    message: '',
    color: 'success'
});

const showMessage = (msg: string, color: 'success' | 'error' = 'success') => {
    snackbar.value.message = msg;
    snackbar.value.color = color;
    snackbar.value.show = true;
};

const categoryStore = ref<any>([])
const departmentsStore = useState<any>("departmentsItems", () => [])

const loading = ref(false)

// --- View State for Reports ---
const viewMode = ref<'grid' | 'list'>('grid')

const PAGE_SIZE = 6
const visibleCount = ref(PAGE_SIZE)

const sortedReports = computed(() => {
    if (!categoryStore.value?.reports) return [];
    return [...categoryStore.value.reports].sort((a, b) => {
        if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return b.id - a.id;
    });
})

const visibleReports = computed(() => {
    return sortedReports.value.slice(0, visibleCount.value);
})

const hasMoreReports = computed(() => {
    if (!categoryStore.value?.reports) return false;
    return visibleCount.value < categoryStore.value.reports.length;
})

const loadMoreReports = () => {
    visibleCount.value += PAGE_SIZE;
}
// -----------------------------

const loadCategoryDetails = async () => {
    loading.value = true
    const res = await getCategoryById(id)

    const resDept = await getDepartmentsList()
    departmentsStore.value = resDept.data

    categoryStore.value = res.category

    visibleCount.value = PAGE_SIZE;

    loading.value = false
}

interface EditCategoryFormData {
    name: { en: string; ar: string };
    description: { en: string; ar: string };
    departmentId: string | number;
}
const editCategory = async (newCat: EditCategoryFormData) => {
    const payload = {
        id: id,
        nameEn: newCat.name.en,
        nameAr: newCat.name.ar,
        descriptionEn: newCat.description.en,
        descriptionAr: newCat.description.ar,
        departmentId: Number(newCat.departmentId)
    };
    const res = await editCategoryById(payload);

    if (res.success) {
        isCatModalOpen.value = false;
        await loadCategoryDetails();
    } else {
        showMessage(res.err, 'error');
    }
}

const id = useRoute().params.id as string | number
const isCatModalOpen = ref(false)

const handleSaveCat = async (newCat: any) => {
    await editCategory(newCat)
}

// --- Toggle Status Logic ---
const isTogglingStatus = ref(false);

const toggleStatus = async () => {
    if (!categoryStore.value) return;

    isTogglingStatus.value = true;

    // Determine what the *new* status should be
    const newStatus = categoryStore.value.status === 'Active' ? 'Inactive' : 'Active';

    const res = await updateCategoryStatus({
        id: id,
        status: newStatus
    });

    if (res.success) {
        // Instantly update the UI so the user doesn't have to wait for a full page reload
        categoryStore.value.status = newStatus;
    } else {
        showMessage(res.err, 'error');
    }

    isTogglingStatus.value = false;
};
// --------------------------------

onMounted(async () => {
    await loadCategoryDetails()
})

// Delete Category
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

const promptDeleteCategory = () => {
    isDeleteModalOpen.value = true;
};

const executeDeleteCategory = async () => {
    isDeleting.value = true;
    const res = await deleteCategoryById(id);

    if (res.success) {
        router.push('/categories');
    } else {
        showMessage(res.err, 'error');
        isDeleting.value = false;
        isDeleteModalOpen.value = false;
    }
};
</script>

<template>
    <div class="min-h-screen bg-white p-6 lg:p-10 font-sans">
        <div class="max-w-7xl mx-auto space-y-8">

            <div>
                <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                    <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
                    <span class="mx-1">></span>
                    <NuxtLink to="/categories">{{ $t('nav.categories') }}</NuxtLink>
                    <span class="mx-1">></span>
                    <span class="text-emerald-600 pointer-events-none">{{ categoryStore?.name }}</span>
                </div>
            </div>

            <div v-if="categoryStore" style="background-color: rgb(50, 50, 50)"
                class="rounded-3xl p-8 border border-slate-200/60 shadow-sm relative overflow-hidden text-white">

                <div class="relative flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div v-if="loading" class="w-full md:w-2/3">
                        <v-skeleton-loader boilerplate type="heading, paragraph"
                            style="background: transparent;"></v-skeleton-loader>
                    </div>

                    <div v-else class="space-y-4 max-w-2xl">
                        <div class="flex items-center gap-3">
                            <h1 class="text-3xl lg:text-4xl font-black tracking-tight">
                                {{ categoryStore.name }}
                            </h1>
                            <span
                                class="px-2.5 py-1 bg-slate-100 text-slate-500 text-[10px] font-mono rounded-lg uppercase tracking-widest border border-slate-200">
                                {{ $t('common.id') }}: {{ id }}
                            </span>

                            <button @click="toggleStatus" :disabled="isTogglingStatus" :class="[
                                'text-[10px] font-bold px-2 py-0.5 rounded-xl uppercase tracking-wider border transition-colors flex items-center gap-1.5',
                                categoryStore.status === 'Active'
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100',
                                isTogglingStatus ? 'opacity-50 cursor-not-allowed' : ''
                            ]">
                                <span v-if="isTogglingStatus"
                                    class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>

                                {{ categoryStore.status ? $t('common.filters.' + categoryStore.status.toLowerCase()) :
                                    $t('categories.details.unknownStatus') }}
                            </button>
                        </div>

                        <p class="text-slate-500 text-lg leading-relaxed">
                            {{ categoryStore.description }}
                        </p>

                        <div @click="navigateTo(`/departments/${categoryStore.departmentId}`)"
                            class="inline-flex cursor-pointer items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-xl">
                            <span class="text-xs text-blue-400 uppercase font-bold tracking-wider">{{
                                $t('categories.details.department') }}</span>
                            <span class="text-sm font-bold text-blue-700">{{ categoryStore.departmentName }}</span>
                        </div>
                    </div>

                    <div class="flex gap-3 shrink-0">
                        <button @click="isCatModalOpen = true"
                            class="px-5 py-2.5 text-sm font-bold bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm flex items-center gap-2">
                            <span>✏️</span> {{ $t('common.edit') }}
                        </button>

                        <button @click="promptDeleteCategory"
                            class="px-5 py-2.5 text-sm font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all flex items-center gap-2">
                            <span><v-icon icon="mdi-delete"></v-icon></span> {{ $t('common.delete') }}
                        </button>
                    </div>
                </div>
            </div>

            <hr class="border-slate-200/60" />

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-800">{{ $t('categories.details.reportsTitle') }}</h2>
                    <p class="text-sm text-slate-500 mt-1">{{ $t('categories.details.reportsSubtitle') }}</p>
                </div>

                <div class="flex items-center gap-4">
                    <div style="background-color: rgb(50, 50, 50)"
                        class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ visibleReports.length }} / {{
                            $t('categories.details.reportsCount', { count: categoryStore?.reportsCount || 0 }) }}
                    </div>

                    <div class="flex bg-white p-1 rounded-lg border border-gray-100 shadow-sm shrink-0">
                        <button @click="viewMode = 'grid'" :class="[
                            'p-2 rounded-lg transition-colors',
                            viewMode === 'grid' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'
                        ]" title="Grid View">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                        </button>
                        <button @click="viewMode = 'list'" :class="[
                            'p-2 rounded-lg transition-colors',
                            viewMode === 'list' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'
                        ]" title="List View">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div v-if="loading"
                :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'flex flex-col gap-4 mb-10'">
                <v-skeleton-loader v-for="_ in 6" :key="_"
                    :type="viewMode === 'grid' ? 'card' : 'list-item-avatar-two-line'" class="rounded-3xl"
                    style="background: transparent;"></v-skeleton-loader>
            </div>

            <template v-else-if="visibleReports.length">
                <div v-if="viewMode === 'grid'"
                    class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 stagger-grid">
                    <ReportCard v-for="report in visibleReports" :key="`grid-${report.id}`" :report="report" />
                </div>

                <div v-else class="flex flex-col gap-4 stagger-grid">
                    <ReportListItem v-for="report in visibleReports" :key="`list-${report.id}`" :report="report" />
                </div>

                <div v-if="hasMoreReports" class="flex justify-center mt-8 mb-10">
                    <button @click="loadMoreReports"
                        class="px-8 py-3 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-2xl shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-2 group">
                        {{ $t('common.loadMore', 'Load More') }}
                        <svg class="w-5 h-5 text-slate-400 group-hover:text-slate-600 group-hover:translate-y-0.5 transition-all"
                            fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7">
                            </path>
                        </svg>
                    </button>
                </div>
            </template>

            <div v-else style="background-color: rgb(50, 50, 50)"
                class="flex flex-col items-center text-white justify-center py-24 text-center rounded-3xl">
                <div class="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner mb-5">
                    <span class="text-4xl opacity-80">📝</span>
                </div>
                <h3 class="text-xl font-bold">{{ $t('categories.details.emptyReports.title') }}</h3>
                <p class="text-sm mt-2 max-w-sm">
                    {{ $t('categories.details.emptyReports.subtitle') }}
                </p>
            </div>

        </div>

        <CategoryModal :isOpen="isCatModalOpen" :initial-data="categoryStore" @close="isCatModalOpen = false"
            @save="handleSaveCat" :currentdepartmentname="categoryStore.departmentName" />

        <Teleport to="body">
            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
                enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">

                <div v-if="isDeleteModalOpen" @click.self="isDeleteModalOpen = false"
                    class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">

                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 text-center p-8">
                        <div
                            class="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 border-8 border-red-50/50">
                            ⚠️
                        </div>

                        <h3 class="text-2xl font-bold text-slate-800 mb-2">{{ $t('categories.details.deleteModal.title')
                            }}</h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-8">
                            {{ $t('categories.details.deleteModal.warning') }} <strong class="text-slate-700">{{
                                categoryStore.name }}</strong>{{ $t('categories.details.deleteModal.consequence') }}
                        </p>

                        <div class="flex items-center gap-3 w-full">
                            <button @click="isDeleteModalOpen = false" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">
                                {{ $t('common.cancel') }}
                            </button>
                            <button @click="executeDeleteCategory" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                                <span v-if="isDeleting"
                                    class="w-4 h-4 border-2 border-red-200 border-t-white rounded-full animate-spin"></span>
                                {{ isDeleting ? $t('categories.details.deleteModal.deleting') :
                                    $t('categories.details.deleteModal.confirm') }}
                            </button>
                        </div>
                    </div>

                </div>
            </Transition>
        </Teleport>

        <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="top" elevation="24">
            <div class="flex items-center gap-2 font-medium">
                <v-icon v-if="snackbar.color === 'success'" icon="mdi-check-circle"></v-icon>
                <v-icon v-else icon="mdi-alert-circle"></v-icon>
                {{ snackbar.message }}
            </div>
            <template v-slot:actions>
                <button @click="snackbar.show = false" class="p-1 rounded-full hover:bg-white/20 transition-colors">
                    <v-icon icon="mdi-close" size="small"></v-icon>
                </button>
            </template>
        </v-snackbar>
    </div>
</template>

<style scoped>
.stagger-grid>* {
    animation: slideUp 0.4s ease-out forwards;
    opacity: 0;
}

.stagger-grid>*:nth-child(1) {
    animation-delay: 0.05s;
}

.stagger-grid>*:nth-child(2) {
    animation-delay: 0.1s;
}

.stagger-grid>*:nth-child(3) {
    animation-delay: 0.15s;
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>