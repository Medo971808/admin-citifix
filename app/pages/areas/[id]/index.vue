<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const areaId = route.params.id as string;

// Extract ALL necessary functions from the composable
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
} = useAdminArea();

// State
const isLoading = ref(true);
const errorMessage = ref<string | null>(null);

const area = ref<any>(null);
const departments = ref<any[]>([]);
const stats = ref({
    reports: 0,
    managers: 0,
    departments: 0
});

// Modal State

// Status Badge Styling map
const statusColorMap: Record<string, string> = {
    ACTIVE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    INACTIVE: 'bg-red-100 text-red-700 border-red-200',
    PLANNED: 'bg-sky-100 text-sky-700 border-sky-200',
    MAINTENANCE: 'bg-amber-100 text-amber-700 border-amber-200'
};

const { t } = useI18n()
const availableAreaStatuses = ['Active', 'Inactive', 'Planned', 'Maintenance'];

// Map them into objects for the select component
const statusOptions = computed(() => availableAreaStatuses.map(status => ({
    title: t(`areas.index.filters.${status.toLowerCase()}`),
    value: status
})));

const changeAreaStatus = async (newStatus: string) => {
    // newStatus will now correctly be 'Active', 'Inactive', etc.
    const res = await updateAreaStatus(areaId, { status: newStatus });
    if (res.success) {
        area.value.status = newStatus;
    } else {
        // You should probably use a translated snackbar here too!
        alert(t('common.oops'));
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

    // 1. Fetch main area details first (if this fails, no need to fetch the rest)
    const areaRes = await getAreaById(areaId);
    if (!areaRes.success || !areaRes.area) {
        errorMessage.value = "We couldn't load the details for this area. It might not exist.";
        isLoading.value = false;
        return;
    }
    area.value = areaRes.area;

    // 2. Fetch all secondary data in parallel for speed
    const [deptRes, reportsRes, managersRes, deptCountRes] = await Promise.all([
        getAreaDepartments(areaId, 1, 100), // Assuming we want up to 100 depts on this view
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

// --- ACTIONS ---

// Handle Save from Edit Modal (PUT)
const handleSaveEdit = async (updatedData: any) => {
    const res = await editAreaById({
        id: areaId,
        name: updatedData.name,
        description: updatedData.description
    });
    if (res.success) {
        await fetchAllData(); // Refresh data
    } else {
        alert("Failed to update area.");
    }
};

// Handle Area Deletion (DELETE)
const isEditModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

// ... (keep your fetchAllData and handleSaveEdit functions) ...

// Handle Area Deletion Prompt
const promptDeleteArea = () => {
    isDeleteModalOpen.value = true;
};

// Execute Actual Deletion
const executeDeleteArea = async () => {
    isDeleting.value = true;
    const res = await deleteAreaById(areaId);

    if (res.success) {
        router.push('/areas'); // Redirect to list on success
    } else {
        alert("Failed to delete area.");
        isDeleting.value = false;
        isDeleteModalOpen.value = false;
    }
};

// Handle Department Status Toggle (PATCH)
const toggleDepartmentStatus = async (dept: any) => {
    const newStatus = dept.status === 'Active' ? 'Inactive' : 'Active';
    const res = await updateDepartmentStatus(areaId, dept.departmentId, { status: newStatus });

    if (res.success) {
        dept.status = newStatus;
    } else {
        alert("Failed to update department status.");
    }
};
</script>

<template>
    <div class="min-h-screen bg-white p-6 lg:p-10 font-sans pb-20">

        <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
            <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
            <span class="mx-1">></span>
                    <NuxtLink to="/areas">{{ $t('nav.areas') }}</NuxtLink>
                    <span class="mx-1">></span>
                            <span class="text-emerald-600 pointer-events-none">{{ area?.name }}</span>
        </div>

        <div v-if="isLoading" class="flex flex-col items-center justify-center h-[60vh] gap-4">
            <div class="w-10 h-10 border-4 border-gray-200 border-t-primary-500 rounded-full animate-spin"></div>
            <p class="text-gray-500 font-medium">{{ $t('areas.details.loadingMsg') }}</p>
        </div>

        <div v-else-if="errorMessage"
            class="flex flex-col items-center justify-center h-[60vh] gap-4 text-center max-w-md mx-auto">
            <div class="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-2xl mb-2">⚠️
            </div>
            <h2 class="text-xl font-bold text-slate-800">{{ $t('common.oops') }}</h2>
            <p class="text-gray-500">{{ errorMessage }}</p>
            <button @click="$router.push('/areas')"
                class="mt-4 px-6 py-2 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-700 transition-colors">
                {{ $t('areas.details.backToAreas') }}
            </button>
        </div>

        <div v-else-if="area" class="max-w-6xl mx-auto flex flex-col gap-8">

            <header
                class="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div class="flex items-start md:items-center gap-5">
                    <div
                        class="w-16 h-16 bg-[#1e293b] rounded-2xl flex items-center justify-center text-primary-500 shadow-inner border border-primary-100 shrink-0">
                        <v-icon icon="mdi-map-marker-radius-outline" size="32"></v-icon>
                    </div>
                    <div class="flex flex-col">
                        <div class="flex items-center gap-3 mb-1 flex-wrap">
                            <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">{{ area.name }}</h1>

                            <v-select :model-value="area.status" :items="statusOptions" item-title="title"
                                item-value="value" @update:model-value="changeAreaStatus" variant="outlined"
                                density="compact" hide-details="auto" class="status-select"
                                :class="[currentStatusClass, 'custom-status-pill']">
                                <template #selection="{ item }">
                                    {{ $t('areas.index.filters.' + item.value.toLowerCase()) }}
                                </template>
                            </v-select>
                        </div>
                        <p class="text-sm font-mono text-gray-500 flex items-center gap-2 flex-wrap">
                            <span>{{ $t('common.id') }}: {{ area.id }}</span>
                            <span class="w-1 h-1 rounded-full bg-gray-300 hidden md:block"></span>
                            <span>{{ $t('common.manager') }}: <strong class="text-slate-700">{{ area.managerName ||
                                $t('common.unassigned') }}</strong></span>
                        </p>
                    </div>
                </div>

                <div class="flex items-center gap-3 shrink-0">
                    <button @click="promptDeleteArea" :title="$t('common.delete')"
                        class="w-10 h-10 flex items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors">
                        <v-icon icon="mdi-delete"></v-icon>
                    </button>
                    <button @click="isEditModalOpen = true"
                        class="px-5 py-2.5 rounded-xl border border-gray-200 text-white font-bold bg-[#1e293b] hover:bg-[#274679] hover:border-gray-300 transition-all shadow-sm flex items-center gap-2">
                        ✏️ {{ $t('common.edit') }}
                    </button>
                    <NuxtLink :to="`/areas/${area.id}/set-coordinates`"
                        class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 active:scale-95">
                        🗺️ {{ $t('areas.details.boundaries') }}
                    </NuxtLink>
                </div>
            </header>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center text-xl">
                        🏢</div>
                    <div>
                        <p class="text-sm text-gray-500 font-medium">{{ $t('areas.details.stats.departments') }}</p>
                        <p class="text-2xl font-black text-slate-800">{{ stats.departments }}</p>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div
                        class="w-12 h-12 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center text-xl">
                        👨‍💼</div>
                    <div>
                        <p class="text-sm text-gray-500 font-medium">{{ $t('areas.details.stats.managers') }}</p>
                        <p class="text-2xl font-black text-slate-800">{{ stats.managers }}</p>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div
                        class="w-12 h-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center text-xl">
                        📄</div>
                    <div>
                        <p class="text-sm text-gray-500 font-medium">{{ $t('areas.details.stats.totalReports') }}</p>
                        <p class="text-2xl font-black text-slate-800">{{ stats.reports }}</p>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div class="lg:col-span-2 flex flex-col gap-6">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 class="text-lg font-bold text-slate-800 mb-3">{{ $t('areas.details.about.title') }}</h2>
                        <p class="text-slate-600 leading-relaxed">
                            {{ area.description || $t('areas.details.about.noDescription') }}
                        </p>
                    </div>

                    <div class="bg-white p-0 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div class="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h2 class="text-lg font-bold text-slate-800">{{ $t('areas.details.assignedDepts.title') }}
                            </h2>
                            <span class="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs font-bold">{{
                                departments.length }} {{ $t('common.total') }}</span>
                        </div>

                        <div class="divide-y divide-gray-50">
                            <div v-if="departments.length === 0" class="p-8 text-center text-gray-400">
                                {{ $t('areas.details.assignedDepts.empty') }}
                            </div>

                            <div v-for="dept in departments" :key="dept.departmentId"
                                class="p-5 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <div class="flex items-center gap-3 mb-1">
                                        <h3 class="font-bold text-slate-800">{{ dept.departmentName }}</h3>
                                        <button @click="toggleDepartmentStatus(dept)"
                                            :class="['text-[10px] font-bold px-2 py-0.5 rounded-xl uppercase tracking-wider border transition-colors',
                                                dept.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100' : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100']">
                                            {{ $t('areas.index.filters.' + dept.status.toLowerCase()) }}
                                        </button>
                                    </div>
                                    <p class="text-xs text-gray-500 font-mono">{{ $t('common.id') }}: {{
                                        dept.departmentId }} • {{ $t('areas.details.assignedDepts.managerId') }}: {{
                                            dept.managerId }}</p>
                                </div>

                                <div class="flex items-center gap-3">
                                    <span class="text-xs font-bold text-gray-400 uppercase">{{ dept.workers?.length || 0
                                    }} {{ $t('areas.details.assignedDepts.workers') }}</span>
                                    <div class="flex -space-x-2">
                                        <div v-for="worker in dept.workers?.slice(0, 3)" :key="worker.workerId"
                                            class="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden"
                                            :title="worker.fullName">
                                            <img :src="`https://ui-avatars.com/api/?name=${worker.fullName}&background=random`"
                                                alt="worker" />
                                        </div>
                                        <div v-if="(dept.workers?.length || 0) > 3"
                                            class="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">
                                            +{{ dept.workers.length - 3 }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col gap-6">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div
                            class="w-12 h-12 bg-primary-50 text-primary-500 rounded-xl flex items-center justify-center text-xl mb-4">
                            🗺️</div>
                        <h2 class="text-lg font-bold text-slate-800 mb-1">{{ $t('areas.details.geography.title') }}</h2>
                        <p class="text-sm text-gray-500 mb-4">
                            {{ $t('areas.details.geography.definedBy') }} <strong class="text-slate-700">{{
                                area.coordinates?.length || 0 }}</strong> {{
                                    $t('areas.details.geography.coordinatePoints') }}
                        </p>
                        <NuxtLink :to="`/areas/${area.id}/set-coordinates`"
                            class="w-full block text-center bg-gray-50 hover:bg-gray-100 text-slate-700 font-bold py-2.5 rounded-xl transition-colors border border-gray-200">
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
                    class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">

                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 text-center p-8">
                        <div
                            class="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 border-8 border-red-50/50">
                            ⚠️</div>

                        <h3 class="text-2xl font-bold text-slate-800 mb-2">{{ $t('areas.details.deleteModal.title') }}
                        </h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-8">
                            {{ $t('areas.details.deleteModal.warning') }} <strong class="text-slate-700">{{ area.name
                            }}</strong>{{ $t('areas.details.deleteModal.consequence') }}
                        </p>

                        <div class="flex items-center gap-3 w-full">
                            <button @click="isDeleteModalOpen = false" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">
                                {{ $t('common.cancel') }}
                            </button>
                            <button @click="executeDeleteArea" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                                <span v-if="isDeleting"
                                    class="w-4 h-4 border-2 border-red-200 border-t-white rounded-full animate-spin"></span>
                                {{ isDeleting ? $t('areas.details.deleteModal.deleting') :
                                    $t('areas.details.deleteModal.confirm') }}
                            </button>
                        </div>
                    </div>

                </div>
            </Transition>
        </Teleport>
    </div>
</template>

<style scoped>
/* Target the internal Vuetify input to force your pill shape */
:deep(.custom-status-pill .v-field) {
    /* This creates the rounded-xl look */
    font-size: 11px !important;
    font-weight: 700 !important;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    min-height: 28px !important;
    /* Adjust height to match your py-1 */
    display: flex;
    align-items: center;
}

:deep(.custom-status-pill .v-field__input) {
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    min-height: 28px !important;
    justify-content: center;
}
</style>