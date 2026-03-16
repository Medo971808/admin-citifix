<script setup lang="ts">
const { getAllDepartments, createDepartment } = useAdminDepartment()

const isDeptModalOpen = ref(false)
const loading = ref(false)
const departments = ref<any>([])

// --- Filtering State ---
const filters = ['All Departments', 'Active', 'Inactive']
const currentFilter = ref('All Departments')

// Computed property that automatically filters the departments based on the selected tab
const filteredDepartments = computed(() => {
    if (currentFilter.value === 'All Departments') {
        return departments.value
    }

    return departments.value.filter((dept: any) => {
        // Adjust this condition based on how your backend sends status!
        if (typeof dept.status === 'string') {
            return dept.status.toLowerCase() === currentFilter.value.toLowerCase()
        }

        // If it sends a boolean like isActive: true/false:
        if (currentFilter.value === 'Active') return dept.isActive === true;
        if (currentFilter.value === 'Inactive') return dept.isActive === false;

        return false;
    })
})

// --- Pagination State ---
const currentPage = ref(1)
const pageSize = ref(5)
const totalPages = ref(0)
const totalCount = ref(0)

// --- Data Fetching ---
const loadDepartments = async () => {
    loading.value = true

    // Pass pagination variables to your API call
    const res = await getAllDepartments(currentPage.value, pageSize.value)

    if (res.success) {
        departments.value = res.departments
        totalPages.value = res.totalPages || 0
        totalCount.value = res.totalCount || 0
    } else {
        console.error("Failed to load departments", res.err)
    }

    loading.value = false
}

// Watch for filter changes to reset pagination (if filtering via API)
watch(currentFilter, () => {
    currentPage.value = 1
    loadDepartments()
})

const handleSaveDept = async (data: { name: string; description: string }) => {
    await createDepartment(data)

    // Jump to page 1 to see the newly created department
    currentPage.value = 1
    currentFilter.value = 'All Departments'; // Reset filter to show the new item
    await loadDepartments()

    isDeptModalOpen.value = false
}

onMounted(() => {
    loadDepartments()
})
</script>

<template>
    <div class="min-h-screen bg-white p-10 font-sans">

        <div>
            <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                <NuxtLink to="/">Home</NuxtLink> <span class="mx-1">></span>
                <span class="text-emerald-600 pointer-events-none">Departments</span>
            </div>
        </div>

        <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-3xl font-bold text-slate-900">Department Management</h1>
                    <div v-if="totalCount" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ totalCount > 1 ? `${totalCount} Departments` : '1 Department' }}
                    </div>
                </div>
                <p class="text-slate-500 text-sm mt-1">Manage and monitor all administrative departments.</p>
            </div>

            <div class="flex items-center gap-4">
                <button @click="isDeptModalOpen = true"
                    class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 shrink-0">
                    <span class="text-xl">+</span> Add New Department
                </button>
            </div>
        </header>

        <div class="flex items-center justify-between mb-10">
            <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
                <button v-for="filter in filters" :key="filter" @click="currentFilter = filter" :class="[
                    'px-5 py-2 rounded-lg text-sm transition-all whitespace-nowrap',
                    currentFilter === filter
                        ? 'bg-primary-50 text-primary-700 font-bold'
                        : 'text-gray-400 font-medium hover:text-gray-600'
                ]">
                    {{ filter }}
                </button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10" v-if="loading">
            <v-skeleton-loader type="card" v-for="_ in 6" :key="_" class="rounded-3xl"
                style="background: transparent;"></v-skeleton-loader>
        </div>

        <template v-else-if="departments?.length && !loading">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">

                <DepartmentCard v-for="dept in filteredDepartments" :key="dept.id" :Department="dept" :id="dept.id" />

                <div v-if="filteredDepartments.length === 0" class="col-span-full py-12 text-center text-slate-500">
                    <span class="text-4xl block mb-3">📭</span>
                    <p class="font-bold text-lg text-slate-700">No {{ currentFilter.toLowerCase() }} found.</p>
                </div>

                <button v-if="filteredDepartments.length > 0" @click="isDeptModalOpen = true"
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
        </template>

        <div v-else
            class="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-dashed border-slate-200 mt-8">
            <div
                class="w-20 h-20 bg-slate-50 shadow-inner rounded-2xl flex items-center justify-center text-4xl mb-5 border border-slate-100">
                🏢
            </div>
            <h3 class="text-xl font-bold text-slate-800">No Departments Yet</h3>
            <p class="text-slate-400 text-sm mt-2 max-w-sm">Start by creating your first department to organize your
                resources.
            </p>
            <button @click="isDeptModalOpen = true"
                class="mt-6 bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-sm transition-colors">
                Create Department
            </button>
        </div>

        <v-pagination v-if="totalPages > 0" v-model="currentPage" :length="totalPages"
            @update:modelValue="loadDepartments" active-color="primary" density="comfortable"></v-pagination>

        <DepartmentModal :isOpen="isDeptModalOpen" @close="isDeptModalOpen = false" @save="handleSaveDept" />

    </div>
</template>

<style scoped>
.grid>* {
    animation: slideUp 0.4s ease-out forwards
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