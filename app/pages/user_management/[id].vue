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
    const isCurrentlyVerified = user.value.verified;

    // Call the correct API based on current status
    const res = isCurrentlyVerified
        ? await deactivateUser(user.value.userId)
        : await reactivateUser(user.value.userId);

    if (res.success) {
        // Update the UI immediately without reloading
        user.value.verified = !isCurrentlyVerified;
    } else {
        console.error("Failed to update status", res.err);
        alert("Failed to update user status.");
    }

    isUpdating.value = false;
};

const deleteUser = async () => {
    if (!user.value) return;

    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        isUpdating.value = true;

        const res = await deleteUserById(user.value.userId);

        if (res.success) {
            // Redirect back to the users list after successful deletion
            router.push('/users'); // Change this to your actual users list route if different
        } else {
            console.error("Failed to delete user", res.err);
            alert("Cannot delete this user because they have linked data (like reports) in the system. Please deactivate them instead.");
            isUpdating.value = false; // Only stop loading if it failed
        }
    }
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
</script>

<template>
    <div class="min-h-screen bg-[#fcfcfc] p-6 lg:p-10 font-sans">

        <div class="mb-8 flex items-center gap-4">
            <button @click="$router.back()"
                class="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-500">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
            </button>
            <div>
                <h1 class="text-2xl font-bold text-slate-900">User Profile</h1>
                <p class="text-sm text-gray-500">View user details and history.</p>
            </div>
        </div>

        <div v-if="loading">
            <v-skeleton-loader type="card" style="background: transparent;"></v-skeleton-loader>
        </div>

        <div v-else-if="!user" class="bg-[#1e293b] rounded-2xl p-10 text-center text-white shadow-sm">
            <span class="text-4xl mb-4 block">🔍</span>
            <h3 class="text-lg font-bold">User Not Found</h3>
            <p class="mt-1">The user you are looking for does not exist or could not be loaded.</p>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div class="lg:col-span-1 space-y-6">
                <div
                    class="bg-[#1e293b] text-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col items-center text-center">
                    <img :src="user.profileImage || '/images/users.png'"
                        class="w-24 h-24 rounded-full border-4 border-gray-50 object-cover mb-4" alt="Profile" />

                    <h2 class="text-xl font-bold uppercase">{{ user.fullName }}</h2>
                    <p class="text-sm mb-4">{{ user.email }}</p>

                    <div class="flex gap-2 mb-6">
                        <span class="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-md">
                            {{ user.role }}
                        </span>
                        <span :class="[
                            'px-3 py-1 text-xs font-bold rounded-md border',
                            user.verified ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                        ]">
                            {{ user.verified ? 'Verified' : 'Unverified' }}
                        </span>
                    </div>

                    <div class="w-full grid grid-cols-2 gap-3 pt-6 border-t border-slate-700">
                        <button @click="toggleStatus" :disabled="isUpdating"
                            class="w-full py-2 px-3 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                            :class="user.verified ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'">
                            {{ user.verified ? 'Deactivate' : 'Reactivate' }}
                        </button>

                        <button @click="deleteUser" :disabled="isUpdating"
                            class="w-full py-2 px-3 bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white rounded-lg text-sm font-bold transition-all disabled:opacity-50">
                            Delete User
                        </button>
                    </div>
                </div>

                <div class="bg-[#1e293b] text-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                    <h3 class="font-bold mb-4 pb-4 border-b border-gray-50">Personal Details</h3>
                    <div class="space-y-4">
                        <div>
                            <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">Phone Number</p>
                            <p class="text-sm font-medium">{{ user.phoneNumber || 'N/A' }}</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">National ID</p>
                            <p class="text-sm font-medium">{{ user.nationalId || 'N/A' }}</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">Address</p>
                            <p class="text-sm font-medium">{{ user.address || 'N/A' }}</p>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">DOB</p>
                                <p class="text-sm font-medium">{{ user.dateOfBirth || 'N/A' }}</p>
                            </div>
                            <div>
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">Age</p>
                                <p class="text-sm font-medium">{{ user.age || 'N/A' }}</p>
                            </div>
                        </div>

                        <div v-if="user.departmentId || user.areaId || user.role === 'Manager'"
                            class="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50 bg-[#1e293b]">
                            <div v-if="user.departmentId">
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">Worker Dept ID</p>
                                <p class="text-sm font-bold text-primary-600">#{{ user.departmentId }}</p>
                            </div>
                            <div v-if="user.areaId">
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">Worker Area ID</p>
                                <p class="text-sm font-bold text-primary-600">#{{ user.areaId }}</p>
                            </div>
                            <div v-if="user.role === 'Manager' && user.managedAreaId !== undefined">
                                <p class="text-xs text-gray-400 font-bold uppercase tracking-wider">Managed Area ID</p>
                                <p class="text-sm font-bold text-primary-600">#{{ user.managedAreaId }}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-2">
                <div v-if="user.role === 'Manager'"
                    class="bg-[#1e293b] text-white rounded-2xl p-6 border border-gray-100 shadow-sm min-h-full">
                    <div class="flex justify-between items-center mb-6 pb-4 border-b border-gray-50">
                        <h3 class="font-bold text-lg">Managed Departments</h3>
                        <span class="bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1 rounded-full">
                            {{ user.areaDepartments?.length || 0 }} Departments
                        </span>
                    </div>

                    <div v-if="!user.areaDepartments || user.areaDepartments.length === 0"
                        class="text-center py-10 text-gray-400">
                        This manager is not assigned to oversee any departments.
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div v-for="(dept, index) in user.areaDepartments" :key="index"
                            class="border-2 border-white rounded-xl p-4 hover:shadow-md transition-shadow group">

                            <div class="flex justify-between items-start mb-3">
                                <span
                                    :class="['text-[10px] font-bold px-2 py-1 rounded-md border uppercase', dept.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-700 border-gray-200']">
                                    {{ dept.status }}
                                </span>
                                <span class="text-xs text-gray-400 font-medium">Area #{{ dept.areaId }}</span>
                            </div>

                            <h4 class="font-bold text-base mb-1">{{ dept.departmentName }}</h4>
                            <p class="text-sm text-gray-500 mb-4">{{ dept.areaName }}</p>

                            <div class="pt-3 border-t border-gray-50 flex items-center justify-between">
                                <span class="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded">
                                    👷 {{ dept.workers?.length || 0 }} Workers
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else class="bg-[#1e293b] text-white rounded-2xl p-6 border border-gray-100 shadow-sm min-h-full">
                    <div class="flex justify-between items-center mb-6 pb-4 border-b border-gray-50">
                        <h3 class="font-bold text-lg">{{ reportsTitle }}</h3>
                        <span class="bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1 rounded-full">
                            {{ userReports.length }} Total
                        </span>
                    </div>

                    <div v-if="userReports.length === 0" class="text-center py-10 text-gray-400">
                        No reports found for this user.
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

                            <h4 class="font-bold text-sm mb-1 truncate">{{ report.title || 'Untitled Report' }}</h4>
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
    </div>
</template>