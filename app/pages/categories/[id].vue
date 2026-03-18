<script setup lang="ts">
const router = useRouter()

definePageMeta({
    ssr: false
})

const { getDepartmentsList } = useAdminDepartment()
// ADDED: updateCategoryStatus
const { getCategoryById, editCategoryById, deleteCategoryById, updateCategoryStatus } = useAdminCategory()

const formatCoord = (num: number) => {
    return Math.round(num * 100000) / 100000;
};

const categoryStore = ref<any>([])
const departmentsStore = useState<any>("departmentsItems", () => [])

const loading = ref(false)

const loadCategoryDetails = async () => {
    loading.value = true
    const res = await getCategoryById(id)
    departmentsStore.value = await getDepartmentsList()
    categoryStore.value = res.category
    loading.value = false
}

const editCategory = async (newCat: any) => {
    const res = await editCategoryById({
        id,
        name: newCat.name,
        description: newCat.description,
        departmentId: newCat.departmentId
    });

    if (res.success) {
        isCatModalOpen.value = false;
        await loadCategoryDetails();
    } else {
        console.error("Failed to edit category:", res.err);
    }
}

const id = useRoute().params.id as string | number
const isCatModalOpen = ref(false)

const handleSaveCat = async (newCat: any) => {
    await editCategory(newCat)
}

// --- NEW: Toggle Status Logic ---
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
        console.error("Failed to update status:", res.err);
        alert("Failed to update the category status.");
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
        alert("Failed to delete area.");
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

                        <div
                            class="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-xl">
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

                <div style="background-color: rgb(50, 50, 50)"
                    class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                    {{ $t('categories.details.reportsCount', { count: categoryStore?.reports?.length || 0 }) }}
                </div>
            </div>

            <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <v-skeleton-loader type="card" v-for="_ in 6" :key="_" class="rounded-2xl"
                    style="background: transparent;"></v-skeleton-loader>
            </div>

            <div v-else-if="categoryStore?.reports?.length"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div v-for="report in categoryStore.reports" :key="report.id" style="background-color: rgb(50, 50, 50)"
                    class="group flex flex-col text-white p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 h-full">

                    <div class="flex items-start gap-4 mb-5">
                        <img :src="report.imagesUrls?.[0] || '/images/img-1.jpg'"
                            class="w-16 h-16 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0 border border-slate-100" />

                        <div class="flex-1 min-w-0">
                            <h3 class="font-bold text-lg truncate group-hover:text-blue-600 transition-colors">
                                {{ report.title }}
                            </h3>
                            <p class="text-[11px] uppercase font-bold tracking-wider mt-1 truncate">
                                {{ report.areaName }} • {{ report.location }}
                            </p>
                        </div>
                    </div>

                    <p class="text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                        {{ report.description }}
                    </p>

                    <div class="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                        <div class="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                            <span class="text-blue-500 text-sm">📍</span>
                            <div class="text-[11px] font-mono text-slate-500 font-medium">
                                {{ formatCoord(report.latitude) }}, {{ formatCoord(report.longitude) }}
                            </div>
                        </div>

                        <div
                            class="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                            <span
                                class="text-slate-400 group-hover:text-blue-500 transition-colors rtl:rotate-180">→</span>
                        </div>
                    </div>

                </div>
            </div>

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
                    class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">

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
    </div>
</template>