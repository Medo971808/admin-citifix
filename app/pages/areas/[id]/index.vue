<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const areaId = route.params.id as string;

// Extract ALL necessary functions from the composables
const {
    getAreaById,
    getAreaDepartments,
    getAreaReportsCount,
    getAreaManagersCount,
    getAreaDepartmentsCount,
    editAreaById,
    deleteAreaById,
    updateAreaStatus,
    updateDepartmentStatus
} = useAdminAreas();

const { getUserById } = useAdminUsers();

// Manager assignments
const { assignAreaToManager, unassignAreaFromManager } = useAdminManager();

// NEW: Department assignments
const { getDepartmentsList, assignDepartmentToArea, unassignDepartmentFromArea } = useAdminDepartment();

// State
const isLoading = ref(true);
const errorMessage = ref<string | null>(null);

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

const area = ref<any>(null);
const departments = ref<any[]>([]);
const stats = ref({
    reports: 0,
    managers: 0,
    departments: 0
});

// Status Badge Styling map
const statusColorMap: Record<string, string> = {
    ACTIVE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    INACTIVE: 'bg-red-100 text-red-700 border-red-200',
    PLANNED: 'bg-sky-100 text-sky-700 border-sky-200',
    MAINTENANCE: 'bg-amber-100 text-amber-700 border-amber-200'
};

const { t } = useI18n()
const availableAreaStatuses = ['Active', 'Inactive', 'Planned', 'Maintenance'];

const statusOptions = computed(() => availableAreaStatuses.map(status => ({
    title: t(`areas.index.filters.${status.toLowerCase()}`),
    value: status
})));

const changeAreaStatus = async (newStatus: string) => {
    const res = await updateAreaStatus(areaId, { status: newStatus });
    if (res.success) {
        area.value.status = newStatus;
        showMessage(res.data.value, 'success');
    } else {
        showMessage(res.err, 'error');
    }
};

const currentStatusClass = computed(() => {
    const status = area.value?.status?.toUpperCase() || 'PLANNED';
    return statusColorMap[status] || 'bg-gray-100 text-gray-700 border-gray-200';
});

// Fetch all data for the page
const fetchAllData = async () => {
    isLoading.value = true;
    errorMessage.value = null;

    const areaRes = await getAreaById(areaId);
    if (!areaRes.success || !areaRes.area) {
        errorMessage.value = "We couldn't load the details for this area. It might not exist.";
        isLoading.value = false;
        return;
    }
    area.value = areaRes.area;

    const [deptRes, reportsRes, managersRes, deptCountRes] = await Promise.all([
        getAreaDepartments(areaId, 1, 100),
        getAreaReportsCount(areaId),
        getAreaManagersCount(areaId),
        getAreaDepartmentsCount(areaId)
    ]);

    if (deptRes.success) departments.value = deptRes.departments || [];
    if (reportsRes.success) stats.value.reports = reportsRes.count || 0;
    if (managersRes.success) stats.value.managers = managersRes.count || 0;
    if (deptCountRes.success) stats.value.departments = deptCountRes.count || 0;

    isLoading.value = false;
};

onMounted(() => { fetchAllData() });

// --- AREA ACTIONS ---
const handleSaveEdit = async (formData: any) => {
    if (formData.id) {
        const updatePayload: EditAreaById = {
            id: formData.id,
            nameEn: formData.name.en,
            nameAr: formData.name.ar,
            descriptionEn: formData.description.en,
            descriptionAr: formData.description.ar,
        };
        const response = await editAreaById(updatePayload)
        if (response.success) {
            await fetchAllData()
        }
    }
};

const isEditModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

const promptDeleteArea = () => {
    isDeleteModalOpen.value = true;
};

const executeDeleteArea = async () => {
    isDeleting.value = true;
    const res = await deleteAreaById(areaId);

    if (res.success) {
        router.push('/areas');
    } else {
        showMessage(res.err, 'error');
        isDeleting.value = false;
        isDeleteModalOpen.value = false;
    }
};

const toggleDepartmentStatus = async (dept: any) => {
    const newStatus = dept.status === 'Active' ? 'Inactive' : 'Active';
    const res = await updateDepartmentStatus(areaId, dept.departmentId, { status: newStatus });

    if (res.success) {
        dept.status = newStatus;
        showMessage(res.data.value, 'success');
    } else {
        showMessage(res.err, 'error');
    }
};

// --- MANAGER ASSIGNMENT LOGIC ---
const isManagerModalOpen = ref(false);
const isAssigningManager = ref(false);
const isUnassigningManager = ref(false);
const managerSearchQuery = ref('');
const availableManagers = ref<any[]>([]);
const isFetchingManagers = ref(false);
const { getUsers } = useAdminUsers();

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
    const res = await assignAreaToManager(userRes.data?.managerId, areaId);

    if (res.success) {
        area.value.managerId = userRes.data?.managerId;
        area.value.managerName = manager.fullName;
        isManagerModalOpen.value = false;
        showMessage(res.data, 'success');
    } else {
        showMessage(res.err, 'error');
    }
    isAssigningManager.value = false;
};

const executeUnassignManager = async () => {
    if (!area.value.managerId) return;
    isUnassigningManager.value = true;
    const res = await unassignAreaFromManager(area.value.managerId, areaId);

    if (res.success) {
        area.value.managerId = null;
        area.value.managerName = null;
        showMessage(res.data, 'success');
    } else {
        showMessage(res.err, 'error');
    }
    isUnassigningManager.value = false;
};

// --- NEW: DEPARTMENT ASSIGNMENT LOGIC ---
const isDeptModalOpen = ref(false);
const isAssigningDept = ref(false);
const unassigningDeptId = ref<string | number | null>(null);
const deptSearchQuery = ref('');
const availableDepartments = ref<any[]>([]);
const isFetchingDepts = ref(false);

const filteredDepartments = computed(() => {
    // Filter out departments that are already assigned to this area
    const currentDeptIds = departments.value.map(d => d.departmentId);
    let filtered = availableDepartments.value.filter(d => !currentDeptIds.includes(d.id));

    // Then filter by search query
    if (deptSearchQuery.value) {
        filtered = filtered.filter(d =>
            d.name?.toLowerCase().includes(deptSearchQuery.value.toLowerCase())
        );
    }
    return filtered;
});

const openAssignDeptModal = async () => {
    isDeptModalOpen.value = true;
    deptSearchQuery.value = '';
    isFetchingDepts.value = true;

    try {
        const res: any = await getDepartmentsList();
        if (res) {
            // Adjust based on how your backend returns the list (e.g., res.items or just res)
            availableDepartments.value = Array.isArray(res) ? res : (res.items || res.departments || []);
        }
    } catch (error) {
        console.error("Error fetching departments:", error);
    } finally {
        isFetchingDepts.value = false;
    }
};

const executeAssignDepartment = async (dept: any) => {
    isAssigningDept.value = true;
    const res = await assignDepartmentToArea({ departmentId: dept.id, areaId: Number(areaId) });

    if (res.success) {
        isDeptModalOpen.value = false;
        await fetchAllData(); // Reload area data to get updated counts and list
    } else {
        showMessage(res.err as any, 'error');
    }
    isAssigningDept.value = false;
};

const executeUnassignDepartment = async (deptId: string | number) => {
    if (!confirm("Are you sure you want to unassign this department from the area?")) return;

    unassigningDeptId.value = deptId;
    const res = await unassignDepartmentFromArea({ departmentId: deptId, areaId });

    if (res.success) {
        await fetchAllData();
        showMessage(res.data as any, 'success');
    } else {
        showMessage(res.err as any, 'error');
    }
    unassigningDeptId.value = null;
};
</script>

<template>
    <div class="min-h-screen bg-white p-4 sm:p-6 lg:p-10 font-sans pb-20">

        <div class="flex flex-wrap items-center gap-1 text-xs font-semibold text-gray-400 mb-4 tracking-wide uppercase">
            <NuxtLink to="/" class="hover:text-gray-600 transition-colors">{{ $t('common.home') }}</NuxtLink>
            <span class="pointer-events-none">></span>
            <NuxtLink to="/areas" class="hover:text-gray-600 transition-colors">{{ $t('nav.areas') }}</NuxtLink>
            <span class="pointer-events-none">></span>
            <span class="text-emerald-600 pointer-events-none truncate max-w-[150px] sm:max-w-xs">{{ area?.name
            }}</span>
        </div>

        <div v-if="isLoading" class="flex flex-col items-center justify-center h-[50vh] sm:h-[60vh] gap-4">
            <div class="w-10 h-10 border-4 border-gray-200 border-t-primary-500 rounded-full animate-spin"></div>
            <p class="text-gray-500 font-medium">{{ $t('areas.details.loadingMsg') }}</p>
        </div>

        <div v-else-if="errorMessage"
            class="flex flex-col items-center justify-center h-[50vh] sm:h-[60vh] gap-4 text-center max-w-md mx-auto px-4">
            <div class="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-2xl mb-2">⚠️
            </div>
            <h2 class="text-xl font-bold text-slate-800">{{ $t('common.oops') }}</h2>
            <p class="text-gray-500">{{ errorMessage }}</p>
            <button @click="$router.push('/areas')"
                class="mt-4 px-6 py-2 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-700 transition-colors">
                {{ $t('areas.details.backToAreas') }}
            </button>
        </div>

        <div v-else-if="area" class="max-w-6xl mx-auto flex flex-col gap-6 lg:gap-8">
            <header
                class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                <div
                    class="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 w-full lg:w-auto min-w-0">
                    <div
                        class="w-14 h-14 sm:w-16 sm:h-16 bg-[#1e293b] rounded-2xl flex items-center justify-center text-primary-500 shadow-inner border border-primary-100 shrink-0">
                        <v-icon icon="mdi-map-marker-radius-outline" size="28" class="sm:text-[32px]"></v-icon>
                    </div>
                    <div class="flex flex-col min-w-0 w-full">
                        <div class="flex items-center gap-3 mb-2 flex-wrap">
                            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight break-words">{{
                                area.name }}</h1>
                            <v-select :model-value="area.status" :items="statusOptions" item-title="title"
                                item-value="value" @update:model-value="changeAreaStatus" variant="outlined"
                                density="compact" hide-details="auto" class="status-select max-w-[140px]"
                                :class="[currentStatusClass, 'custom-status-pill']">
                                <template #selection="{ item }">
                                    {{ $t('areas.index.filters.' + item.value.toLowerCase()) }}
                                </template>
                            </v-select>
                        </div>
                        <div class="text-xs sm:text-sm font-mono text-gray-500 flex items-center gap-2 flex-wrap">
                            <span>{{ $t('common.id') }}: {{ area.id }}</span>
                            <span class="w-1 h-1 rounded-full bg-gray-300 hidden sm:block"></span>
                            <div
                                class="flex items-center gap-2 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 flex-wrap sm:flex-nowrap mt-1 sm:mt-0">
                                <span>{{ $t('common.manager') }}:
                                    <strong :class="area.managerId ? 'text-primary-700' : 'text-slate-400'">
                                        {{ area.managerName || $t('common.unassigned') }}
                                    </strong>
                                </span>
                                <div class="flex items-center gap-1 sm:border-l sm:border-slate-200 sm:pl-2 sm:ml-1">
                                    <button v-if="!area.managerId" @click="openManagerModal"
                                        class="text-[10px] font-bold uppercase tracking-wider bg-primary-50 text-primary-600 px-2 py-1 rounded hover:bg-primary-100 transition-colors">
                                        {{ $t('common.assign') }}
                                    </button>
                                    <template v-else>
                                        <button @click="executeUnassignManager" :disabled="isUnassigningManager"
                                            class="text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-600 px-2 py-1 rounded hover:bg-red-100 transition-colors disabled:opacity-50">
                                            {{ isUnassigningManager ? '...' : $t('common.remove') }}
                                        </button>
                                    </template>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div
                    class="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto mt-2 lg:mt-0">
                    <button @click="promptDeleteArea"
                        class="flex-1 sm:flex-none justify-center px-4 sm:px-5 py-2.5 text-sm font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all flex items-center gap-2 whitespace-nowrap">
                        <span><v-icon icon="mdi-delete"></v-icon></span> {{ $t('common.delete') }}
                    </button>
                    <button @click="isEditModalOpen = true"
                        class="flex-1 sm:flex-none justify-center px-4 sm:px-5 py-2.5 rounded-xl border border-gray-200 text-white font-bold bg-[#1e293b] hover:bg-[#274679] hover:border-gray-300 transition-all shadow-sm flex items-center gap-2 whitespace-nowrap">
                        ✏️ {{ $t('common.edit') }}
                    </button>
                    <NuxtLink :to="`/areas/${area.id}/set-coordinates`"
                        class="w-full sm:w-auto justify-center bg-primary-500 hover:bg-primary-600 text-white px-5 sm:px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 active:scale-95 whitespace-nowrap">
                        🗺️ {{ $t('areas.details.boundaries') }}
                    </NuxtLink>
                </div>
            </header>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                <div class="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div
                        class="w-12 h-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center text-xl shrink-0">
                        🏢
                    </div>
                    <div class="min-w-0">
                        <p class="text-xs sm:text-sm text-gray-500 font-medium truncate">{{
                            $t('areas.details.stats.departments') }}
                        </p>
                        <p class="text-xl sm:text-2xl font-black text-slate-800">{{ stats.departments }}</p>
                    </div>
                </div>
                <div class="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div
                        class="w-12 h-12 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center text-xl shrink-0">
                        👨‍💼</div>
                    <div class="min-w-0">
                        <p class="text-xs sm:text-sm text-gray-500 font-medium truncate">{{
                            $t('areas.details.stats.managers') }}
                        </p>
                        <p class="text-xl sm:text-2xl font-black text-slate-800">{{ stats.managers }}</p>
                    </div>
                </div>
                <div
                    class="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 sm:col-span-2 md:col-span-1">
                    <div
                        class="w-12 h-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center text-xl shrink-0">
                        📄</div>
                    <div class="min-w-0">
                        <p class="text-xs sm:text-sm text-gray-500 font-medium truncate">{{
                            $t('areas.details.stats.totalReports')
                        }}</p>
                        <p class="text-xl sm:text-2xl font-black text-slate-800">{{ stats.reports }}</p>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div class="lg:col-span-2 flex flex-col gap-6">

                    <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 class="text-lg font-bold text-slate-800 mb-3">{{ $t('areas.details.about.title') }}</h2>
                        <p class="text-sm sm:text-base text-slate-600 leading-relaxed break-words">
                            {{ area.description || $t('areas.details.about.noDescription') }}
                        </p>
                    </div>

                    <div class="bg-white p-0 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div class="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between gap-4">
                            <div class="flex items-center gap-3">
                                <h2 class="text-base sm:text-lg font-bold text-slate-800">{{
                                    $t('areas.details.assignedDepts.title')
                                }}</h2>
                                <span
                                    class="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap">
                                    {{ departments.length }} {{ $t('common.total') }}
                                </span>
                            </div>

                            <button @click="openAssignDeptModal"
                                class="bg-primary-50 text-primary-600 px-4 py-1.5 rounded-lg text-xs font-bold tracking-wide hover:bg-primary-100 transition-colors flex items-center gap-1">
                                + {{ $t('common.assign', 'Assign') }}
                            </button>
                        </div>

                        <div class="divide-y divide-gray-50">
                            <div v-if="departments.length === 0" class="p-6 sm:p-8 text-center text-sm text-gray-400">
                                {{ $t('areas.details.assignedDepts.empty') }}
                            </div>

                            <div v-for="dept in departments" :key="dept.departmentId"
                                @click="navigateTo(`/areas/${area.id}/departments/${dept.departmentId}`)"
                                class="p-4 sm:p-5 hover:bg-gray-50 cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">

                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-2 sm:gap-3 mb-1.5">
                                        <h3 class="font-bold text-slate-800 truncate max-w-full">{{ dept.departmentName
                                        }}</h3>
                                        <button @click.stop="toggleDepartmentStatus(dept)"
                                            :class="['text-[10px] font-bold px-2 py-0.5 rounded-xl uppercase tracking-wider border transition-colors shrink-0',
                                                dept.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100' : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100']">
                                            {{ $t('areas.index.filters.' + dept.status.toLowerCase()) }}
                                        </button>
                                    </div>
                                    <p class="text-xs text-gray-500 font-mono break-words">
                                        {{ $t('common.id') }}: {{ dept.departmentId }} <span
                                            class="hidden sm:inline">•</span><br class="sm:hidden" />
                                        {{ $t('common.manager') }}: {{ dept.managerName || $t('common.unassigned') }}
                                    </p>
                                </div>

                                <div
                                    class="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-3">

                                    <button @click.stop="executeUnassignDepartment(dept.departmentId)"
                                        :disabled="unassigningDeptId === dept.departmentId"
                                        class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center shrink-0 disabled:opacity-50"
                                        :title="$t('common.remove', 'Remove')">
                                        <span v-if="unassigningDeptId === dept.departmentId"
                                            class="w-4 h-4 border-2 border-red-200 border-t-red-500 rounded-full animate-spin"></span>
                                        <v-icon v-else icon="mdi-close" size="18"></v-icon>
                                    </button>

                                    <div class="flex items-center gap-3">
                                        <span class="text-xs font-bold text-gray-400 uppercase">
                                            {{ dept.workersCount }} {{ $t('areas.details.assignedDepts.workers')
                                            }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col gap-6">
                    <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div
                            class="w-12 h-12 bg-primary-50 text-primary-500 rounded-xl flex items-center justify-center text-xl mb-4">
                            🗺️</div>
                        <h2 class="text-lg font-bold text-slate-800 mb-1">{{ $t('areas.details.geography.title') }}</h2>
                        <p class="text-sm text-gray-500 mb-5">
                            {{ $t('areas.details.geography.definedBy') }}
                            <strong class="text-slate-700">{{ area.coordinates?.length || 0 }}</strong>
                            {{ $t('areas.details.geography.coordinatePoints') }}
                        </p>
                        <NuxtLink :to="`/areas/${area.id}/set-coordinates`"
                            class="w-full block text-center bg-gray-50 hover:bg-gray-100 text-slate-700 font-bold py-2.5 px-4 rounded-xl transition-colors border border-gray-200">
                            {{ $t('areas.details.geography.viewOnMap') }}
                        </NuxtLink>
                    </div>
                </div>
            </div>

        </div>

        <AreaModal :is-open="isEditModalOpen" :area-data="area" @close="isEditModalOpen = false"
            @save="handleSaveEdit" />

        <Teleport to="body">
            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
                enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">
                <div v-if="isDeleteModalOpen" @click.self="isDeleteModalOpen = false"
                    class="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm">
                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 text-center p-6 sm:p-8">
                        <div
                            class="w-16 h-16 sm:w-20 sm:h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-3xl sm:text-4xl mx-auto mb-5 sm:mb-6 border-8 border-red-50/50">
                            ⚠️</div>
                        <h3 class="text-xl sm:text-2xl font-bold text-slate-800 mb-2">{{
                            $t('areas.details.deleteModal.title')
                        }}</h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-6 sm:mb-8">
                            {{ $t('areas.details.deleteModal.warning') }} <strong class="text-slate-700 break-words">{{
                                area.name }}</strong>{{ $t('areas.details.deleteModal.consequence') }}
                        </p>
                        <div class="flex flex-col-reverse sm:flex-row items-center gap-3 w-full">
                            <button @click="isDeleteModalOpen = false" :disabled="isDeleting"
                                class="w-full sm:flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">
                                {{ $t('common.cancel') }}
                            </button>
                            <button @click="executeDeleteArea" :disabled="isDeleting"
                                class="w-full sm:flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                                <span v-if="isDeleting"
                                    class="w-4 h-4 border-2 border-red-200 border-t-white rounded-full animate-spin"></span>
                                {{ isDeleting ? $t('areas.details.deleteModal.deleting') :
                                    $t('areas.details.deleteModal.confirm') }}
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
                                $t('areas.details.selectManager') }}</h3>
                            <button @click="isManagerModalOpen = false"
                                class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                                <span class="text-xl">&times;</span>
                            </button>
                        </div>
                        <div class="p-5 sm:p-6 pb-2 shrink-0">
                            <input v-model="managerSearchQuery" type="text"
                                :placeholder="$t('areas.details.searchManager')"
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
                                    <img :src="manager.avatar || '/images/users.png'"
                                        class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-slate-200 object-cover shrink-0" />
                                    <div class="flex-1 min-w-0">
                                        <p
                                            class="text-sm sm:text-base font-bold text-slate-800 group-hover:text-primary-700 truncate">
                                            {{ manager.fullName }}</p>
                                        <p class="text-xs text-slate-500 truncate">{{ manager.email }}</p>
                                    </div>
                                    <div
                                        class="w-6 h-6 rounded-full bg-slate-100 text-slate-400 group-hover:bg-primary-100 group-hover:text-primary-600 flex items-center justify-center transition-colors shrink-0">
                                        <span v-if="isAssigningManager && area.managerId === manager.id"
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

            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 scale-95"
                enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
                <div v-if="isDeptModalOpen" @click.self="isDeptModalOpen = false"
                    class="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm">
                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all border border-slate-100 flex flex-col max-h-[85vh] sm:max-h-[80vh]">

                        <div
                            class="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                            <h3 class="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">{{
                                $t('common.assign',
                                    'Assign') }} {{ $t('nav.departments', 'Department') }}</h3>
                            <button @click="isDeptModalOpen = false"
                                class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                                <span class="text-xl">&times;</span>
                            </button>
                        </div>

                        <div class="p-5 sm:p-6 pb-2 shrink-0">
                            <input v-model="deptSearchQuery" type="text" :placeholder="$t('common.search', 'Search...')"
                                class="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" />
                        </div>

                        <div class="overflow-y-auto p-5 sm:p-6 pt-2 flex-grow custom-scrollbar">
                            <div v-if="isFetchingDepts" class="flex flex-col items-center justify-center py-8 sm:py-10">
                                <span
                                    class="w-8 h-8 border-4 border-slate-200 border-t-primary-500 rounded-full animate-spin mb-3"></span>
                                <p class="text-sm text-slate-500 font-medium">{{ $t('common.loading') }}</p>
                            </div>
                            <div v-else class="space-y-2">
                                <button v-for="dept in filteredDepartments" :key="dept.id"
                                    @click="executeAssignDepartment(dept)" :disabled="isAssigningDept"
                                    class="w-full text-start p-3 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50/50 transition-all flex items-center gap-3 sm:gap-4 group disabled:opacity-50 disabled:cursor-not-allowed">
                                    <div
                                        class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                                        🏢</div>
                                    <div class="flex-1 min-w-0">
                                        <p
                                            class="text-sm sm:text-base font-bold text-slate-800 group-hover:text-primary-700 truncate">
                                            {{ dept.name }}</p>
                                    </div>
                                    <div
                                        class="w-6 h-6 rounded-full bg-slate-100 text-slate-400 group-hover:bg-primary-100 group-hover:text-primary-600 flex items-center justify-center transition-colors shrink-0">
                                        <span v-if="isAssigningDept"
                                            class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                                        <span v-else class="rtl:rotate-180 text-xs sm:text-sm">+</span>
                                    </div>
                                </button>
                                <div v-if="filteredDepartments.length === 0" class="text-center py-8 sm:py-10">
                                    <span class="text-2xl sm:text-3xl opacity-50 mb-2 block">🔍</span>
                                    <p class="text-slate-500 text-sm font-bold">{{ $t('common.noResults') }}</p>
                                    <p v-if="availableDepartments.length > 0" class="text-slate-400 text-xs mt-1">(All
                                        departments may already be assigned)</p>
                                </div>
                            </div>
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
:deep(.custom-status-pill .v-field) {
    font-size: 11px !important;
    font-weight: 700 !important;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    min-height: 28px !important;
    display: flex;
    align-items: center;
}

:deep(.custom-status-pill .v-field__input) {
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    min-height: 28px !important;
    justify-content: center;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
}
</style>