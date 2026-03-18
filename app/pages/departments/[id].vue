<script setup lang="ts">
const { editDepartmentById, deleteDepartmentById, getDepartmentById, updateDepartmentStatus } = useAdminDepartment()

const department = ref<any>(null)
const loading = ref(false)
const id = useRoute().params.id as string | number
const router = useRouter()

const loadDepartments = async () => {
    loading.value = true
    try {
        const res = await getDepartmentById(id)
        department.value = res
    } catch (error) {
        console.error("Failed to load department", error)
    }
    loading.value = false
}

const isDeptModalOpen = ref(false)

const handleSaveDept = async (data: { id: string | number, name: string; description: string }) => {
    await editDepartmentById(data)
    isDeptModalOpen.value = false
    await loadDepartments()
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

                        <p class="text-lg leading-relaxed">
                            {{ department.description }}
                        </p>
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
                    {{ $t('departments.details.workersCount', { count: department?.workers?.length || 0 }) }}
                </div>
            </div>

            <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <v-skeleton-loader type="card" v-for="_ in 6" :key="_" class="rounded-2xl"
                    style="background: transparent;"></v-skeleton-loader>
            </div>

            <div v-else-if="department?.workers?.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div v-for="worker in department.workers" :key="worker.id"
                    class="group flex flex-col bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 h-full">

                    <div class="flex items-start gap-4 mb-5">
                        <img :src="worker.profileImage || `/images/users.png`"
                            class="w-16 h-16 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0 border border-slate-100" />

                        <div class="flex-1 min-w-0 pt-1">
                            <h3
                                class="font-bold text-slate-900 text-lg truncate group-hover:text-blue-600 transition-colors">
                                {{ worker.fullName }}
                            </h3>
                            <p
                                class="text-[11px] text-blue-500 uppercase font-bold tracking-wider mt-0.5 truncate bg-blue-50 inline-block px-2 py-0.5 rounded-md">
                                {{ worker.role }}
                            </p>
                        </div>
                    </div>

                    <div class="space-y-3 text-sm text-slate-500 mb-6 flex-grow">
                        <div class="flex items-center gap-2">
                            <span class="text-slate-300">📧</span>
                            <span class="truncate">{{ worker.email }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="text-slate-300">📞</span>
                            <span>{{ worker.phoneNumber }}</span>
                        </div>
                        <div class="flex items-start gap-2">
                            <span class="text-slate-300 mt-0.5">📍</span>
                            <span class="line-clamp-2 leading-tight">{{ worker.address }}</span>
                        </div>
                    </div>

                    <div class="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                        <span v-if="worker.verified"
                            class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-1 rounded-lg">
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {{
                                $t('departments.details.verified') }}
                        </span>
                        <span v-else
                            class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-lg">
                            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span> {{
                                $t('departments.details.unverified') }}
                        </span>

                        <span
                            class="text-xs font-medium text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            {{ $t('departments.details.age', [worker.age]) }}
                        </span>
                    </div>
                </div>
            </div>

            <div v-else style="background-color: rgb(50, 50, 50)"
                class="flex flex-col items-center text-white justify-center py-24 text-center rounded-3xl">
                <div class="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner mb-5">
                    <span class="text-4xl opacity-80">👷</span>
                </div>
                <h3 class="text-xl font-bold">{{ $t('departments.details.emptyWorkers.title') }}</h3>
                <p class="text-sm mt-2 max-w-sm">
                    {{ $t('departments.details.emptyWorkers.subtitle') }}
                </p>
            </div>

        </div>

        <DepartmentModal :isOpen="isDeptModalOpen" :initial-data="department" @close="isDeptModalOpen = false"
            @save="handleSaveDept" />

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

                        <h3 class="text-2xl font-bold text-slate-800 mb-2">{{
                            $t('departments.details.deleteModal.title') }}</h3>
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