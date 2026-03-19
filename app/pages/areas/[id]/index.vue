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
} = useAdminArea();

// NEW: Import Manager assignments
const { assignAreaToManager, unassignAreaFromManager } = useAdminManager();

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
    } else {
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

const handleSaveEdit = async (updatedData: any) => {
    const res = await editAreaById({
        id: areaId,
        name: updatedData.name,
        description: updatedData.description
    });
    if (res.success) {
        await fetchAllData();
    } else {
        alert("Failed to update area.");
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
        alert("Failed to delete area.");
        isDeleting.value = false;
        isDeleteModalOpen.value = false;
    }
};

const toggleDepartmentStatus = async (dept: any) => {
    const newStatus = dept.status === 'Active' ? 'Inactive' : 'Active';
    const res = await updateDepartmentStatus(areaId, dept.departmentId, { status: newStatus });

    if (res.success) {
        dept.status = newStatus;
    } else {
        alert("Failed to update department status.");
    }
};

// --- NEW: MANAGER ASSIGNMENT LOGIC ---
const isManagerModalOpen = ref(false);
const isAssigningManager = ref(false);
const isUnassigningManager = ref(false);
const managerSearchQuery = ref('');
const availableManagers = ref<any[]>([]);

const filteredManagers = computed(() => {
    if (!managerSearchQuery.value) return availableManagers.value;
    return availableManagers.value.filter(m =>
        m.fullName?.toLowerCase().includes(managerSearchQuery.value.toLowerCase()) ||
        m.email?.toLowerCase().includes(managerSearchQuery.value.toLowerCase())
    );
});

const { getUsers } = useAdminUsers();

const isFetchingManagers = ref(false);

const openManagerModal = async () => {
    isManagerModalOpen.value = true;
    managerSearchQuery.value = '';
    isFetchingManagers.value = true;

    try {
        const res = await getUsers({
            role: 'manager',
        });

        if (res.success && res.users) {
            availableManagers.value = res.users.map((u: any) => ({
                id: u.userId,
                fullName: u.fullName,
                email: u.email,
            }));
        } else {
            console.error("Failed to fetch managers:", res.err);
            availableManagers.value = [];
        }
    } catch (error) {
        console.error("Error fetching managers:", error);
        availableManagers.value = [];
    } finally {
        isFetchingManagers.value = false;
    }
};

const executeAssignManager = async (manager: any) => {
    isAssigningManager.value = true;
    const res = await assignAreaToManager(manager.id, areaId);

    if (res.success) {
        area.value.managerId = manager.id;
        area.value.managerName = manager.fullName;
        isManagerModalOpen.value = false;
    } else {
        alert(res.message || "Failed to assign manager.");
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
    } else {
        alert(res.message || "Failed to unassign manager.");
    }
    isUnassigningManager.value = false;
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

                        <div class="text-sm font-mono text-gray-500 flex items-center gap-2 flex-wrap mt-1">
                            <span>{{ $t('common.id') }}: {{ area.id }}</span>
                            <span class="w-1 h-1 rounded-full bg-gray-300 hidden md:block"></span>

                            <div
                                class="flex items-center gap-2 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100">
                                <span>{{ $t('common.manager') }}:
                                    <strong :class="area.managerId ? 'text-primary-700' : 'text-slate-400'">
                                        {{ area.managerName || $t('common.unassigned') }}
                                    </strong>
                                </span>

                                <div class="flex items-center gap-1 border-l border-slate-200 pl-2 ml-1">
                                    <button v-if="!area.managerId" @click="openManagerModal"
                                        class="text-[10px] font-bold uppercase tracking-wider bg-primary-50 text-primary-600 px-2 py-1 rounded hover:bg-primary-100 transition-colors">
                                        {{ $t('common.assign') }}
                                    </button>

                                    <template v-else>
                                        <button @click="openManagerModal"
                                            class="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-1 rounded hover:bg-slate-200 transition-colors">
                                            {{ $t('common.change') }}
                                        </button>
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

                <div class="flex items-center gap-3 shrink-0">
                    <button @click="promptDeleteArea"
                        class="px-5 py-2.5 text-sm font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all flex items-center gap-2">
                        <span><v-icon icon="mdi-delete"></v-icon></span> {{ $t('common.delete') }}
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
                        👨‍💼
                    </div>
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
                                departments.length }}
                                {{ $t('common.total') }}</span>
                        </div>

                        <div class="divide-y divide-gray-50">
                            <div v-if="departments.length === 0" class="p-8 text-center text-gray-400">
                                {{ $t('areas.details.assignedDepts.empty') }}
                            </div>

                            <div v-for="dept in departments" :key="dept.departmentId"
                                @click="navigateTo(`/departments/${dept.departmentId}`)"
                                class="p-5 hover:bg-gray-50 cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                                        }} {{
                                            $t('areas.details.assignedDepts.workers') }}</span>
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
                                area.coordinates?.length
                                || 0 }}</strong> {{ $t('areas.details.geography.coordinatePoints') }}
                        </p>
                        <NuxtLink :to="`/areas/${area.id}/set-coordinates`"
                            class="w-full block text-center bg-gray-50 hover:bg-gray-100 text-slate-700 font-bold py-2.5 rounded-xl transition-colors border border-gray-200">
                            {{ $t('areas.details.geography.viewOnMap') }}
                        </NuxtLink>
                    </div>
                </div>
            </div>

            <button v-if="!area.managerId" @click="openManagerModal"
                class="w-full bg-white rounded-2xl p-4 flex items-center justify-center gap-3 border-2 border-dashed border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-300 group">
                <div
                    class="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                    <span class="text-xl text-slate-400 group-hover:text-primary-600">+</span>
                </div>
                <span class="font-bold text-slate-600 group-hover:text-primary-700">
                    {{ $t('common.assign') }} {{ $t('common.manager') }}
                </span>
            </button>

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

            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 scale-95"
                enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">

                <div v-if="isManagerModalOpen" @click.self="isManagerModalOpen = false"
                    class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">

                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all border border-slate-100 flex flex-col max-h-[80vh]">

                        <div
                            class="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                            <h3 class="text-xl font-bold text-slate-800 tracking-tight">
                                {{ $t('areas.details.selectManager') }}
                            </h3>
                            <button @click="isManagerModalOpen = false"
                                class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                                <span class="text-xl">&times;</span>
                            </button>
                        </div>

                        <div class="p-6 pb-2 shrink-0">
                            <input v-model="managerSearchQuery" type="text"
                                :placeholder="$t('areas.details.searchManager')"
                                class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" />
                        </div>

                        <div class="overflow-y-auto p-6 pt-2 flex-grow custom-scrollbar">
                            <div v-if="isFetchingManagers" class="flex flex-col items-center justify-center py-10">
                                <span
                                    class="w-8 h-8 border-4 border-slate-200 border-t-primary-500 rounded-full animate-spin mb-3"></span>
                                <p class="text-sm text-slate-500 font-medium">{{ $t('common.loading') }}</p>
                            </div>

                            <div v-else class="space-y-2">
                                <button v-for="manager in filteredManagers" :key="manager.id"
                                    @click="executeAssignManager(manager)" :disabled="isAssigningManager"
                                    class="w-full text-start p-3 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50/50 transition-all flex items-center gap-4 group disabled:opacity-50 disabled:cursor-not-allowed">
                                    <img :src="manager.avatar || '/images/users.png'"
                                        class="w-10 h-10 rounded-full border border-slate-200 object-cover" />
                                    <div class="flex-1 min-w-0">
                                        <p class="font-bold text-slate-800 group-hover:text-primary-700 truncate">{{
                                            manager.fullName }}</p>
                                        <p class="text-xs text-slate-500 truncate">{{ manager.email }}</p>
                                    </div>
                                    <div
                                        class="w-6 h-6 rounded-full bg-slate-100 text-slate-400 group-hover:bg-primary-100 group-hover:text-primary-600 flex items-center justify-center transition-colors shrink-0">
                                        <span v-if="isAssigningManager && area.managerId === manager.id"
                                            class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                                        <span v-else class="rtl:rotate-180">→</span>
                                    </div>
                                </button>

                                <div v-if="filteredManagers.length === 0" class="text-center py-10">
                                    <span class="text-3xl opacity-50 mb-2 block">🔍</span>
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