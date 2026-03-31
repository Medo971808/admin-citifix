<script setup lang="ts">
import { useAreaDetails } from './composables/useAreaDetails';

import ConfirmModal from './components/ConfirmModal.vue';
import AssignManagerModal from './components/AssignManagerModal.vue';
import AssignDepartmentModal from './components/AssignDepartmentModal.vue';

const {
    isLoading, errorMessage, snackbar,
    area, departments, stats,
    statusOptions, currentStatusClass, changeAreaStatus,
    handleSaveEdit, isEditModalOpen, isDeleteModalOpen, isDeleting,
    promptDeleteArea, executeDeleteArea, toggleDepartmentStatus,
    isManagerModalOpen, isAssigningManager, isUnassigningManager,
    managerSearchQuery, isFetchingManagers,
    filteredManagers, openManagerModal, executeAssignManager, executeUnassignManager,
    isDeptModalOpen, isAssigningDept, unassigningDeptId, deptSearchQuery,
    availableDepartments, isFetchingDepts, filteredDepartments,
    openAssignDeptModal, executeAssignDepartment, executeUnassignDepartment
} = useAreaDetails();

// Validation state for Managers
const confirmUnassignManagerOpen = ref(false);
const handleUnassignManagerClick = () => {
    confirmUnassignManagerOpen.value = true;
};
const confirmAndExecuteUnassignManager = async () => {
    await executeUnassignManager();
    confirmUnassignManagerOpen.value = false;
};

// Validation state for Departments
const confirmUnassignDeptOpen = ref(false);
const deptToUnassign = ref<string | null>(null);

const handleUnassignDeptClick = (deptId: string) => {
    deptToUnassign.value = deptId;
    confirmUnassignDeptOpen.value = true;
};
const confirmAndExecuteUnassignDept = async () => {
    if (deptToUnassign.value) {
        await executeUnassignDepartment(deptToUnassign.value);
        confirmUnassignDeptOpen.value = false;
        deptToUnassign.value = null;
    }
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
                                        <button @click="handleUnassignManagerClick" :disabled="isUnassigningManager"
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
                                    class="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap">{{
                                    departments.length }} {{ $t('common.total') }}</span>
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
                                            :class="['text-[10px] font-bold px-2 py-0.5 rounded-xl uppercase tracking-wider border transition-colors shrink-0', dept.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100' : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100']">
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
                                    <button @click.stop="handleUnassignDeptClick(dept.departmentId)"
                                        :disabled="unassigningDeptId === dept.departmentId"
                                        class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center shrink-0 disabled:opacity-50"
                                        :title="$t('common.remove', 'Remove')">
                                        <span v-if="unassigningDeptId === dept.departmentId"
                                            class="w-4 h-4 border-2 border-red-200 border-t-red-500 rounded-full animate-spin"></span>
                                        <v-icon v-else icon="mdi-close" size="18"></v-icon>
                                    </button>

                                    <div class="flex items-center gap-3">
                                        <span class="text-xs font-bold text-gray-400 uppercase">
                                            {{ dept.workersCount }} {{ $t('areas.details.assignedDepts.workers') }}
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

        <ConfirmModal :is-open="isDeleteModalOpen" :title="$t('areas.details.deleteModal.title')"
            :confirm-text="$t('areas.details.deleteModal.confirm')" :is-loading="isDeleting"
            @close="isDeleteModalOpen = false" @confirm="executeDeleteArea">
            <template #message>
                {{ $t('areas.details.deleteModal.warning') }} <strong class="text-slate-700 break-words">{{ area?.name
                    }}</strong>{{ $t('areas.details.deleteModal.consequence') }}
            </template>
        </ConfirmModal>

        <ConfirmModal :is-open="confirmUnassignManagerOpen"
            :title="$t('areas.details.unassignManager.title', 'Remove Manager')"
            :confirm-text="$t('common.remove', 'Remove')" :is-loading="isUnassigningManager"
            @close="confirmUnassignManagerOpen = false" @confirm="confirmAndExecuteUnassignManager">
            <template #message>
                {{ $t('areas.details.unassignManager.message', { areaName: area?.name }) }}
            </template>
        </ConfirmModal>

        <ConfirmModal :is-open="confirmUnassignDeptOpen"
            :title="$t('areas.details.unassignDept.title', 'Remove Department')"
            :confirm-text="$t('common.remove', 'Remove')" :is-loading="!!unassigningDeptId"
            @close="confirmUnassignDeptOpen = false" @confirm="confirmAndExecuteUnassignDept">
            <template #message>
                {{ $t('areas.details.unassignDept.message', { areaName: area?.name }) }}
            </template>
        </ConfirmModal>

        <AssignManagerModal :is-open="isManagerModalOpen" v-model:searchQuery="managerSearchQuery"
            :managers="filteredManagers" :is-fetching="isFetchingManagers" :is-assigning="isAssigningManager"
            :current-manager-id="area?.managerId" @close="isManagerModalOpen = false" @assign="executeAssignManager" />

        <AssignDepartmentModal :is-open="isDeptModalOpen" v-model:searchQuery="deptSearchQuery"
            :departments="filteredDepartments" :is-fetching="isFetchingDepts" :is-assigning="isAssigningDept"
            :has-available-departments="availableDepartments.length > 0" @close="isDeptModalOpen = false"
            @assign="executeAssignDepartment" />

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
</style>