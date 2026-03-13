<template>
    <div class="min-h-screen bg-[#fcfbfa] font-sans flex flex-col w-full">
        <header class="bg-white border-b border-gray-200 px-8 py-6">
            <div class="flex justify-between items-start md:items-center gap-4">
                <div>
                    <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                        <NuxtLink to="/">Home</NuxtLink> <span class="mx-1">></span> <span
                            class="text-emerald-600 pointer-events-none">User
                            Management</span>
                    </div>
                    <h1 class="text-3xl font-black tracking-tight text-gray-900">User Management</h1>
                </div>

                <div class="flex items-center gap-4 w-full md:w-auto">
                    <div class="relative flex-1 md:w-80">
                        <svg class="w-5 h-5 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" placeholder="Search users..."
                            class="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <button class="p-2 text-gray-400 hover:text-emerald-600 relative">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <span
                            class="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                    </button>
                    <img src="https://i.pravatar.cc/150?u=admin"
                        class="w-10 h-10 rounded-full border border-gray-200" />
                </div>
            </div>
        </header>

        <div class="flex flex-1 overflow-hidden">
            <aside class="w-64 bg-white border-r border-gray-200 p-6 block overflow-y-auto">
                <div class="flex justify-between items-center mb-8">
                    <h2 class="font-bold text-gray-900">Filters</h2>
                    <button class="text-xs font-bold text-emerald-600 hover:underline">Clear All</button>
                </div>

                <div v-for="section in filterSections" :key="section.title" class="mb-8">
                    <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">
                        {{ section.title }}
                    </h3>
                    <div class="space-y-3">
                        <label v-for="option in section.options" :key="option"
                            class="flex items-center gap-3 cursor-pointer group">
                            <input type="radio" v-model="selectedFilters" :value="option"
                                class="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500">
                            <span class="text-sm font-medium text-gray-600 group-hover:text-gray-900">
                                {{ option }}
                            </span>
                        </label>
                    </div>
                </div>

                <div class="mb-8">
                    <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Status</h3>
                    <select
                        class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none">
                        <option>All Statuses</option>
                        <option class="text-emerald-700 font-bold">Active</option>
                        <option class="text-red-700 font-bold">Suspended</option>
                    </select>
                </div>
            </aside>

            <main class="flex-1 p-8 overflow-y-auto">
                <div class="flex justify-between items-start md:items-center mb-6 gap-4">
                    <div class="flex items-center gap-3">
                        <h2 class="text-xl font-bold text-gray-900">All Users</h2>
                        <span class="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-bold rounded uppercase">142
                            Total</span>
                    </div>
                    <div class="flex gap-3">
                        <button
                            class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Export
                        </button>

                        <button @click="isAddManagerOpen = true"
                            class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 flex items-center gap-2 shadow-sm shadow-emerald-200">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 4v16m8-8H4" />
                            </svg>
                            Add New Manager
                        </button>

                    </div>
                </div>

                <div class="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="bg-gray-50/50 border-b border-gray-200">
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    User</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Role</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Assigned Area / Dept</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Status</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Last Active</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                </th>
                            </tr>
                        </thead>

                        <tbody class="divide-y divide-gray-100">
                            <tr v-if="loading" v-for="_ in 5">
                                <td colspan="6">
                                    <v-skeleton-loader type="list-item-avatar"></v-skeleton-loader>
                                </td>
                            </tr>
                            <tr v-for="user in users" :key="user.id" v-else
                                class="hover:bg-gray-50/50 transition-colors group">

                                <td class="px-6 py-4">
                                    <div class="flex items-center gap-3">
                                        <img :src="user.avatar"
                                            class="w-10 h-10 rounded-full border border-gray-100 object-cover" />
                                        <div>
                                            <div class="text-sm font-bold text-gray-900 leading-none mb-1">{{ user.name
                                                }}</div>
                                            <div class="text-xs text-gray-400 font-medium">{{ user.email }}</div>
                                        </div>
                                    </div>
                                </td>

                                <td class="px-6 py-4">
                                    <span
                                        :class="['px-2.5 py-1 rounded-md text-[10px] font-bold flex items-center w-max gap-1.5', user.roleColor]">
                                        <span v-if="user.roleIcon" class="w-1.5 h-1.5 rounded-full bg-current"></span>
                                        {{ user.role }}
                                    </span>
                                </td>

                                <td class="px-6 py-4">
                                    <div class="text-sm font-bold text-gray-900 leading-none mb-1">{{ user.Area }}</div>
                                    <div class="text-xs text-gray-400 font-medium">{{ user.dept }}</div>
                                </td>

                                <td class="px-6 py-4">
                                    <span
                                        :class="['px-2.5 py-1 rounded-full text-[10px] font-bold border', user.statusColor]">
                                        {{ user.status }}
                                    </span>
                                </td>

                                <td class="px-6 py-4 text-xs font-bold text-gray-500">
                                    {{ user.lastActive }}
                                </td>

                                <td class="px-6 py-4 text-right relative">

                                    <button @click.stop="toggleMenu(user.id)"
                                        class="text-gray-300 hover:text-gray-600 transition-colors focus:outline-none">
                                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                            <path
                                                d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                        </svg>
                                    </button>

                                    <div v-if="activeMenu === user.id" @click.stop
                                        class="absolute right-8 top-10 w-32 bg-white rounded-lg shadow-lg border border-gray-100 z-50 overflow-hidden">

                                        <button @click="handleVerification(user)"
                                            class="w-full text-left px-4 py-2.5 text-sm font-medium transition-colors hover:bg-gray-50 text-gray-700">
                                            {{ user.status === 'Verified' ? 'Unverify' : 'Verify' }}
                                        </button>

                                        <button @click="handleDelete(user.id)"
                                            class="w-full text-left px-4 py-2.5 text-sm font-medium transition-colors hover:bg-red-50 text-red-600 border-t border-gray-100">
                                            Delete
                                        </button>
                                    </div>

                                </td>
                            </tr>
                        </tbody>

                    </table>


                    <div class="px-6 py-4 border-t border-gray-200 bg-gray-50/50 flex justify-between items-center">
                        <span class="text-xs font-bold text-gray-400">Showing 1 to 5 of 142 results</span>
                        <div class="flex gap-1">
                            <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1" :class="[
                                'w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white transition-colors',
                                currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'
                            ]">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>

                            <template v-for="(page, index) in visiblePages" :key="index">
                                <span v-if="page === '...'"
                                    class="px-1 flex items-end justify-center text-gray-400 pb-1">
                                    ...
                                </span>

                                <button v-else @click="goToPage(page)" :class="[
                                    'w-8 h-8 flex items-center justify-center rounded text-xs font-bold transition-all',
                                    currentPage === page
                                        ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-200 border border-emerald-600'
                                        : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                                ]">
                                    {{ page }}
                                </button>
                            </template>

                            <button @click="goToPage(currentPage + 1)" :disabled="currentPage === totalPages" :class="[
                                'w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white transition-colors',
                                currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'
                            ]">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
        <Teleport to="body">
            <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition duration-150 ease-in"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="isAddManagerOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" @click="isAddManagerOpen = false">
                    </div>

                    <div
                        class="relative bg-white w-full max-w-2xl rounded-[24px] shadow-2xl shadow-emerald-900/10 overflow-hidden animate-in zoom-in-95 duration-200">
                        <button @click="isAddManagerOpen = false"
                            class="absolute right-6 top-6 text-gray-400 hover:text-gray-600 transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        <div class="p-10">
                            <h2 class="text-2xl font-black text-gray-900 mb-1">Add New Manager</h2>
                            <p class="text-sm font-medium text-gray-500 mb-8">Fill in the details to invite a new
                                administrator.</p>

                            <form @submit.prevent class="space-y-6">
                                <div class="grid grid-cols-2 gap-6">
                                    <div class="space-y-2">
                                        <label class="text-sm font-black  uppercase tracking-widest">Full
                                            Name</label>
                                        <input type="text" placeholder="e.g. Sarah Connor"
                                            class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                                    </div>
                                    <div class="space-y-2">
                                        <label class="text-sm font-black uppercase tracking-widest">Email
                                            Address</label>
                                        <input type="email" placeholder="e.g. sarah@cityfix.com"
                                            class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                                    </div>
                                </div>

                                <div class="space-y-2">
                                    <label class="text-sm font-black uppercase tracking-widest">Role</label>
                                    <select
                                        class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-700 focus:ring-2 focus:ring-emerald-500 outline-none appearance-none cursor-pointer">
                                        <option selected disabled>Select a role...</option>
                                        <option>Area Manager</option>
                                        <option>Department Lead</option>
                                    </select>
                                </div>

                                <div class="grid grid-cols-2 gap-6">
                                    <div class="space-y-2">
                                        <label class="text-sm font-black uppercase tracking-widest">Assign
                                            Area</label>
                                        <input type="text" placeholder="Search city or district..."
                                            class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                    <div class="space-y-2">
                                        <label class="text-sm font-black uppercase tracking-widest">Assign
                                            Department</label>
                                        <input type="text" placeholder="e.g. Sanitation, Roads..."
                                            class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                </div>

                                <div class="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex gap-4">
                                    <div class="bg-emerald-500 p-1.5 rounded-full h-fit mt-0.5">
                                        <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor"
                                            viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 class="text-xs font-black text-emerald-900 uppercase tracking-wider mb-1">
                                            Permissions Preview</h4>
                                        <p class="text-xs font-medium text-emerald-700 leading-relaxed">
                                            Based on the selected role, this user will have <span
                                                class="font-black underline">read-write access</span> to all reported
                                            issues within their assigned Area.
                                        </p>
                                    </div>
                                </div>

                                <div class="pt-6 border-t border-gray-100 flex items-center justify-between gap-6">
                                    <label class="flex items-center gap-4 cursor-pointer">
                                        <div @click="instantActivation = !instantActivation"
                                            class="w-12 h-6 rounded-full transition-colors duration-200 relative p-1"
                                            :class="instantActivation ? 'bg-emerald-600' : 'bg-gray-200'">
                                            <div class="w-4 h-4 bg-white rounded-full transition-transform duration-200 shadow-sm"
                                                :class="instantActivation ? 'translate-x-6' : 'translate-x-0'"></div>
                                        </div>
                                        <div>
                                            <div class="text-sm font-bold text-gray-900 leading-none mb-1">Instant
                                                Activation</div>
                                            <div class="text-sm font-medium text-gray-400 uppercase tracking-widest">
                                                Send welcome email immediately</div>
                                        </div>
                                    </label>

                                    <div class="flex gap-3 w-full md:w-auto">

                                        <button
                                            class="flex-1 md:flex-none px-8 py-3 bg-emerald-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all">Create
                                            Manager</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </Transition>
        </Teleport>

        <v-snackbar v-model="snackbar" :color="snackbarColor" location="top" timeout="3000">
            {{ snackbarText }}
            <template #actions>
                <v-btn variant="text" icon="mdi-close" @click="snackbar = false" />
            </template>
        </v-snackbar>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
    ssr: false
})

const { getUsers, deactivateUser, reactivateUser, deleteUserById } = useAdminUsers()

const isAddManagerOpen = ref(false) // Toggle state
const instantActivation = ref(true) // Toggle switch state
const selectedFilters = ref('Citizens')

const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const filterSections = [
    { title: 'Role', options: ['Citizens', 'Workers', 'Managers'] },
    { title: 'Area', options: ['Downtown', 'North District', 'South District', 'West End'] },
    { title: 'Department', options: ['Infrastructure', 'Sanitation', 'Parks & Rec'] }
]

const users = ref<any[]>([])
const loading = ref(false)

// Pagenation
const currentPage = ref(1)
const pageSize = ref(5)
const totalPages = ref(7)

const visiblePages = computed(() => {
    const current = currentPage.value;
    const total = totalPages.value;

    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    if (current <= 3) {
        return [1, 2, 3, 4, '...', total];
    }

    if (current >= total - 2) {
        return [1, '...', total - 3, total - 2, total - 1, total];
    }

    return [1, '...', current - 1, current, current + 1, '...', total];
})

const goToPage = (page: any) => {
    if (page !== '...' && page >= 1 && page <= totalPages.value) {
        currentPage.value = page

        fetchUsers()
    }
}
////////////////////

// Active Menu
const activeMenu = ref<string | number | null>(null)

const toggleMenu = (userId: string | number) => {
    activeMenu.value = activeMenu.value === userId ? null : userId
}

const closeMenu = () => {
    activeMenu.value = null
}

const handleVerification = async (user: any) => {
    activeMenu.value = null

    const isCurrentlyVerified = user.status === "Verified"

    const deactivate = await deactivateUser(user.id)
    const reactivate = await reactivateUser(user.id)

    isCurrentlyVerified ? deactivate : reactivate

    user.status = isCurrentlyVerified ? "Unverified" : "Verified"
    user.statusColor = isCurrentlyVerified
        ? "border-yellow-200 text-yellow-700 bg-yellow-50"
        : "border-emerald-200 text-emerald-700 bg-emerald-50"
}

const handleDelete = async (userId: string | number) => {
    activeMenu.value = null

    const res = await deleteUserById(userId)

    if (!res.success) {
        snackbarText.value = 'Faild to delete user'
        snackbarColor.value = 'error'
        snackbar.value = true

        return
    }

    snackbarText.value = 'User deleted successfully'
    snackbarColor.value = 'success'
    snackbar.value = true
    users.value = users.value.filter((u: any) => u.id !== userId)
}

// Get Users
onMounted(async () => {
    document.addEventListener('click', closeMenu)
    await fetchUsers()
})

onUnmounted(() => {
    document.removeEventListener('click', closeMenu)
})

watch(selectedFilters, async () => {
    currentPage.value = 1
    await fetchUsers()
})

const fetchUsers = async () => {
    loading.value = true

    const res = await getUsers(selectedFilters.value.toLocaleLowerCase(), currentPage.value, pageSize.value)
    console.log(res.users)

    if (res.success) {
        users.value = res.users?.map((u: any) => ({
            id: u.userId,
            name: u.fullName,
            email: u.email,
            avatar: u.profileImage || `/images/users.png`,
            role: u.role,
            roleColor: "bg-gray-100 text-gray-700",
            roleIcon: false,

            Area: u.address || "-",
            dept: "-",

            status: u.verified ? "Verified" : "Unverified",
            statusColor: u.verified
                ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                : "border-yellow-200 text-yellow-700 bg-yellow-50",

            lastActive: u.reports?.length
                ? new Date(u.reports[0].createdAt).toLocaleDateString()
                : "No activity"
        }))
    }

    loading.value = false
}

</script>