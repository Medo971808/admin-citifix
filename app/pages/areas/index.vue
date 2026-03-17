<script setup lang="ts">
const { getAllAreas, getAreasList, createArea } = useAdminArea()

const filters = ['All Areas', 'Active', 'Inactive', 'Planned', 'Maintenance']
const currentFilter = ref('All Areas')

// State for the Area Modal
const isAreaModalOpen = ref(false)

// State for API Data
const areas = ref<any>([])
const currentPage = ref(1)
const pageSize = ref(5)
const totalAreas = ref<any>(0)
const totalPages = ref<any>(0)
const loading = ref(true)

// --- NEW: Search State ---
const searchQuery = ref('')
const isSearchDropdownOpen = ref(false)
const allAreasNames = ref<any>([]) // Holds the data from getAreasList()

// Compute dropdown suggestions based on user input
const searchSuggestions = computed(() => {
    if (!searchQuery.value) return allAreasNames.value.slice(0, 5) // Show top 5 default

    return allAreasNames.value.filter((area: any) =>
        area.name?.toLowerCase().includes(searchQuery.value.toLowerCase())
    ).slice(0, 10) // Limit to top 10 matches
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

    // Pass the searchQuery.value as the 4th parameter
    const response = await getAllAreas(currentPage.value, pageSize.value, statusParam, searchQuery.value)

    if (response.success) {
        areas.value = response.areas
        totalAreas.value = response.totalCount
        totalPages.value = response.totalPages
    } else {
        console.error('Failed to load areas:', response.err)
    }
    loading.value = false
}

// --- NEW: Search Handlers ---
const selectSearch = (searchValue: string) => {
    // 1. Update the input box and close the dropdown
    searchQuery.value = searchValue;
    isSearchDropdownOpen.value = false;

    // 2. Check if the searched value matches an actual area name exactly
    const matchedArea = allAreasNames.value.find(
        (area: any) => area.name?.toLowerCase() === searchValue.toLowerCase().trim()
    );

    // 3. If there is a match, go to the page. If not, filter the table!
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
    fetchAreas() // Reset main table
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

const handleSaveArea = async (newAreaData: any) => {
    const payload = {
        name: newAreaData.name,
        description: newAreaData.description
    }

    const response = await createArea(payload)

    if (response.success) {
        isAreaModalOpen.value = false
        await fetchAreas()
        await fetchSearchSuggestions() // Re-fetch suggestions so the new area appears in search
    } else {
        console.error('Failed to create area:', response.err)
    }
}
</script>

<template>
    <div class="min-h-screen bg-white p-10 font-sans">

        <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
            <NuxtLink to="/">Home</NuxtLink> <span class="mx-1">></span>
            <span class="text-emerald-600 pointer-events-none">Areas</span>
        </div>

        <header class="flex justify-between items-start mb-8">
            <div>
                <div class="flex items-center gap-3 mb-2">
                    <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Areas Management</h1>

                    <div v-if="totalAreas" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2 shrink-0">
                        <span v-if="totalAreas" class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ totalAreas > 1 ? `${totalAreas} Areas` : '1 Area' }}
                    </div>
                </div>
                <p class="text-sm text-gray-500 mt-1">Configure and monitor specific zones within your active areas.
                </p>
            </div>
            <div class="flex items-center gap-4">
                <div class="relative hidden lg:block z-50 group">
                    <svg class="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors duration-300 z-50 pointer-events-none"
                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>

                    <input type="text" v-model="searchQuery" @focus="isSearchDropdownOpen = true"
                        @input="handleSearchInput" @keyup.enter="selectSearch(searchQuery)"
                        placeholder="Search areas..."
                        class="w-64 focus:w-80 pl-12 pr-12 py-3 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-primary-300 rounded-2xl outline-none transition-all duration-300 shadow-sm focus:shadow-md focus:ring-4 focus:ring-primary-500/10 text-slate-700 placeholder:text-slate-400 font-medium relative z-40" />

                    <button v-if="searchQuery" @click="clearSearch"
                        class="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full bg-slate-200/50 hover:bg-red-100 text-slate-500 hover:text-red-600 transition-all z-50">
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
                            class="absolute top-full mt-3 left-0 w-full bg-white border border-slate-100 rounded-2xl shadow-xl shadow-slate-200/50 z-50 overflow-hidden max-h-72 flex flex-col">

                            <ul v-if="searchSuggestions.length > 0" class="py-2 overflow-y-auto custom-scrollbar">
                                <li v-for="suggestion in searchSuggestions" :key="suggestion.id"
                                    @click="selectSearch(suggestion.name)"
                                    class="flex items-center gap-3 px-4 py-2.5 mx-2 my-1 rounded-xl text-sm font-medium text-slate-600 hover:bg-primary-50 hover:text-primary-700 cursor-pointer transition-all group/item">

                                    <div
                                        class="w-8 h-8 rounded-lg bg-slate-50 group-hover/item:bg-white flex items-center justify-center text-slate-400 group-hover/item:text-primary-500 transition-colors shadow-sm border border-slate-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none"
                                            viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    {{ suggestion.name }}
                                </li>
                            </ul>

                            <div v-else class="px-6 py-8 flex flex-col items-center justify-center text-center">
                                <div class="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                                    <span class="text-xl opacity-50">🧭</span>
                                </div>
                                <p class="text-sm font-bold text-slate-700">No areas found</p>
                                <p class="text-xs text-slate-400 mt-1">Try searching for a different name</p>
                            </div>
                        </div>
                    </Transition>
                </div>

                <button @click="isAreaModalOpen = true"
                    class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 active:scale-95">
                    <span class="text-xl">+</span> Add New Area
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
        <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <v-skeleton-loader type="card" v-for="_ in 6" :key="_" class="rounded-2xl"
                style="background: transparent"></v-skeleton-loader>
        </div>

        <div v-if="!loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
            <AreaCard v-for="area in areas" :key="area.id" :Area="area" />

            <button @click="isAreaModalOpen = true"
                class="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-10 bg-white/40 hover:bg-white hover:border-primary-400 transition-all group min-h-[350px]">
                <div
                    class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary-50 transition-all shadow-sm">
                    <span class="text-3xl text-gray-300 group-hover:text-primary-500">🗺️</span>
                </div>
                <h3 class="font-bold text-slate-700 text-lg">Define New Area</h3>
                <p class="text-sm text-gray-400 mt-2 max-w-[220px] text-center leading-relaxed">
                    Create a sub-zone to assign specialized management teams and track localized issues.
                </p>
            </button>
        </div>

        <v-pagination v-model="currentPage" :length="totalPages" @update:modelValue="fetchAreas" active-color="primary"
            density="comfortable"></v-pagination>

        <AreaModal :is-open="isAreaModalOpen" @close="isAreaModalOpen = false" @save="handleSaveArea" />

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