<script setup lang="ts">
const { editDepartmentById, deleteDepartmentById } = useAdminDepartment()
const { getAreaDepartment, updateDepartmentStatus } = useAdminAreas()
// Import User & Manager composables
const { getUsers, getUserById } = useAdminUsers()
const { assignDepartmentToManager, unassignDepartmentFromManager } = useAdminManager()

const { t } = useI18n()
const router = useRouter()
const route = useRoute()

const currentAreaId = route.params.id as string
const currentDepartmentId = route.params.departmentId as string

const department = ref<any>(null)
const loading = ref(false)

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

// --- Snackbar State ---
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

// --- Fetch Data ---
const loadDepartments = async () => {
    loading.value = true
    try {
        const res = await getAreaDepartment(currentAreaId, currentDepartmentId)
        department.value = res.department
        visibleReportsCount.value = 6
    } catch (error) {
        console.error("Failed to load department", error)
        showMessage(t('departments.details.loadingError'), 'error')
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
            nameEn: formData.name.en,
            nameAr: formData.name.ar,
            descriptionEn: formData.description.en,
            descriptionAr: formData.description.ar,
        };
        await editDepartmentById(updatePayload as any);
        isDeptModalOpen.value = false;
        showMessage(t('departments.details.updateSuccess'), 'success');
        await loadDepartments();
    } catch (e) {
        showMessage(t('departments.details.updateError'), 'error');
        console.error("Error updating department:", e);
    }
}

onMounted(() => {
    loadDepartments()
})

// --- Delete Department ---
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

const promptDeleteDepartment = () => {
    isDeleteModalOpen.value = true;
};

const executeDeleteDepartment = async () => {
    isDeleting.value = true;
    const res = await deleteDepartmentById(currentDepartmentId);

    if (res === 'Department deleted successfully.') {
        router.push('/departments') // Or back to area page: router.push(`/areas/${currentAreaId}`)
    } else {
        showMessage(t('departments.details.deleteError'), 'error');
        isDeleting.value = false;
        isDeleteModalOpen.value = false;
    }
};

// --- Toggle Status ---
const isTogglingStatus = ref(false);

const toggleDepartmentStatus = async (dept: any) => {
    if (!dept) return;
    isTogglingStatus.value = true;

    const newStatus = dept.status === 'Active' ? 'Inactive' : 'Active';
    const res = await updateDepartmentStatus(
        currentAreaId,
        currentDepartmentId,
        { status: newStatus }
    ) as any;

    if (res.success) {
        dept.status = newStatus;
        showMessage(t('departments.details.statusUpdateSuccess'), 'success');
    } else {
        showMessage(res.err || t('departments.details.statusUpdateError'), 'error');
    }

    isTogglingStatus.value = false;
};

// --- MANAGER ASSIGNMENT LOGIC ---
const isManagerModalOpen = ref(false);
const isAssigningManager = ref(false);
const isUnassignManagerModalOpen = ref(false);
const isUnassigningManager = ref(false);
const managerSearchQuery = ref('');
const availableManagers = ref<any[]>([]);
const isFetchingManagers = ref(false);

const filteredManagers = computed(() => {
    if (!managerSearchQuery.value) return availableManagers.value;
    return availableManagers.value.filter(m =>
        m.fullName?.toLowerCase().includes(managerSearchQuery.value.toLowerCase()) ||
        m.email?.toLowerCase().includes(managerSearchQuery.value.toLowerCase())
    );
});

const openManagerModal = async () => {
    isManagerModalOpen.value = true;
    managerSearchQuery.value = '';
    isFetchingManagers.value = true;

    try {
        const res = await getUsers({ role: 'manager' });
        if (res.success && res.users) {
            availableManagers.value = res.users.map((u: any) => ({
                id: u.id,
                fullName: u.fullName,
                email: u.email,
                avatar: u.imageUrl
            }));
        } else {
            availableManagers.value = [];
        }
    } catch (error) {
        availableManagers.value = [];
    } finally {
        isFetchingManagers.value = false;
    }
};

const executeAssignManager = async (manager: any) => {
    isAssigningManager.value = true;

    const userRes = await getUserById(manager.id)
    const res = await assignDepartmentToManager(currentAreaId, userRes.data?.managerId, currentDepartmentId);

    if (res.success) {
        department.value.managerId = userRes.data?.managerId;
        department.value.managerName = manager.fullName;
        isManagerModalOpen.value = false;
        showMessage(t('departments.details.assignSuccess'), 'success');
    } else {
        showMessage(t('departments.details.assignError'), 'error');
    }
    isAssigningManager.value = false;
};

const promptUnassignManager = () => {
    isUnassignManagerModalOpen.value = true;
};

const executeUnassignManager = async () => {
    if (!department.value.managerId) return;

    isUnassigningManager.value = true;
    isUnassignManagerModalOpen.value = false;

    const res = await unassignDepartmentFromManager(currentAreaId, department.value.managerId, currentDepartmentId);

    if (res.success) {
        department.value.managerId = null;
        department.value.managerName = null;
        showMessage(t('departments.details.unassignSuccess'), 'success');
    } else {
        showMessage(res.message || t('departments.details.unassignError'), 'error');
    }
    isUnassigningManager.value = false;
};
</script>

<template>
    <div class="min-h-screen bg-white p-6 lg:p-10 font-sans relative">
        <div class="max-w-7xl mx-auto space-y-8">

            <div>
                <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase flex flex-wrap gap-1">
                    <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
                    <span class="pointer-events-none">></span>
                    <NuxtLink :to="`/areas/`">{{ $t('nav.areas') }}</NuxtLink>
                    <span class="pointer-events-none">></span>
                    <NuxtLink :to="`/areas/${currentAreaId}`">{{ currentAreaId }}</NuxtLink>
                    <span class="pointer-events-none">></span>
                    <NuxtLink to="/departments">{{ $t('nav.departments') }}</NuxtLink>
                    <span class="pointer-events-none">></span>
                    <span class="text-emerald-600 pointer-events-none">{{ department?.departmentName }}</span>
                </div>
            </div>

            <div v-if="department || loading" style="background-color: rgb(50, 50, 50)"
                class="rounded-3xl p-8 shadow-sm relative overflow-hidden text-white">

                <div class="relative flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div v-if="loading" class="w-full md:w-2/3">
                        <v-skeleton-loader type="heading, paragraph"
                            style="background: transparent;"></v-skeleton-loader>
                    </div>

                    <div v-else class="space-y-4 max-w-2xl w-full">
                        <div class="flex items-center gap-3 flex-wrap">
                            <h1 class="text-3xl lg:text-4xl font-black tracking-tight">
                                {{ department.departmentName }}
                            </h1>
                            <span
                                class="px-2.5 py-1 bg-slate-100/10 text-slate-300 text-[10px] font-mono rounded-lg uppercase tracking-widest border border-slate-600">
                                {{ $t('common.id') }}: {{ currentDepartmentId }}
                            </span>

                            <button @click="toggleDepartmentStatus(department)" :disabled="isTogglingStatus" :class="[
                                'text-[10px] font-bold px-2 py-0.5 rounded-xl uppercase tracking-wider border transition-colors flex items-center gap-1.5',
                                department.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100' : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100',
                                isTogglingStatus ? 'opacity-50 cursor-not-allowed' : ''
                            ]">
                                <span v-if="isTogglingStatus"
                                    class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                                {{ department.status ? $t('departments.index.filters.' +
                                    department.status.toLowerCase()) : $t('departments.details.unknownStatus') }}
                            </button>
                        </div>

                        <div
                            class="items-center gap-2 bg-slate-800/50 px-3 py-2 rounded-xl border border-slate-600 flex-wrap sm:flex-nowrap inline-flex">
                            <span class="text-sm text-slate-300">{{ $t('common.manager') }}:
                                <strong :class="department.managerId ? 'text-emerald-400' : 'text-slate-400'">
                                    {{ department.managerName || department.managerId || $t('common.unassigned') }}
                                </strong>
                            </span>

                            <div class="flex items-center gap-2 sm:border-l sm:border-slate-600 sm:pl-3 sm:ml-1">
                                <button v-if="!department.managerId" @click="openManagerModal"
                                    class="text-[10px] font-bold uppercase tracking-wider bg-primary-500/20 text-primary-300 border border-primary-500/30 px-2.5 py-1 rounded-lg hover:bg-primary-500/40 transition-colors">
                                    {{ $t('common.assign') }}
                                </button>
                                <template v-else>
                                    <button @click="promptUnassignManager" :disabled="isUnassigningManager"
                                        class="text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-lg hover:bg-red-500/40 transition-colors disabled:opacity-50">
                                        {{ isUnassigningManager ? '...' : $t('common.remove') }}
                                    </button>
                                </template>
                            </div>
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
                                <span v-for="cat in department.handledCategories" :key="cat.id"
                                    @click="navigateTo(`/categories/${cat.id}`)"
                                    class="px-3 py-1.5 bg-blue-500/20 cursor-pointer text-blue-200 border border-blue-500/30 rounded-xl text-xs font-bold hover:bg-blue-500/30 transition-colors">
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
                <NuxtLink v-for="worker in department.workers" :key="worker.id"
                    :to="`/user_management/${worker.userId}`"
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
                        {{ visibleReports.length }} / {{ department?.reports?.length || 0 }} {{ $t('common.reports',
                            'Reports') }}
                    </div>
                    <div class="flex bg-white p-1 rounded-lg border border-gray-100 shadow-sm shrink-0">
                        <button @click="viewMode = 'grid'"
                            :class="['p-2 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600']"
                            title="Grid View">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                        </button>
                        <button @click="viewMode = 'list'"
                            :class="['p-2 rounded-lg transition-colors', viewMode === 'list' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600']"
                            title="List View">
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
                        {{ $t('common.loadMore', 'Load More') }}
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

            <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="top"
                elevation="24">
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

            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
                enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">
                <div v-if="isDeleteModalOpen" @click.self="isDeleteModalOpen = false"
                    class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 text-center p-8">
                        <div
                            class="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 border-8 border-red-50/50">
                            ⚠️</div>
                        <h3 class="text-2xl font-bold text-slate-800 mb-2">{{
                            $t('departments.details.deleteModal.title') }}
                        </h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-8">
                            {{ $t('departments.details.deleteModal.warning') }} <strong class="text-slate-700">{{
                                department.name }}</strong>{{ $t('departments.details.deleteModal.consequence') }}
                        </p>
                        <div class="flex items-center gap-3 w-full">
                            <button @click="isDeleteModalOpen = false" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">{{
                                    $t('common.cancel') }}</button>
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

            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
                enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">
                <div v-if="isUnassignManagerModalOpen" @click.self="isUnassignManagerModalOpen = false"
                    class="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm">
                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 text-center p-6 sm:p-8">
                        <div
                            class="w-16 h-16 sm:w-20 sm:h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center text-3xl sm:text-4xl mx-auto mb-5 sm:mb-6 border-8 border-amber-50/50">
                            <v-icon icon="mdi-account-off-outline"></v-icon>
                        </div>
                        <h3 class="text-xl sm:text-2xl font-bold text-slate-800 mb-2">{{ $t('common.remove', 'Remove')
                            }} {{
                                $t('common.manager', 'Manager') }}</h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-6 sm:mb-8">
                            {{ $t('departments.details.unassignConfirm') }}
                        </p>
                        <div class="flex flex-col-reverse sm:flex-row items-center gap-3 w-full">
                            <button @click="isUnassignManagerModalOpen = false"
                                class="w-full sm:flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors">{{
                                    $t('common.cancel', 'Cancel') }}</button>
                            <button @click="executeUnassignManager"
                                class="w-full sm:flex-1 py-3 rounded-xl font-bold text-white bg-amber-500 hover:bg-amber-600 shadow-lg shadow-amber-500/30 transition-all active:scale-95 flex items-center justify-center gap-2">
                                {{ $t('common.confirm', 'Confirm') }}
                            </button>
                        </div>
                    </div>
                </div>
            </Transition>

            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 scale-95"
                enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
                <div v-if="isManagerModalOpen" @click.self="isManagerModalOpen = false"
                    class="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm">
                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all border border-slate-100 flex flex-col max-h-[85vh] sm:max-h-[80vh]">
                        <div
                            class="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                            <h3 class="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">{{
                                $t('common.assign',
                                    'Assign') }} {{ $t('common.manager', 'Manager') }}</h3>
                            <button @click="isManagerModalOpen = false"
                                class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                                <span class="text-xl">&times;</span>
                            </button>
                        </div>
                        <div class="p-5 sm:p-6 pb-2 shrink-0">
                            <input v-model="managerSearchQuery" type="text"
                                :placeholder="$t('common.search', 'Search...')"
                                class="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" />
                        </div>
                        <div class="overflow-y-auto p-5 sm:p-6 pt-2 flex-grow custom-scrollbar">
                            <div v-if="isFetchingManagers"
                                class="flex flex-col items-center justify-center py-8 sm:py-10">
                                <span
                                    class="w-8 h-8 border-4 border-slate-200 border-t-primary-500 rounded-full animate-spin mb-3"></span>
                                <p class="text-sm text-slate-500 font-medium">{{ $t('common.loading') }}</p>
                            </div>
                            <div v-else class="space-y-2">
                                <button v-for="manager in filteredManagers" :key="manager.id"
                                    @click="executeAssignManager(manager)" :disabled="isAssigningManager"
                                    class="w-full text-start p-3 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50/50 transition-all flex items-center gap-3 sm:gap-4 group disabled:opacity-50 disabled:cursor-not-allowed">
                                    <img src="/images/users.png" :alt="manager.fullName"
                                        class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-slate-200 object-cover shrink-0" />
                                    <div class="flex-1 min-w-0">
                                        <p
                                            class="text-sm sm:text-base font-bold text-slate-800 group-hover:text-primary-700 truncate">
                                            {{ manager.fullName }}</p>
                                        <p class="text-xs text-slate-500 truncate">{{ manager.email || 'sss' }}</p>
                                    </div>
                                    <div
                                        class="w-6 h-6 rounded-full bg-slate-100 text-slate-400 group-hover:bg-primary-100 group-hover:text-primary-600 flex items-center justify-center transition-colors shrink-0">
                                        <span v-if="isAssigningManager && department.managerId === manager.id"
                                            class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                                        <span v-else class="rtl:rotate-180 text-xs sm:text-sm">→</span>
                                    </div>
                                </button>
                                <div v-if="filteredManagers.length === 0" class="text-center py-8 sm:py-10">
                                    <span class="text-2xl sm:text-3xl opacity-50 mb-2 block">🔍</span>
                                    <p class="text-slate-500 text-sm font-bold">{{ $t('common.noResults') }}</p>
                                </div>
                            </div>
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