<script setup lang="ts">
const { getAllAreas, getAreasList, createArea } = useAdminAreas()

const snackbar = ref({
    show: false,
    message: '',
    color: 'success'
});

const showMessage = (msg: string, color: 'success' | 'error' = 'success') => {
    snackbar.value.message = msg;
    snackbar.value.color = color;
    snackbar.value.show = true;
};

const filters = ['All Areas', 'Active', 'Inactive', 'Planned', 'Maintenance']
const filterButtons = ['all', 'active', 'inactive', 'planned', 'maintenance']
const currentFilter = ref('All Areas')

// --- View State ---
const viewMode = ref<'grid' | 'list'>('grid')

// State for the Area Modal
const isAreaModalOpen = ref(false)

// State for API Data
const areas = ref<any>([])
const currentPage = ref(1)
const pageSize = ref(6)
const totalAreas = ref<any>(0)
const totalPages = ref<any>(0)
const loading = ref(true)

// --- Search State ---
const searchQuery = ref('')
const isSearchDropdownOpen = ref(false)
const allAreasNames = ref<any>([])

// Compute dropdown suggestions based on user input
const searchSuggestions = computed(() => {
    if (!searchQuery.value) return allAreasNames.value.slice(0, 5)

    return allAreasNames.value.filter((area: any) =>
        area.name?.toLowerCase().includes(searchQuery.value.toLowerCase())
    ).slice(0, 10)
})

// Fetch the list of all areas strictly for the search dropdown
const fetchSearchSuggestions = async () => {
    const response = await getAreasList()
    if (response.success) {
        allAreasNames.value = response.areas
    }
}

// Fetch paginated areas from the backend (Now includes searchQuery)
const fetchAreas = async () => {
    loading.value = true

    const statusParam = currentFilter.value === 'All Areas' ? '' : currentFilter.value

    const response = await getAllAreas(currentPage.value, pageSize.value, statusParam, searchQuery.value)

    if (response.success) {
        areas.value = response.areas
        totalAreas.value = response.totalCount
        totalPages.value = response.totalPages
    } else {
        showMessage(`${response.err}`, 'error');
    }
    loading.value = false
}

// --- Search Handlers ---
const selectSearch = (searchValue: string) => {
    searchQuery.value = searchValue;
    isSearchDropdownOpen.value = false;

    const matchedArea = allAreasNames.value.find(
        (area: any) => area.name?.toLowerCase() === searchValue.toLowerCase().trim()
    );

    if (matchedArea) {
        useRouter().push(`/areas/${matchedArea.id}`);
    } else {
        currentPage.value = 1;
        fetchAreas();
    }
}

const clearSearch = () => {
    searchQuery.value = ''
    isSearchDropdownOpen.value = false
    currentPage.value = 1
    fetchAreas()
}

const handleSearchInput = () => {
    isSearchDropdownOpen.value = true
    if (searchQuery.value.trim() === '') {
        currentPage.value = 1
        fetchAreas()
    }
}

// Watchers
watch(currentFilter, () => {
    currentPage.value = 1
    fetchAreas()
})

// Initial Fetch
onMounted(() => {
    fetchAreas()
    fetchSearchSuggestions()
})

const handleSaveArea = async (formData: any) => {
    const apiPayload: CreateArea = {
        nameEn: formData.name.en,
        nameAr: formData.name.ar,
        descriptionEn: formData.description.en,
        descriptionAr: formData.description.ar,
    };
    const response = await createArea(apiPayload);
    if (response.success) {
        await fetchAreas()
    } else {
        showMessage(`${response.err}`, 'error');
    }
};

const triggerSearch = () => {
    isSearchDropdownOpen.value = false; // Hide the suggestions dropdown
    currentPage.value = 1; // Always good to reset to page 1 when searching
    fetchAreas(); // Fetch the main table data with the current searchQuery.value
};
</script>

<template>
    <div class="min-h-screen bg-white p-4 sm:p-6 lg:p-10 font-sans pb-20 lg:pb-10">

        <div
            class="flex flex-wrap items-center gap-1 text-[10px] sm:text-xs font-semibold text-gray-400 mb-4 tracking-wide uppercase">
            <NuxtLink to="/" class="hover:text-gray-600 transition-colors">{{ $t('common.home') }}</NuxtLink>
            <span class="pointer-events-none">></span>
            <span class="text-emerald-600 pointer-events-none">{{ $t('nav.areas') }}</span>
        </div>

        <header
            class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 sm:gap-5 mb-6 sm:mb-8">
            <div class="w-full lg:w-auto min-w-0">
                <div class="flex flex-wrap items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight truncate">{{
                        $t('areas.index.title') }}</h1>

                    <div v-if="totalAreas" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-2 shrink-0">
                        <span class="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ $t('areas.index.areaCount', { count: totalAreas }, totalAreas) }}
                    </div>
                </div>
                <p class="text-xs sm:text-sm text-gray-500 mt-1">{{ $t('areas.index.subtitle') }}</p>
            </div>

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full lg:w-auto">

                <div class="relative w-full sm:w-auto z-50 group">
                    <svg class="w-5 h-5 absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors duration-300 z-50 pointer-events-none"
                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>

                    <input type="text" v-model="searchQuery" @focus="isSearchDropdownOpen = true"
                        @input="handleSearchInput" @keyup.enter="triggerSearch"
                        :placeholder="$t('areas.index.searchPlaceholder')"
                        class="w-full sm:w-64 sm:focus:w-80 pl-11 pr-11 rtl:pl-11 rtl:pr-11 py-2.5 sm:py-3 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-emerald-300 rounded-xl sm:rounded-2xl outline-none transition-all duration-300 shadow-sm focus:shadow-md focus:ring-4 focus:ring-emerald-500/10 text-slate-700 placeholder:text-slate-400 text-sm sm:text-base font-medium relative z-40" />

                    <button v-if="searchQuery" @click="clearSearch"
                        class="absolute right-2.5 rtl:right-auto rtl:left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full bg-slate-200/50 hover:bg-red-100 text-slate-500 hover:text-red-600 transition-all z-50">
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
                            class="absolute top-full mt-2 sm:mt-3 left-0 rtl:left-auto rtl:right-0 w-full bg-white border border-slate-100 rounded-xl sm:rounded-2xl shadow-xl shadow-slate-200/50 z-50 overflow-hidden max-h-64 sm:max-h-72 flex flex-col">

                            <ul v-if="searchSuggestions.length > 0" class="py-2 overflow-y-auto custom-scrollbar">
                                <li v-for="suggestion in searchSuggestions" :key="suggestion.id"
                                    @click="selectSearch(suggestion.name)"
                                    class="flex items-center gap-3 px-3 sm:px-4 py-2 sm:py-2.5 mx-2 my-1 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer transition-all group/item">
                                    <div
                                        class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-50 group-hover/item:bg-white flex items-center justify-center text-slate-400 group-hover/item:text-emerald-500 transition-colors shadow-sm border border-slate-100 shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 sm:w-4 sm:h-4"
                                            fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    <span class="truncate">{{ suggestion.name }}</span>
                                </li>
                            </ul>

                            <div v-else
                                class="px-4 sm:px-6 py-6 sm:py-8 flex flex-col items-center justify-center text-center">
                                <div
                                    class="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 rounded-full flex items-center justify-center mb-2 sm:mb-3">
                                    <span class="text-lg sm:text-xl opacity-50">🧭</span>
                                </div>
                                <p class="text-xs sm:text-sm font-bold text-slate-700">{{ $t('areas.index.noAreasFound')
                                }}</p>
                                <p class="text-[10px] sm:text-xs text-slate-400 mt-1">{{
                                    $t('areas.index.tryDifferentSearch') }}</p>
                            </div>
                        </div>
                    </Transition>
                </div>

                <button @click="isAreaModalOpen = true"
                    class="w-full sm:w-auto justify-center bg-primary-500 hover:bg-primary-600 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 active:scale-95 shrink-0 text-sm sm:text-base">
                    <span class="text-lg sm:text-xl leading-none">+</span> {{ $t('areas.index.addNewAreaBtn') }}
                </button>
            </div>
        </header>

        <div
            class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-10 w-full overflow-hidden">
            <div
                class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm overflow-x-auto w-full sm:w-auto custom-scrollbar">
                <button v-for="(filter, i) in filters" :key="filter" @click="currentFilter = filter" :class="[
                    'px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm transition-all whitespace-nowrap flex-1 sm:flex-none text-center',
                    currentFilter === filter
                        ? 'bg-primary-50 text-primary-700 font-bold'
                        : 'text-gray-400 font-medium hover:text-gray-600'
                ]">
                    {{ $t('areas.index.filters.' + filterButtons[i]) }}
                </button>
            </div>

            <div class="hidden sm:flex bg-white p-1 rounded-lg border border-gray-100 shadow-sm shrink-0">
                <button @click="viewMode = 'grid'" :class="[
                    'p-1.5 sm:p-2 rounded-lg transition-colors',
                    viewMode === 'grid' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'
                ]" title="Grid View">
                    <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                </button>
                <button @click="viewMode = 'list'" :class="[
                    'p-1.5 sm:p-2 rounded-lg transition-colors',
                    viewMode === 'list' ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600'
                ]" title="List View">
                    <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </div>
        </div>

        <div v-if="loading"
            :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-10' : 'flex flex-col gap-3 sm:gap-4 mb-10'">
            <v-skeleton-loader v-for="_ in 6" :key="_"
                :type="viewMode === 'grid' ? 'card' : 'list-item-avatar-two-line'" class="rounded-2xl sm:rounded-3xl"
                style="background: transparent;"></v-skeleton-loader>
        </div>

        <template v-else-if="areas?.length && !loading">
            <div v-if="viewMode === 'grid'"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-10 stagger-grid">
                <AreaCard v-for="area in areas" :key="`grid-${area.id}`" :Area="area" />

                <div v-if="areas.length === 0" class="col-span-full py-10 sm:py-12 text-center text-slate-500">
                    <span class="text-3xl sm:text-4xl block mb-2 sm:mb-3">📭</span>
                    <p class="font-bold text-base sm:text-lg text-slate-700">
                        {{ $t('areas.index.noAreasFound') }}
                    </p>
                </div>

                <button @click="isAreaModalOpen = true" v-if="(currentPage === totalPages || totalPages === 0)"
                    class="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-6 sm:p-10 bg-white/40 hover:bg-white hover:border-primary-400 transition-all group min-h-[250px] sm:min-h-[350px]">
                    <div class="flex flex-col items-center justify-center flex-grow">
                        <div
                            class="w-12 h-12 sm:w-16 sm:h-16 bg-gray-50 rounded-full flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 group-hover:bg-primary-50 transition-all shadow-sm">
                            <span class="text-2xl sm:text-3xl text-gray-300 group-hover:text-primary-500">🗺️</span>
                        </div>
                        <h3 class="font-bold text-slate-700 text-base sm:text-lg">{{ $t('areas.index.defineNewArea') }}
                        </h3>
                        <p
                            class="text-xs sm:text-sm text-gray-400 mt-1 sm:mt-2 max-w-[200px] sm:max-w-[220px] text-center leading-relaxed">
                            {{ $t('areas.index.defineNewAreaDesc') }}
                        </p>
                    </div>
                </button>
            </div>

            <div v-else class="flex flex-col gap-3 sm:gap-4 mb-8 sm:mb-10 stagger-grid">
                <AreaListItem v-for="area in areas" :key="`list-${area.id}`" :Area="area" />

                <div v-if="areas.length === 0"
                    class="py-10 sm:py-12 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <span class="text-3xl sm:text-4xl block mb-2 sm:mb-3">📭</span>
                    <p class="font-bold text-base sm:text-lg text-slate-700">
                        {{ $t('areas.index.noAreasFound') }}
                    </p>
                </div>

                <button @click="isAreaModalOpen = true" v-if="(currentPage === totalPages || totalPages === 0)"
                    class="w-full bg-white rounded-2xl p-3 sm:p-4 flex items-center justify-center gap-2 sm:gap-3 border-2 border-dashed border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-300 group">
                    <div
                        class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                        <span class="text-lg sm:text-xl text-slate-400 group-hover:text-primary-600">+</span>
                    </div>
                    <span class="text-sm sm:text-base font-bold text-slate-600 group-hover:text-primary-700">
                        {{ $t('areas.index.defineNewArea') }}
                    </span>
                </button>
            </div>
        </template>

        <div v-else
            class="flex flex-col items-center justify-center py-16 sm:py-24 px-4 text-center bg-white rounded-2xl sm:rounded-3xl border border-dashed border-slate-200 mt-6 sm:mt-8">
            <div
                class="w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 shadow-inner rounded-xl sm:rounded-2xl flex items-center justify-center text-3xl sm:text-4xl mb-4 sm:mb-5 border border-slate-100">
                🗺️
            </div>
            <h3 class="text-lg sm:text-xl font-bold text-slate-800">{{ $t('areas.index.noAreasFound') }}</h3>
            <button @click="isAreaModalOpen = true"
                class="mt-4 sm:mt-6 bg-primary-500 hover:bg-primary-600 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-sm sm:text-base font-bold shadow-sm transition-colors">
                {{ $t('areas.index.addNewAreaBtn') }}
            </button>
        </div>

        <div class="flex justify-center w-full mt-4">
            <v-pagination v-model="currentPage" :length="totalPages" @update:modelValue="fetchAreas"
                active-color="primary" density="comfortable" :total-visible="5"></v-pagination>
        </div>

        <AreaModal :is-open="isAreaModalOpen" @close="isAreaModalOpen = false" @save="handleSaveArea" />

        <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="top" elevation="24">
            <div class="flex items-center gap-2 font-medium">
                <v-icon v-if="snackbar.color === 'success'" icon="mdi-check-circle"></v-icon>
                <v-icon v-else icon="mdi-alert-circle"></v-icon>
                {{ snackbar.message }}
            </div>
            <template v-slot:actions>
                <button @click="snackbar.show = false" class="p-1 rounded-full hover:bg-white/20 transition-colors">
                    <v-icon icon="mdi-close" size="small"></v-icon>
                </button>
            </template>
        </v-snackbar>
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