<script setup lang="ts">
const { editDepartmentById, deleteDepartmentById, getDepartmentById, updateDepartmentStatus } = useAdminDepartment()

const department = ref<any>(null)
const loading = ref(false)
const id = useRoute().params.id as string | number
const router = useRouter()

// --- View State for Reports ---
const viewMode = ref<'grid' | 'list'>('grid')

// --- Pagination State for Reports ---
const visibleReportsCount = ref(6)

const visibleReports = computed(() => {
    if (!department.value?.reports) return []
    return department.value.reports.slice(0, visibleReportsCount.value)
})

const hasMoreReports = computed(() => {
    if (!department.value?.reports) return false
    return visibleReportsCount.value < department.value.reports.length
})

const loadMoreReports = () => {
    visibleReportsCount.value += 6
}

const loadDepartments = async () => {
    loading.value = true
    try {
        const res = await getDepartmentById(id)
        department.value = res
        visibleReportsCount.value = 6 // Reset pagination when reloading
    } catch (error) {
        console.error("Failed to load department", error)
    }
    loading.value = false
}

const isDeptModalOpen = ref(false)

interface EditDeptFormData {
  id: string | number;
  name: { en: string; ar: string };
  description: { en: string; ar: string };
}
const handleSaveDept = async (formData: EditDeptFormData) => {
    try {
        const updatePayload = {
            id: formData.id,
            NameEn: formData.name.en,
            NameAr: formData.name.ar,
            DescriptionEn: formData.description.en,
            DescriptionAr: formData.description.ar,
        };
        await editDepartmentById(updatePayload as any);
        isDeptModalOpen.value = false;
        await loadDepartments();
    } catch (e) {
        console.error("Error updating department:", e);
    }
}

onMounted(() => {
    loadDepartments()
})

// Delete Department
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

const promptDeleteDepartment = () => {
    isDeleteModalOpen.value = true;
};

const executeDeleteDepartment = async () => {
    isDeleting.value = true;
    const res = await deleteDepartmentById(id);

    if (res === 'Department deleted successfully.') {
        router.push('/departments')
    } else {
        alert("Failed to delete department.");
        isDeleting.value = false;
        isDeleteModalOpen.value = false;
    }
};

// State to track if an update is currently happening
const isTogglingStatus = ref(false);

const toggleDepartmentStatus = async (dept: any) => {
    if (!dept) return;

    isTogglingStatus.value = true;

    // Flip the status
    const newStatus = dept.status === 'Active' ? 'Inactive' : 'Active';

    // Call the API
    const res = await updateDepartmentStatus({
        id: dept.id,
        status: newStatus
    });

    if (res.success) {
        // Instantly update the UI for this specific department
        dept.status = newStatus;
    } else {
        console.error("Failed to update status:", res.err);
        alert("Failed to update the department status.");
    }

    isTogglingStatus.value = false;
};
</script>

<template>
    <div class="min-h-screen bg-white p-6 lg:p-10 font-sans">
        <div class="max-w-7xl mx-auto space-y-8">

            <div>
                <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                    <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
                    <span class="mx-1">></span>
                    <NuxtLink to="/departments">{{ $t('nav.departments') }}</NuxtLink>
                    <span class="mx-1">></span>
                    <span class="text-emerald-600 pointer-events-none">{{ department?.name }}</span>
                </div>
            </div>

            <div v-if="department || loading" style="background-color: rgb(50, 50, 50)"
                class="rounded-3xl p-8 shadow-sm relative overflow-hidden text-white">

                <div class="relative flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div v-if="loading" class="w-full md:w-2/3">
                        <v-skeleton-loader type="heading, paragraph"
                            style="background: transparent;"></v-skeleton-loader>
                    </div>

                    <div v-else class="space-y-4 max-w-2xl">
                        <div class="flex items-center gap-3">
                            <h1 class="text-3xl lg:text-4xl font-black tracking-tight">
                                {{ department.name }}
                            </h1>
                            <span
                                class="px-2.5 py-1 bg-slate-100 text-slate-500 text-[10px] font-mono rounded-lg uppercase tracking-widest border border-slate-200">
                                {{ $t('common.id') }}: {{ id }}
                            </span>

                            <button @click="toggleDepartmentStatus(department)" :disabled="isTogglingStatus" :class="[
                                'text-[10px] font-bold px-2 py-0.5 rounded-xl uppercase tracking-wider border transition-colors flex items-center gap-1.5',
                                department.status === 'Active'
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100',
                                isTogglingStatus ? 'opacity-50 cursor-not-allowed' : ''
                            ]">
                                <span v-if="isTogglingStatus"
                                    class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>

                                {{ department.status ? $t('departments.index.filters.' +
                                    department.status.toLowerCase()) : $t('departments.details.unknownStatus') }}
                            </button>
                        </div>

                        <p class="text-lg leading-relaxed text-slate-300">
                            {{ department.description || '-' }}
                        </p>

                        <div class="pt-4 border-t border-slate-600">
                            <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                                {{ $t('departments.details.categoriesTitle') }} ({{ department.handledCategoriesCount ||
                                0 }})
                            </h3>
                            <div v-if="department.handledCategories?.length" class="flex flex-wrap gap-2">
                                <span v-for="cat in department.handledCategories" :key="cat.id" @click="navigateTo(`/categories/${cat.id}`)"
                                    class="px-3 py-1.5 bg-blue-500/20 cursor-pointer text-blue-200 border border-blue-500/30 rounded-xl text-xs font-bold">
                                    {{ cat.name }}
                                </span>
                            </div>
                            <p v-else class="text-sm text-slate-500">{{ $t('departments.details.emptyCategories') }}</p>
                        </div>
                    </div>

                    <div v-if="!loading" class="flex gap-3 shrink-0">
                        <button @click="isDeptModalOpen = true"
                            class="px-5 py-2.5 text-sm font-bold bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm flex items-center gap-2">
                            <span>✏️</span> {{ $t('common.edit') }}
                        </button>

                        <button @click="promptDeleteDepartment"
                            class="px-5 py-2.5 text-sm font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all flex items-center gap-2">
                            <span><v-icon icon="mdi-delete"></v-icon></span> {{ $t('common.delete') }}
                        </button>
                    </div>
                </div>
            </div>

            <hr class="border-slate-200/60" />

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-800">{{ $t('departments.details.workersTitle') }}</h2>
                    <p class="text-sm text-slate-500 mt-1">{{ $t('departments.details.workersSubtitle') }}</p>
                </div>
                <div style="background-color: rgb(50, 50, 50)"
                    class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                    {{ $t('departments.details.workersCount', { count: department?.workersCount || 0 }) }}
                </div>
            </div>

            <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <v-skeleton-loader type="list-item-avatar" v-for="_ in 4" :key="_" class="rounded-2xl"
                    style="background: transparent;"></v-skeleton-loader>
            </div>

            <div v-else-if="department?.workers?.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <NuxtLink v-for="worker in department.workers" :key="worker.id" :to="`/user_management/${worker.userId}`"
                    class="group flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-300">
                    <img :src="worker.imageUrl || `/images/users.png`"
                        class="w-12 h-12 rounded-full object-cover shadow-sm border border-slate-100 group-hover:scale-105 transition-transform" />
                    <div class="flex-1 min-w-0">
                        <h3
                            class="font-bold text-slate-900 text-sm truncate group-hover:text-primary-600 transition-colors">
                            {{ worker.name }}
                        </h3>
                    </div>
                </NuxtLink>
            </div>

            <div v-else style="background-color: rgb(50, 50, 50)"
                class="flex flex-col items-center text-white justify-center py-16 text-center rounded-3xl">
                <div class="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner mb-4">
                    <span class="text-3xl opacity-80">👷</span>
                </div>
                <h3 class="text-lg font-bold">{{ $t('departments.details.emptyWorkers.title') }}</h3>
                <p class="text-sm mt-1 text-slate-300">{{ $t('departments.details.emptyWorkers.subtitle') }}</p>
            </div>

            <hr class="border-slate-200/60" />

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-800">{{ $t('departments.details.reportsTitle') }}</h2>
                    <p class="text-sm text-slate-500 mt-1">{{ $t('departments.details.reportsSubtitle') }}</p>
                </div>

                <div class="flex items-center gap-4">
                    <div style="background-color: rgb(50, 50, 50)"
                        class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                        {{ $t('departments.details.reportsCount', { count: department?.reportsCount || 0 }) }}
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
                :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'flex flex-col gap-4'">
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
                        class="px-8 py-3 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm flex items-center gap-2">
                        {{ $t('common.loadMore') || 'Load More' }}
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24"
                            stroke="currentColor" stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>
            </template>

            <div v-else style="background-color: rgb(50, 50, 50)"
                class="flex flex-col items-center text-white justify-center py-20 text-center rounded-3xl mb-10">
                <div class="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner mb-4">
                    <span class="text-3xl opacity-80">📝</span>
                </div>
                <h3 class="text-lg font-bold">{{ $t('departments.details.emptyReports.title') }}</h3>
                <p class="text-sm mt-1 text-slate-300">{{ $t('departments.details.emptyReports.subtitle') }}</p>
            </div>

        </div>

        <DepartmentModal :isOpen="isDeptModalOpen" :initial-data="department" @close="isDeptModalOpen = false"
            @save="handleSaveDept" />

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

                        <h3 class="text-2xl font-bold text-slate-800 mb-2">{{
                            $t('departments.details.deleteModal.title') }}
                        </h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-8">
                            {{ $t('departments.details.deleteModal.warning') }} <strong class="text-slate-700">{{
                                department.name }}</strong>{{ $t('departments.details.deleteModal.consequence') }}
                        </p>

                        <div class="flex items-center gap-3 w-full">
                            <button @click="isDeleteModalOpen = false" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">
                                {{ $t('common.cancel') }}
                            </button>
                            <button @click="executeDeleteDepartment" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                                <span v-if="isDeleting"
                                    class="w-4 h-4 border-2 border-red-200 border-t-white rounded-full animate-spin"></span>
                                {{ isDeleting ? $t('departments.details.deleteModal.deleting') :
                                    $t('departments.details.deleteModal.confirm') }}
                            </button>
                        </div>
                    </div>
                </div>
            </Transition>
        </Teleport>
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

.stagger-grid>*:nth-child(4) {
    animation-delay: 0.2s;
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