<script setup lang="ts">
const { getAllReports } = useAdminReports()

const loading = ref(false)
const reports = ref<any>([])

// --- View State ---
const viewMode = ref<'grid' | 'list'>('grid')

// --- Filtering State ---
const filters = ['all', 'active', 'resolved', 'pending']
const currentFilter = ref('all')

const filteredReports = computed(() => {
    if (currentFilter.value === 'all') {
        return reports.value
    }

    return reports.value.filter((report: any) => {
        if (typeof report.status === 'string') {
            return report.status.toLowerCase() === currentFilter.value.toLowerCase()
        }
        return false;
    })
})

// --- Pagination State ---
const currentPage = ref(1)
const pageSize = ref(6)
const totalPages = ref(0)
const totalCount = ref(0)

// --- Data Fetching ---
const loadReports = async () => {
    loading.value = true

    const res = await getAllReports(currentPage.value, pageSize.value)

    if (res.success) {
        reports.value = res.reports
        totalPages.value = res.totalPages || 0
        totalCount.value = res.totalCount || 0
    } else {
        console.error("Failed to load reports", res.err)
    }

    loading.value = false
}

watch(currentFilter, () => {
    currentPage.value = 1
})

onMounted(() => {
    loadReports()
})
</script>

<template>
    <div class="min-h-screen bg-white p-10 font-sans">

        <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
            <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
            <span class="mx-1">></span>
            <span class="text-emerald-600 pointer-events-none">{{ $t('nav.reports') }}</span>
        </div>

        <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-3xl font-bold text-slate-900">{{ $t('reports.index.title') }}</h1>
                    <div v-if="totalCount" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                        {{ $t('reports.index.count', { count: totalCount }, totalCount) }}
                    </div>
                </div>
                <p class="text-slate-500 text-sm mt-1">{{ $t('reports.index.subtitle') }}</p>
            </div>

            <div class="flex items-center gap-4">
                <button @click="loadReports"
                    class="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 px-6 py-2.5 rounded-xl font-bold shadow-sm transition-all flex items-center gap-2 shrink-0">
                    <span class="text-xl">↻</span> {{ $t('common.refresh') }}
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
                    {{ $t('reports.index.filters.' + filter) }}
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

        <template v-else-if="reports?.length && !loading">
            <div v-if="viewMode === 'grid'"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10 stagger-grid">
                <ReportCard v-for="report in filteredReports" :key="`grid-${report.id}`" :report="report" />
            </div>

            <div v-else class="flex flex-col gap-4 mb-10 stagger-grid">
                <ReportListItem v-for="report in filteredReports" :key="`list-${report.id}`" :report="report" />
            </div>

            <div v-if="filteredReports.length === 0" class="col-span-full py-12 text-center text-slate-500">
                <span class="text-4xl block mb-3">📭</span>
                <p class="font-bold text-lg text-slate-700">
                    {{ $t('reports.index.empty.noFilterResults', {
                        filter: $t('reports.index.filters.' + currentFilter)
                    }) }}
                </p>
            </div>
        </template>

        <div v-else
            class="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-dashed border-slate-200 mt-8">
            <div
                class="w-20 h-20 bg-slate-50 shadow-inner rounded-2xl flex items-center justify-center text-4xl mb-5 border border-slate-100">
                📝
            </div>
            <h3 class="text-xl font-bold text-slate-800">{{ $t('reports.index.empty.title') }}</h3>
            <p class="text-slate-400 text-sm mt-2 max-w-sm">{{ $t('reports.index.empty.subtitle') }}</p>
        </div>

        <v-pagination v-if="totalPages > 0" v-model="currentPage" :length="totalPages" @update:modelValue="loadReports"
            active-color="amber" density="comfortable"></v-pagination>

    </div>
</template>

<style scoped>
.stagger-grid>* {
    animation: slideUp 0.4s ease-out forwards;
    opacity: 0;
}

/* Optional: Stagger the first few items for a nice effect */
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