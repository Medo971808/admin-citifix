<template>
    <div class="min-h-screen bg-[#fcfbfa] p-4 sm:p-6 lg:p-10 font-sans transition-colors duration-300">

        <div class="text-xs font-semibold text-slate-400 mb-4 tracking-wide uppercase transition-colors duration-300">
            <NuxtLink to="/" class="hover:text-amber-600 transition-colors">{{ $t('common.home') }}</NuxtLink>
            <span class="mx-2">/</span>
            <span class="text-emerald-600 pointer-events-none">{{ $t('nav.reports') }}</span>
        </div>

        <header class="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">
            <div>
                <div class="flex flex-wrap items-center gap-3 mb-2">
                    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight transition-colors duration-300">
                        {{ $t('reports.index.title') }}
                    </h1>
                    <div v-if="totalCount" 
                        class="bg-[#323232] text-white px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-2 border border-transparent transition-colors duration-300">
                        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        {{ $t('reports.index.count', { count: totalCount }, totalCount) }}
                    </div>
                </div>
                <p class="text-xs sm:text-sm text-slate-500 mt-1 transition-colors duration-300">
                    {{ $t('reports.index.subtitle') }}
                </p>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">

                <div class="relative w-full sm:w-auto z-50 group">
                    <svg class="w-5 h-5 absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors duration-300 z-50 pointer-events-none"
                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>

                    <input type="text" v-model="searchQuery" @focus="isSearchDropdownOpen = true"
                        @input="handleSearchInput" @keyup.enter="triggerSearch"
                        :placeholder="$t('reports.index.searchPlaceholder')"
                        class="w-full sm:w-64 lg:focus:w-80 pl-12 pr-12 rtl:pl-12 rtl:pr-12 py-3 bg-slate-50 hover:bg-slate-100 focus:bg-[#FFFFFF] border border-transparent focus:border-amber-300 rounded-2xl outline-none transition-all duration-300 shadow-sm focus:shadow-md focus:ring-4 focus:ring-amber-500/10 text-slate-700 placeholder:text-slate-400 font-medium relative z-40" />

                    <button v-if="searchQuery" @click="clearSearch"
                        class="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full bg-slate-200/50 hover:bg-red-100 text-slate-500 hover:text-red-600 transition-all z-50">
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24"
                            stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <div v-if="isSearchDropdownOpen" @click="isSearchDropdownOpen = false" class="fixed inset-0 z-30">
                    </div>

                    <Transition enter-active-class="transition ease-out duration-200"
                        enter-from-class="opacity-0 translate-y-2 scale-95"
                        enter-to-class="opacity-100 translate-y-0 scale-100"
                        leave-active-class="transition ease-in duration-150"
                        leave-from-class="opacity-100 translate-y-0 scale-100"
                        leave-to-class="opacity-0 translate-y-2 scale-95">

                        <div v-if="isSearchDropdownOpen"
                            class="absolute top-full mt-3 left-0 rtl:left-auto rtl:right-0 w-full bg-[#FFFFFF] border border-slate-100 rounded-2xl shadow-xl shadow-slate-200/50 z-50 overflow-hidden max-h-72 flex flex-col transition-colors duration-300">

                            <ul v-if="searchSuggestions.length > 0" class="py-2 overflow-y-auto custom-scrollbar">
                                <li v-for="suggestion in searchSuggestions" :key="suggestion.id"
                                    @click="isSearchDropdownOpen = false; $router.push(`/admin/reports/${suggestion.id}`)"
                                    class="flex items-center gap-3 px-4 py-2.5 mx-2 my-1 rounded-xl text-sm font-medium text-slate-600 hover:bg-amber-50 hover:text-amber-700 cursor-pointer transition-all group/item">

                                    <div class="w-8 h-8 rounded-lg bg-slate-50 group-hover/item:bg-[#FFFFFF] flex items-center justify-center text-slate-400 group-hover/item:text-amber-500 transition-colors shadow-sm border border-slate-100 flex-shrink-0">
                                        <span class="text-lg leading-none">📝</span>
                                    </div>
                                    <div class="flex flex-col min-w-0">
                                        <span class="truncate">{{ suggestion.title || 'Untitled Report' }}</span>
                                    </div>
                                </li>
                            </ul>

                            <div v-else class="px-6 py-8 flex flex-col items-center justify-center text-center">
                                <div class="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                                    <span class="text-xl opacity-50">🧭</span>
                                </div>
                                <p class="text-sm font-bold text-slate-700">{{ $t('reports.index.noReportsFound') }}</p>
                            </div>
                        </div>
                    </Transition>
                </div>
                
                <button @click="loadReports"
                    class="w-full sm:w-auto justify-center bg-[#FFFFFF] border border-slate-200 text-slate-700 hover:bg-slate-50 px-6 py-3 rounded-xl font-bold shadow-sm transition-all flex items-center gap-2 shrink-0 active:scale-95">
                    <span class="text-xl leading-none" :class="{ 'animate-spin': loading }">↻</span> {{ $t('common.refresh') }}
                </button>

            </div>
        </header>

        <div class="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 mb-8">
            <div class="w-full xl:w-auto overflow-x-auto pb-2 -mb-2 custom-scrollbar">
                <div class="flex bg-[#FFFFFF] p-1 rounded-xl border border-slate-100 shadow-sm w-max min-w-full transition-colors duration-300">
                    <button v-for="filter in filters" :key="filter" @click="currentFilter = filter" :class="[
                        'shrink-0 px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm transition-all whitespace-nowrap text-center flex-1 sm:flex-none',
                        currentFilter === filter
                            ? 'bg-amber-50 text-amber-700 font-bold border border-transparent'
                            : 'text-slate-400 font-medium hover:text-slate-600'
                    ]">
                        {{ $t('reports.index.filters.' + filter) }}
                    </button>
                </div>
            </div>

            <div class="flex bg-[#FFFFFF] p-1 rounded-lg border border-slate-100 shadow-sm shrink-0 self-end xl:self-auto transition-colors duration-300">
                <button @click="viewMode = 'grid'" :class="[
                    'p-2 rounded-lg transition-colors',
                    viewMode === 'grid' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'
                ]" title="Grid View">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                </button>
                <button @click="viewMode = 'list'" :class="[
                    'p-2 rounded-lg transition-colors',
                    viewMode === 'list' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'
                ]" title="List View">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </div>
        </div>

        <div v-if="loading"
            :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 mb-10' : 'flex flex-col gap-4 mb-10'">
            <v-skeleton-loader v-for="_ in 6" :key="_"
                :type="viewMode === 'grid' ? 'card' : 'list-item-avatar-two-line'" 
                class="rounded-3xl border border-slate-100"
                style="background: transparent;"></v-skeleton-loader>
        </div>

        <template v-else-if="reports?.length && !loading">
            <div v-if="viewMode === 'grid'"
                class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 mb-10 stagger-grid">
                <ReportCard v-for="report in reports" :key="`grid-${report.id}`" :report="report" userRole="admin" />
            </div>

            <div v-else class="flex flex-col gap-4 mb-10 stagger-grid">
                <ReportListItem v-for="report in reports" :key="`list-${report.id}`" :report="report" userRole="admin" />
            </div>
        </template>

        <div v-else
            class="flex flex-col items-center justify-center py-16 sm:py-24 text-center bg-[#FFFFFF] rounded-3xl border border-dashed border-slate-200 mt-8 mx-2 sm:mx-0 transition-colors duration-300">
            <div class="w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 shadow-inner rounded-2xl flex items-center justify-center text-3xl sm:text-4xl mb-5 border border-slate-100">
                📝
            </div>

            <template v-if="searchQuery || currentFilter !== 'all'">
                <h3 class="text-lg sm:text-xl font-bold text-slate-800 mb-2 transition-colors">
                    {{ $t('reports.index.empty.noFilterResults', {
                        filter: currentFilter === 'all' ? searchQuery :
                            $t('reports.index.filters.' + currentFilter)
                    }) }}
                </h3>
                <button @click="clearSearch(); currentFilter = 'all'"
                    class="text-amber-600 font-bold hover:underline mt-2 transition-colors">
                    {{ $t('common.clearFilters') }}
                </button>
            </template>

            <template v-else>
                <h3 class="text-lg sm:text-xl font-bold text-slate-800 transition-colors">{{ $t('reports.index.empty.title') }}</h3>
                <p class="text-slate-400 text-xs sm:text-sm mt-2 max-w-sm px-4 transition-colors">{{ $t('reports.index.empty.subtitle') }}</p>
            </template>
        </div>

        <v-pagination v-if="totalPages > 0" v-model="currentPage" :length="totalPages" @update:modelValue="loadReports"
            active-color="amber" density="comfortable"></v-pagination>

    </div>
</template>

<script setup lang="ts">
const { getAllReports } = useAdminReports()

const loading = ref(false)
const reports = ref<any>([])

// --- View State ---
const viewMode = ref<'grid' | 'list'>('grid')

// --- Filtering State ---
const filters = ['all', 'pending', 'inprogress', 'assigned', 'resolved', 'rejected']
const currentFilter = ref('all')

// --- Search State & Logic ---
const searchQuery = ref('')
const isSearchDropdownOpen = ref(false)
const allReportsList = ref<any[]>([])

const searchSuggestions = computed(() => {
    if (!searchQuery.value) {
        return allReportsList.value.slice(0, 5)
    }

    const query = searchQuery.value.toLowerCase()
    return allReportsList.value.filter((report: any) =>
        report.title?.toLowerCase().includes(query) ||
        report.description?.toLowerCase().includes(query)
    ).slice(0, 10)
})

// Fetch a large list strictly for the local search dropdown
const fetchSearchSuggestions = async () => {
    const res = await getAllReports({ page: 1, pageSize: 1000 })
    if (res.success && res.reports) {
        const items = res.reports || [];
        allReportsList.value = items.map((report: any) => {
            let displayImage = null;
            if (report.imagesUrls && report.imagesUrls.length > 0) {
                displayImage = report.imagesUrls[0];
            } else if (report.videosUrls && report.videosUrls.length > 0) {
                displayImage = report.videosUrls[0].replace(/\.[^/.]+$/, ".jpg");
            }
            return { ...report, displayImage };
        });
    }
}

const handleSearchInput = () => {
    isSearchDropdownOpen.value = true
}

const triggerSearch = () => {
    isSearchDropdownOpen.value = false
    currentPage.value = 1
    loadReports()
}

const selectSearch = (query: string) => {
    searchQuery.value = query
    triggerSearch()
}

const clearSearch = () => {
    searchQuery.value = ''
    triggerSearch()
}

// --- Pagination State ---
const currentPage = ref(1)
const pageSize = ref(6)
const totalPages = ref(0)
const totalCount = ref(0)

// --- Data Fetching ---
const loadReports = async () => {
    loading.value = true

    // Map UI filter to API status parameter. 'all' sends an empty string.
    const statusParam = currentFilter.value === 'all'
        ? ''
        : currentFilter.value.charAt(0).toUpperCase() + currentFilter.value.slice(1);

    const res = await getAllReports({
        page: currentPage.value,
        pageSize: pageSize.value,
        status: statusParam,
        searchQuery: searchQuery.value
    })

    if (res.success) {
        const items = res.reports || [];
        reports.value = items.map((report: any) => {
            let displayImage = null;
            if (report.imagesUrls && report.imagesUrls.length > 0) {
                displayImage = report.imagesUrls[0];
            } else if (report.videosUrls && report.videosUrls.length > 0) {
                displayImage = report.videosUrls[0].replace(/\.[^/.]+$/, ".jpg");
            }
            return { ...report, displayImage };
        });
        
        totalPages.value = res.totalPages || 0
        totalCount.value = res.totalCount || 0
    } else {
        console.error("Failed to load reports", res.err)
    }

    loading.value = false
}

watch(currentFilter, () => {
    currentPage.value = 1
    loadReports()
})

onMounted(() => {
    loadReports()
    fetchSearchSuggestions()
})
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
    display: none;
}

.hide-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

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