<script setup lang="ts">
const { getAllDepartments, createDepartment } = useAdminDepartment()

const isDeptModalOpen = ref(false)
const loading = ref(false)
const departments = ref<any>([])

// --- View State ---
const viewMode = ref<'grid' | 'list'>('grid')

// --- Filtering State ---
const filters = ['all', 'active', 'inactive']
const currentFilter = ref('all') // Use raw keys for initial state to match JSON logic

// Computed property that automatically filters the departments based on the selected tab
const filteredDepartments = computed(() => {
    if (currentFilter.value === 'all') {
        return departments.value
    }

    return departments.value.filter((dept: any) => {
        // Adjust this condition based on how your backend sends status!
        if (typeof dept.status === 'string') {
            return dept.status.toLowerCase() === currentFilter.value.toLowerCase()
        }

        // If it sends a boolean like isActive: true/false:
        if (currentFilter.value === 'active') return dept.isActive === true;
        if (currentFilter.value === 'inactive') return dept.isActive === false;

        return false;
    })
})

// --- Pagination State ---
const currentPage = ref(1)
const pageSize = ref(6)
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
    currentFilter.value = 'all'; // Reset filter to show the new item
    await loadDepartments()

    isDeptModalOpen.value = false
}

onMounted(() => {
    loadDepartments()
})
</script>

<template>
    <div class="min-h-screen bg-white p-10 font-sans">

        <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
            <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
            <span class="mx-1">></span>
            <span class="text-emerald-600 pointer-events-none">{{ $t('nav.departments') }}</span>
        </div>

        <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-3xl font-bold text-slate-900">{{ $t('departments.index.title') }}</h1>
                    <div v-if="totalCount" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ $t('departments.index.count', { count: totalCount }, totalCount) }}
                    </div>
                </div>
                <p class="text-slate-500 text-sm mt-1">{{ $t('departments.index.subtitle') }}</p>
            </div>

            <div class="flex items-center gap-4">
                <button @click="isDeptModalOpen = true"
                    class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 shrink-0">
                    <span class="text-xl">+</span> {{ $t('departments.index.addNew') }}
                </button>
            </div>
        </header>

        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm overflow-x-auto w-full sm:w-auto">
                <button v-for="filter in filters" :key="filter" @click="currentFilter = filter" :class="[
                    'px-5 py-2 rounded-lg text-sm transition-all whitespace-nowrap',
                    currentFilter === filter
                        ? 'bg-primary-50 text-primary-700 font-bold'
                        : 'text-gray-400 font-medium hover:text-gray-600'
                ]">
                    {{ $t('departments.index.filters.' + filter) }}
                </button>
            </div>

            <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm shrink-0">
                <button @click="viewMode = 'grid'" :class="[
                    'p-2 rounded-lg transition-colors',
                    viewMode === 'grid' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'
                ]" title="Grid View">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                </button>
                <button @click="viewMode = 'list'" :class="[
                    'p-2 rounded-lg transition-colors',
                    viewMode === 'list' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'
                ]" title="List View">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </div>
        </div>

        <div v-if="loading"
            :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10' : 'flex flex-col gap-4 mb-10'">
            <v-skeleton-loader v-for="_ in 6" :key="_"
                :type="viewMode === 'grid' ? 'card' : 'list-item-avatar-two-line'" class="rounded-3xl"
                style="background: transparent;"></v-skeleton-loader>
        </div>

        <template v-else-if="departments?.length && !loading">
            <div v-if="viewMode === 'grid'"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10 stagger-grid">

                <DepartmentCard v-for="dept in filteredDepartments" :key="`grid-${dept.id}`" :Department="dept"
                    :id="dept.id" />

                <div v-if="filteredDepartments.length === 0" class="col-span-full py-12 text-center text-slate-500">
                    <span class="text-4xl block mb-3">📭</span>
                    <p class="font-bold text-lg text-slate-700">
                        {{ $t('departments.index.empty.noFilterResults', {
                            filter: $t('departments.index.filters.' + currentFilter)
                        }) }}
                    </p>
                </div>

                <button v-if="currentPage === totalPages && filteredDepartments.length > 0"
                    @click="isDeptModalOpen = true"
                    class="border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-10 bg-white/40 hover:bg-white hover:border-primary-400 transition-all group min-h-[350px]">
                    <div
                        class="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary-50 transition-all shadow-sm">
                        <span class="text-3xl text-slate-300 group-hover:text-primary-500">🏢</span>
                    </div>
                    <h3 class="font-bold text-slate-700 text-lg">{{ $t('departments.index.defineNew') }}</h3>
                    <p class="text-sm text-gray-400 mt-2 max-w-[220px] text-center leading-relaxed">
                        {{ $t('departments.index.defineNewDesc') }}
                    </p>
                </button>
            </div>

            <div v-else class="flex flex-col gap-4 mb-10 stagger-grid">

                <DepartmentListItem v-for="dept in filteredDepartments" :key="`list-${dept.id}`" :Department="dept" />

                <div v-if="filteredDepartments.length === 0"
                    class="py-12 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <span class="text-4xl block mb-3">📭</span>
                    <p class="font-bold text-lg text-slate-700">
                        {{ $t('departments.index.empty.noFilterResults', {
                            filter: $t('departments.index.filters.' +
                        currentFilter) }) }}
                    </p>
                </div>

                <button v-if="currentPage === totalPages && filteredDepartments.length > 0"
                    @click="isDeptModalOpen = true"
                    class="w-full bg-white rounded-2xl p-4 flex items-center justify-center gap-3 border-2 border-dashed border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-300 group">
                    <div
                        class="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                        <span class="text-xl text-slate-400 group-hover:text-primary-600">+</span>
                    </div>
                    <span class="font-bold text-slate-600 group-hover:text-primary-700">{{
                        $t('departments.index.defineNew') }}</span>
                </button>

            </div>
        </template>

        <div v-else
            class="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-dashed border-slate-200 mt-8">
            <div
                class="w-20 h-20 bg-slate-50 shadow-inner rounded-2xl flex items-center justify-center text-4xl mb-5 border border-slate-100">
                🏢
            </div>
            <h3 class="text-xl font-bold text-slate-800">{{ $t('departments.index.empty.title') }}</h3>
            <p class="text-slate-400 text-sm mt-2 max-w-sm">{{ $t('departments.index.empty.subtitle') }}</p>
            <button @click="isDeptModalOpen = true"
                class="mt-6 bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-sm transition-colors">
                {{ $t('departments.index.empty.button') }}
            </button>
        </div>

        <v-pagination v-if="totalPages > 0" v-model="currentPage" :length="totalPages"
            @update:modelValue="loadDepartments" active-color="primary" density="comfortable"></v-pagination>

        <DepartmentModal :isOpen="isDeptModalOpen" @close="isDeptModalOpen = false" @save="handleSaveDept" />

    </div>
</template>

<style scoped>
.stagger-grid>* {
    animation: slideUp 0.4s ease-out forwards;
    opacity: 0;
}

.stagger-grid>*:nth-child(1) {
    animation-delay: 0.05s;
}

.stagger-grid>*:nth-child(2) {
    animation-delay: 0.1s;
}

.stagger-grid>*:nth-child(3) {
    animation-delay: 0.15s;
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