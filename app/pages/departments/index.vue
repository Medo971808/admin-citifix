<script setup lang="ts">
const { getAllDepartments, createDepartment } = useAdminDepartment()

const isDeptModalOpen = ref(false)
const loading = ref(false)
const departments = ref<any>([])

// --- View State ---
const viewMode = ref<'grid' | 'list'>('grid')

// --- Filtering State ---
const filters = ['all', 'active', 'inactive']
const currentFilter = ref('all')

// --- Search State & Logic ---
const searchQuery = ref('')
const isSearchDropdownOpen = ref(false)
const allDepartmentsList = ref<any>([])

const searchSuggestions = computed(() => {
    if (!searchQuery.value) {
        return allDepartmentsList.value.slice(0, 5)
    }

    const query = searchQuery.value.toLowerCase()

    return allDepartmentsList.value.filter((dept: any) => {
        return dept.name?.toLowerCase().includes(query) || dept.description?.toLowerCase().includes(query)
    }).slice(0, 10)
})

// Fetch a large list strictly for local search suggestions
const fetchSearchSuggestions = async () => {
    const res = await getAllDepartments({ page: 1, pageSize: 1000 })
    if (res.success && res.departments) {
        allDepartmentsList.value = res.departments
    }
}

const handleSearchInput = () => {
    isSearchDropdownOpen.value = true
}

const triggerSearch = () => {
    isSearchDropdownOpen.value = false
    currentPage.value = 1
    loadDepartments()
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
const loadDepartments = async () => {
    loading.value = true

    // Map 'all' to empty string, and capitalize 'active'/'inactive' for the backend
    const statusParam = currentFilter.value === 'all'
        ? ''
        : currentFilter.value.charAt(0).toUpperCase() + currentFilter.value.slice(1);

    // Pass the new object format to our updated composable
    const res = await getAllDepartments({
        page: currentPage.value,
        pageSize: pageSize.value,
        status: statusParam,
        searchQuery: searchQuery.value
    })

    if (res.success) {
        departments.value = res.departments
        totalPages.value = res.totalPages || 0
        totalCount.value = res.totalCount || 0
    } else {
        console.error("Failed to load departments", res.err)
    }

    loading.value = false
}

// Watch for filter tab changes
watch(currentFilter, () => {
    currentPage.value = 1
    loadDepartments()
})

interface CreateDeptFormData {
  name: { en: string; ar: string };
  description: { en: string; ar: string };
}
const handleSaveDept = async (formData: CreateDeptFormData) => {
    try {
        const createPayload = {
            nameEn: formData.name.en,
            nameAr: formData.name.ar,
            descriptionEn: formData.description.en,
            descriptionAr: formData.description.ar,
        };
        await createDepartment(createPayload as any);
        currentPage.value = 1;
        currentFilter.value = 'all';
        searchQuery.value = '';
        await loadDepartments();
        await fetchSearchSuggestions(); // Refresh suggestions with new dept

        isDeptModalOpen.value = false;
        
    } catch (e) {
        console.error("Error creating department:", e);
    }
}

onMounted(() => {
    loadDepartments()
    fetchSearchSuggestions()
})
</script>

<template>
    <div class="min-h-screen bg-white p-4 sm:p-6 lg:p-10 font-sans">

        <div class="text-xs font-semibold text-gray-400 mb-4 tracking-wide uppercase">
            <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
            <span class="mx-1">></span>
            <span class="text-emerald-600 pointer-events-none">{{ $t('nav.departments') }}</span>
        </div>

        <header class="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">
            <div>
                <div class="flex flex-wrap items-center gap-3 mb-2">
                    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900">{{ $t('departments.index.title') }}</h1>
                    <div v-if="totalCount" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ $t('departments.index.count', { count: totalCount }, totalCount) }}
                    </div>
                </div>
                <p class="text-xs sm:text-sm text-slate-500 mt-1">{{ $t('departments.index.subtitle') }}</p>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">

                <div class="relative w-full sm:w-auto z-50 group">
                    <svg class="w-5 h-5 absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors duration-300 z-50 pointer-events-none"
                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>

                    <input type="text" v-model="searchQuery" @focus="isSearchDropdownOpen = true"
                        @input="handleSearchInput" @keyup.enter="triggerSearch"
                        :placeholder="$t('departments.index.searchPlaceholder')"
                        class="w-full sm:w-64 lg:focus:w-80 pl-12 pr-12 rtl:pl-12 rtl:pr-12 py-3 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-primary-300 rounded-2xl outline-none transition-all duration-300 shadow-sm focus:shadow-md focus:ring-4 focus:ring-primary-500/10 text-slate-700 placeholder:text-slate-400 font-medium relative z-40" />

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
                            class="absolute top-full mt-3 left-0 rtl:left-auto rtl:right-0 w-full bg-white border border-slate-100 rounded-2xl shadow-xl shadow-slate-200/50 z-50 overflow-hidden max-h-72 flex flex-col">

                            <ul v-if="searchSuggestions.length > 0" class="py-2 overflow-y-auto custom-scrollbar">
                                <li v-for="suggestion in searchSuggestions" :key="suggestion.id"
                                    @click="isSearchDropdownOpen = false; $router.push(`/departments/${suggestion.id}`)"
                                    class="flex items-center gap-3 px-4 py-2.5 mx-2 my-1 rounded-xl text-sm font-medium text-slate-600 hover:bg-primary-50 hover:text-primary-700 cursor-pointer transition-all group/item">

                                    <div
                                        class="w-8 h-8 rounded-lg bg-slate-50 group-hover/item:bg-white flex items-center justify-center text-slate-400 group-hover/item:text-primary-500 transition-colors shadow-sm border border-slate-100 flex-shrink-0">
                                        <span class="text-lg leading-none">🏢</span>
                                    </div>
                                    <span class="truncate">{{ suggestion.name }}</span>
                                </li>
                            </ul>

                            <div v-else class="px-6 py-8 flex flex-col items-center justify-center text-center">
                                <div class="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                                    <span class="text-xl opacity-50">🧭</span>
                                </div>
                                <p class="text-sm font-bold text-slate-700">{{
                                    $t('departments.index.noDepartmentsFound') }}</p>
                            </div>
                        </div>
                    </Transition>
                </div>

                <button @click="isDeptModalOpen = true"
                    class="w-full sm:w-auto justify-center bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 shrink-0 active:scale-95">
                    <span class="text-xl leading-none">+</span> {{ $t('departments.index.addNew') }}
                </button>
            </div>
        </header>

        <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-10">
            <div class="w-full lg:w-auto overflow-x-auto hide-scrollbar pb-1 -mb-1">
                <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm w-max min-w-full sm:min-w-0">
                    <button v-for="filter in filters" :key="filter" @click="currentFilter = filter" :class="[
                        'px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm transition-all whitespace-nowrap flex-1 sm:flex-none text-center',
                        currentFilter === filter
                            ? 'bg-primary-50 text-primary-700 font-bold'
                            : 'text-gray-400 font-medium hover:text-gray-600'
                    ]">
                        {{ $t('departments.index.filters.' + filter) }}
                    </button>
                </div>
            </div>

            <div class="flex bg-white p-1 rounded-lg border border-gray-100 shadow-sm shrink-0 self-end lg:self-auto">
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
            :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 mb-10' : 'flex flex-col gap-4 mb-10'">
            <v-skeleton-loader v-for="_ in 6" :key="_"
                :type="viewMode === 'grid' ? 'card' : 'list-item-avatar-two-line'" class="rounded-3xl"
                style="background: transparent;"></v-skeleton-loader>
        </div>

        <template v-else-if="departments?.length && !loading">
            <div v-if="viewMode === 'grid'"
                class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 mb-10 stagger-grid">

                <DepartmentCard v-for="dept in departments" :key="`grid-${dept.id}`" :Department="dept" :id="dept.id" />

                <button v-if="currentPage === totalPages" @click="isDeptModalOpen = true"
                    class="border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-6 sm:p-10 bg-white/40 hover:bg-white hover:border-primary-400 transition-all group min-h-[250px] sm:min-h-[350px]">
                    <div
                        class="w-14 h-14 sm:w-16 sm:h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary-50 transition-all shadow-sm">
                        <span class="text-2xl sm:text-3xl text-slate-300 group-hover:text-primary-500">🏢</span>
                    </div>
                    <h3 class="font-bold text-slate-700 text-base sm:text-lg">{{ $t('departments.index.defineNew') }}
                    </h3>
                    <p class="text-xs sm:text-sm text-gray-400 mt-2 max-w-[220px] text-center leading-relaxed">
                        {{ $t('departments.index.defineNewDesc') }}
                    </p>
                </button>
            </div>

            <div v-else class="flex flex-col gap-4 mb-10 stagger-grid">
                <DepartmentListItem v-for="dept in departments" :key="`list-${dept.id}`" :Department="dept" />

                <button v-if="currentPage === totalPages" @click="isDeptModalOpen = true"
                    class="w-full bg-white rounded-2xl p-4 flex items-center justify-center gap-3 border-2 border-dashed border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-300 group">
                    <div
                        class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                        <span class="text-lg sm:text-xl text-slate-400 group-hover:text-primary-600">+</span>
                    </div>
                    <span class="font-bold text-sm sm:text-base text-slate-600 group-hover:text-primary-700">{{
                        $t('departments.index.defineNew') }}</span>
                </button>
            </div>
        </template>

        <div v-else
            class="flex flex-col items-center justify-center py-16 sm:py-24 text-center bg-white rounded-3xl border border-dashed border-slate-200 mt-8 mx-2 sm:mx-0">
            <div
                class="w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 shadow-inner rounded-2xl flex items-center justify-center text-3xl sm:text-4xl mb-5 border border-slate-100">
                🏢
            </div>

            <template v-if="searchQuery || currentFilter !== 'all'">
                <h3 class="text-lg sm:text-xl font-bold text-slate-800 mb-2">
                    {{ $t('departments.index.empty.noFilterResults', {
                        filter: currentFilter === 'all' ? searchQuery :
                            $t('departments.index.filters.' + currentFilter)
                    }) }}
                </h3>
                <button @click="clearSearch(); currentFilter = 'all'"
                    class="text-primary-600 font-bold hover:underline">
                    {{ $t('common.clearFilters') || 'Clear Filters' }}
                </button>
            </template>

            <template v-else>
                <h3 class="text-lg sm:text-xl font-bold text-slate-800">{{ $t('departments.index.empty.title') }}</h3>
                <p class="text-slate-400 text-xs sm:text-sm mt-2 max-w-sm px-4">{{
                    $t('departments.index.empty.subtitle') }}</p>
                <button @click="isDeptModalOpen = true"
                    class="mt-6 bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-sm transition-colors active:scale-95">
                    {{ $t('departments.index.empty.button') }}
                </button>
            </template>
        </div>

        <v-pagination v-if="totalPages > 0" v-model="currentPage" :length="totalPages"
            @update:modelValue="loadDepartments" active-color="primary" density="comfortable"></v-pagination>

        <DepartmentModal :isOpen="isDeptModalOpen" @close="isDeptModalOpen = false" @save="handleSaveDept" />

    </div>
</template>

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