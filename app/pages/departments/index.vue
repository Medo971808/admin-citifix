<script setup lang="ts">
const { getAllDepartments, createDepartment } = useAdminDepartment()

const isDeptModalOpen = ref(false)
const loading = ref(false)
const departments = ref<any>([])

// --- Pagination State ---
const currentPage = ref(1)
const pageSize = ref(5)
const totalPages = ref(1)
const totalCount = ref(0)

// --- Pagination Logic ---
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

const goToPage = async (page: any) => {
    if (page !== '...' && page >= 1 && page <= totalPages.value) {
        currentPage.value = page
        await loadDepartments() // Fetch new page data
    }
}

// --- Data Fetching ---
const loadDepartments = async () => {
    loading.value = true

    // Pass pagination variables to your API call
    const res = await getAllDepartments(currentPage.value, pageSize.value)

    if (res.success) {
        departments.value = res.departments
        totalPages.value = res.totalPages || 1
        totalCount.value = res.totalCount || 0
    } else {
        console.error("Failed to load departments", res.err)
    }

    loading.value = false
}

const handleSaveDept = async (data: { name: string; description: string }) => {
    await createDepartment(data)

    // Jump to page 1 to see the newly created department
    currentPage.value = 1
    await loadDepartments()

    isDeptModalOpen.value = false
}

onMounted(() => {
    loadDepartments()
})
</script>

<template>
    <div class="min-h-screen bg-[#f7f9f8] p-10 font-sans">

        <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-3xl font-bold text-slate-900">Department Management</h1>
                    <div
                        class="bg-slate-800 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ totalCount }} Departments
                    </div>
                </div>
                <p class="text-slate-500 text-sm mt-1">Manage and monitor all administrative departments.</p>
            </div>
            <button @click="isDeptModalOpen = true"
                class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 shrink-0">
                <span class="text-xl">+</span> Add New Department
            </button>
        </header>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" v-if="loading">
            <v-skeleton-loader type="card" v-for="_ in 6" :key="_" class="rounded-3xl" style="background: transparent;"></v-skeleton-loader>
        </div>

        <template v-else-if="departments?.length">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
                <DepartmentCard v-for="dept in departments" :key="dept.id" :Department="dept" :id="dept.id" />

                <button @click="isDeptModalOpen = true"
                    class="border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-10 bg-white/40 hover:bg-white hover:border-primary-400 transition-all group min-h-[350px]">
                    <div
                        class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary-50 transition-all shadow-sm">
                        <span class="text-3xl text-slate-300 group-hover:text-primary-500">🏢</span>
                    </div>
                    <h3 class="font-bold text-slate-700 text-lg">Define New Department</h3>
                    <p class="text-sm text-slate-400 mt-2 max-w-[220px] text-center leading-relaxed">
                        Create and configure a new administrative department.
                    </p>
                </button>
            </div>

            <div v-if="totalPages > 1" class="flex justify-center items-center gap-1.5 mt-8">
                <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1" :class="[
                    'w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white transition-colors',
                    currentPage === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                ]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                <template v-for="(page, index) in visiblePages" :key="index">
                    <span v-if="page === '...'"
                        class="px-2 flex items-end justify-center text-slate-400 pb-1 font-bold">
                        ...
                    </span>

                    <button v-else @click="goToPage(page)" :class="[
                        'w-9 h-9 flex items-center justify-center rounded-lg text-sm font-bold transition-all',
                        currentPage === page
                            ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20 border border-primary-600'
                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                    ]">
                        {{ page }}
                    </button>
                </template>

                <button @click="goToPage(currentPage + 1)" :disabled="currentPage === totalPages" :class="[
                    'w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white transition-colors',
                    currentPage === totalPages ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                ]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
        </template>

        <div v-else
            class="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-dashed border-slate-200 mt-8">
            <div
                class="w-20 h-20 bg-slate-50 shadow-inner rounded-2xl flex items-center justify-center text-4xl mb-5 border border-slate-100">
                🏢</div>
            <h3 class="text-xl font-bold text-slate-800">No Departments Yet</h3>
            <p class="text-slate-400 text-sm mt-2 max-w-sm">Start by creating your first department to organize your
                resources.
            </p>
            <button @click="isDeptModalOpen = true"
                class="mt-6 bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-sm transition-colors">
                Create Department
            </button>
        </div>

        <DepartmentModal :isOpen="isDeptModalOpen" @close="isDeptModalOpen = false" @save="handleSaveDept" />

    </div>
</template>