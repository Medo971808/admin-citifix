<script setup lang="ts">
const route = useRoute();
const router = useRouter(); // ADDED
const { getUsers, deleteUserById, deactivateUser, reactivateUser } = useAdminUsers(); // ADDED missing functions

const userId = route.params.id as string;
const user = ref<any>(null);
const loading = ref(true);
const isUpdating = ref(false); // ADDED: to show loading state on buttons

const fetchUserDetails = async () => {
    loading.value = true;

    const rolesToSearch = ['citizens', 'workers', 'managers'];

    for (const role of rolesToSearch) {
        const res = await getUsers(role, 1, 50);

        if (res.success && res.users) {
            const foundUser = res.users.find((u: any) => u.userId === userId);

            if (foundUser) {
                user.value = foundUser;
                break;
            }
        }
    }

    loading.value = false;
};

// --- ADDED: Action Handlers ---

const toggleStatus = async () => {
    if (!user.value) return;

    isUpdating.value = true;
    const isCurrentlyActive = user.value.isActive;

    console.log(user.value)

    const res = isCurrentlyActive
        ? await deactivateUser(user.value.userId)
        : await reactivateUser(user.value.userId);

    if (res.success) {
        // Update the UI immediately without reloading
        user.value.isActive = !isCurrentlyActive;
    } else {
        console.error("Failed to update status", res.err);
        alert("Failed to update user status.");
    }

    isUpdating.value = false;
};

// ------------------------------

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const userReports = computed(() => {
    if (!user.value) return [];
    return user.value.reports || user.value.assignedReports || [];
});

const reportsTitle = computed(() => {
    if (user.value?.role === 'Citizen') return 'Reports';
    if (user.value?.role === 'Worker') return 'Assigned Reports';
    return 'Reports';
});

onMounted(() => {
    fetchUserDetails();
});

// Delete User
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

const promptDeleteUser = () => {
    isDeleteModalOpen.value = true;
};

const executeDeleteUser = async () => {
    isDeleting.value = true;
    const res = await deleteUserById(user.value.userId) as any

    if (res === 'User deleted successfully.') {
        router.push('/user_management')
    } else {
        alert("Failed to delete User.")
        isDeleting.value = false
        isDeleteModalOpen.value = false
    }
};
</script>

<template>
    <div class="min-h-screen bg-[#fcfcfc] p-6 lg:p-10 font-sans">

        <div>
            <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink> <span class="mx-1">></span>
                <NuxtLink to="/user_management">{{ $t('users.title') }}</NuxtLink> <span class="mx-1">></span>
                <span class="text-emerald-600 pointer-events-none">{{ user?.fullName }}</span>
            </div>
        </div>

        <div class="mb-8 flex items-center gap-4">
            <button @click="$router.back()"
                class="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-500">
                <svg class="w-5 h-5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
            </button>
            <div>
                <h1 class="text-2xl font-bold text-slate-900">{{ $t('users.details.profileTitle') }}</h1>
                <p class="text-sm text-gray-500">{{ $t('users.details.profileSubtitle') }}</p>
            </div>
        </div>

        <div v-if="loading">
            <v-skeleton-loader type="card" style="background: transparent;"></v-skeleton-loader>
        </div>

        <div v-else-if="!user" class="rounded-2xl p-10 text-center text-white shadow-sm"
            style="background-color: rgb(50, 50, 50)">
            <span class="text-4xl mb-4 block">🔍</span>
            <h3 class="text-lg font-bold">{{ $t('users.details.notFoundTitle') }}</h3>
            <p class="mt-1">{{ $t('users.details.notFoundDesc') }}</p>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div class="lg:col-span-1 space-y-6">
                <div style="background-color: rgb(50, 50, 50)"
                    class="text-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col items-center text-center">
                    <img :src="user.profileImage || '/images/users.png'"
                        class="w-24 h-24 rounded-full border-4 border-gray-50 object-cover mb-4" alt="Profile" />

                    <h2 class="text-xl font-bold uppercase">{{ user.fullName }}</h2>
                    <p class="text-sm mb-4">{{ user.email }}</p>

                    <div class="flex gap-2 mb-6">
                        <span class="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-md">
                            {{ $t('users.filterOptions.' + user.role.toLowerCase() + 's') }}
                        </span>
                        <span :class="[
                            'px-3 py-1 text-xs font-bold rounded-md border',
                            user.verified ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                        ]">
                            {{ user.verified ? $t('users.verified') : $t('users.unverified') }}
                        </span>
                    </div>

                    <div class="w-full grid grid-cols-2 gap-3 pt-6 border-t border-slate-700">
                        <button @click="toggleStatus" :disabled="isUpdating"
                            class="w-full py-2 px-3 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                            :class="user.isActive ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'">
                            {{ user.isActive ? $t('users.details.deactivate') : $t('users.details.reactivate') }}
                        </button>

                        <button @click="promptDeleteUser" :disabled="isUpdating"
                            class="w-full py-2 px-3 bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white rounded-lg text-sm font-bold transition-all disabled:opacity-50">
                            {{ $t('users.details.deleteUser') }}
                        </button>
                    </div>
                </div>

                <div class="text-white rounded-2xl p-6 border border-gray-100 shadow-sm"
                    style="background-color: rgb(50, 50, 50)">
                    <h3 class="font-bold mb-4 pb-4 border-b border-gray-50">{{ $t('users.details.personalDetails') }}
                    </h3>
                    <div class="space-y-4">
                        <div>
                            <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                $t('users.details.phoneNumber') }}</p>
                            <p class="text-sm font-medium">{{ user.phoneNumber || $t('users.details.na') }}</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                $t('users.details.nationalId') }}</p>
                            <p class="text-sm font-medium">{{ user.nationalId || $t('users.details.na') }}</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                $t('users.details.address') }}</p>
                            <p class="text-sm font-medium">{{ user.address || $t('users.details.na') }}</p>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                    $t('users.details.dob') }}</p>
                                <p class="text-sm font-medium">{{ user.dateOfBirth || $t('users.details.na') }}</p>
                            </div>
                            <div>
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                    $t('users.details.age') }}</p>
                                <p class="text-sm font-medium">{{ user.age || $t('users.details.na') }}</p>
                            </div>
                        </div>

                        <div v-if="user.departmentId || user.areaId || user.role === 'Manager'"
                            class="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50"
                            style="background-color: rgb(50, 50, 50)">
                            <div v-if="user.departmentId">
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                    $t('users.details.workerDeptId') }}</p>
                                <p class="text-sm font-bold text-primary-600">#{{ user.departmentId }}</p>
                            </div>
                            <div v-if="user.areaId">
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                    $t('users.details.workerAreaId') }}</p>
                                <p class="text-sm font-bold text-primary-600">#{{ user.areaId }}</p>
                            </div>
                            <div v-if="user.role === 'Manager' && user.managedAreaId !== undefined">
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{
                                    $t('users.details.managerArea') }}</p>
                                <p class="text-sm font-bold text-primary-600">
                                    {{ user.managedAreaName || (user.areaDepartments && user.areaDepartments[0] ?
                                        user.areaDepartments[0].areaName : $t('users.details.areaPrefix',
                                            [user.managedAreaId])) }}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-2">
                <div v-if="user.role === 'Manager'"
                    class="text-white rounded-2xl p-6 border border-gray-100 shadow-sm min-h-full"
                    style="background-color: rgb(50, 50, 50)">
                    <div class="flex justify-between items-center mb-6 pb-4 border-b border-gray-50">
                        <h3 class="font-bold text-lg">{{ $t('users.details.managedDepts') }}</h3>
                        <span class="bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1 rounded-full">
                            {{ $t('users.details.departmentsCount', { count: user.areaDepartments?.length || 0 }) }}
                        </span>
                    </div>

                    <div v-if="!user.areaDepartments || user.areaDepartments.length === 0"
                        class="text-center py-10 text-gray-400">
                        {{ $t('users.details.noManagedDepts') }}
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div v-for="(dept, index) in user.areaDepartments" :key="index"
                            class="border-2 border-white rounded-xl p-4 hover:shadow-md transition-shadow group">

                            <div class="flex justify-between items-start mb-3">
                                <span
                                    :class="['text-[10px] font-bold px-2 py-1 rounded-md border uppercase', dept.status === 'Active' ? 'bg-primary-500 text-white' : 'bg-red-500 text-white']">
                                    {{ dept.status }}
                                </span>
                                <span class="text-xs text-gray-400 font-medium">{{ $t('users.details.areaPrefix',
                                    [dept.areaId]) }}</span>
                            </div>

                            <h4 class="font-bold text-base mb-1">{{ dept.departmentName || `Department Id:
                                ${dept.departmentId}` }}</h4>
                            <p class="text-sm text-gray-500 mb-4">{{ dept.areaName || `Area Id: ${dept.areaId}` }}</p>

                            <div class="pt-3 border-t border-gray-50 flex items-center justify-between">
                                <span class="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded">
                                    👷 {{ $t('users.details.workersCount', { count: dept.workers?.length || 0 }) }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else class="text-white rounded-2xl p-6 border border-gray-100 shadow-sm min-h-full"
                    style="background-color: rgb(50, 50, 50)">
                    <div class="flex justify-between items-center mb-6 pb-4 border-b border-gray-50">
                        <h3 class="font-bold text-lg">{{ reportsTitle === 'Reports' ? $t('users.details.reports') :
                            $t('users.details.assignedReports') }}</h3>
                        <span class="bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1 rounded-full">
                            {{ $t('users.details.totalReports', { count: userReports.length }) }}
                        </span>
                    </div>

                    <div v-if="userReports.length === 0" class="text-center py-10 text-gray-400">
                        {{ $t('users.details.noReports') }}
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div v-for="report in userReports" :key="report.id"
                            class="border-2 border-white rounded-xl p-4 hover:shadow-md transition-shadow group cursor-pointer"
                            @click="$router.push(`/reports/${report.id}`)">

                            <div class="flex justify-between items-start mb-3">
                                <span
                                    class="text-xs font-bold px-2 py-1 rounded-md bg-yellow-50 text-yellow-700 border border-yellow-200">
                                    {{ report.status }}
                                </span>
                                <span class="text-[10px] text-gray-400 font-medium">{{ formatDate(report.createdAt)
                                    }}</span>
                            </div>

                            <h4 class="font-bold text-sm mb-1 truncate">{{ report.title ||
                                $t('users.details.untitledReport') }}</h4>
                            <p class="text-xs text-gray-500 line-clamp-2 mb-4">{{ report.description }}</p>

                            <div v-if="report.imagesUrls?.length" class="flex gap-2">
                                <img v-for="(img, index) in report.imagesUrls.slice(0, 3)" :key="index" :src="img"
                                    class="w-10 h-10 rounded-lg object-cover border border-gray-200" />
                                <div v-if="report.imagesUrls.length > 3"
                                    class="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-xs font-bold text-gray-500 border border-gray-200">
                                    +{{ report.imagesUrls.length - 3 }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>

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

                        <h3 class="text-2xl font-bold text-slate-800 mb-2">{{ $t('users.details.deleteModal.title') }}
                        </h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-8">
                            {{ $t('users.details.deleteModal.warning') }} <strong class="text-slate-700">{{
                                user.fullName }}</strong>{{ $t('users.details.deleteModal.consequence') }}
                        </p>

                        <div class="flex items-center gap-3 w-full">
                            <button @click="isDeleteModalOpen = false" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">
                                {{ $t('common.cancel') }}
                            </button>
                            <button @click="executeDeleteUser" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                                <span v-if="isDeleting"
                                    class="w-4 h-4 border-2 border-red-200 border-t-white rounded-full animate-spin"></span>
                                {{ isDeleting ? $t('users.details.deleteModal.deleting') :
                                    $t('users.details.deleteModal.confirm') }}
                            </button>
                        </div>
                    </div>

                </div>
            </Transition>
        </Teleport>
    </div>
</template>