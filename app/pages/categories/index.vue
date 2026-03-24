<script setup lang="ts">
const isCatModalOpen = ref(false);
const { getAllCategories, createCategory } = useAdminCategory()
const { getDepartmentsList } = useAdminDepartment()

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

// State
const categories = ref<any>([])
const departmentsStore = useState<any>("departmentsItems", () => [])

// --- View State ---
const viewMode = ref<'grid' | 'list'>('grid')

// --- Filtering State ---
const filterButtons = ['all', 'active', 'inactive'];
const currentFilter = ref('All Categories');

// --- Search State & Logic ---
const searchQuery = ref('')
const isSearchDropdownOpen = ref(false)
const allCategoriesList = ref<any>([])

const searchSuggestions = computed(() => {
    if (!searchQuery.value) {
        return allCategoriesList.value.slice(0, 5)
    }

    const query = searchQuery.value.toLowerCase()
    return allCategoriesList.value.filter((cat: any) =>
        cat.name?.toLowerCase().includes(query) || cat.description?.toLowerCase().includes(query)
    ).slice(0, 10)
})

const fetchSearchSuggestions = async () => {
    const res = await getAllCategories({ page: 1, pageSize: 1000 })
    if (res.success && res.categories) {
        allCategoriesList.value = res.categories
    }
}

const handleSearchInput = () => {
    isSearchDropdownOpen.value = true
}

const triggerSearch = () => {
    isSearchDropdownOpen.value = false
    currentPage.value = 1
    loadCategories()
}

const clearSearch = () => {
    searchQuery.value = ''
    triggerSearch()
}

const currentPage = ref(1)
const pageSize = ref(6)
const totalPages = ref(0)
const totalCount = ref(0)

const loading = ref(false)

const loadCategories = async () => {
    loading.value = true

    const statusParam = currentFilter.value === 'All Categories'
        ? ''
        : currentFilter.value;

    const res = await getAllCategories({
        page: currentPage.value,
        pageSize: pageSize.value,
        status: statusParam,
        searchQuery: searchQuery.value
    })

    if (res.success) {
        categories.value = res.categories
        totalPages.value = res.totalPages || 1
        totalCount.value = res.totalCount || 0
    } else {
        showMessage(`${res.err}`, 'error');
    }
    loading.value = false
}

const loadDepartments = async () => {
    const res = await getDepartmentsList()
    departmentsStore.value = res.data
}

watch(currentFilter, () => {
    currentPage.value = 1
    loadCategories()
})

interface CategoryFormData {
    name: { en: string; ar: string };
    description: { en: string; ar: string };
    departmentId: string | number;
}

const addNewCategory = async (newCat: CategoryFormData) => {
    const payload: CreateCategory = {
        nameEn: newCat.name.en,
        nameAr: newCat.name.ar,
        descriptionEn: newCat.description.en,
        descriptionAr: newCat.description.ar,
        departmentId: Number(newCat.departmentId)
    };
    const res = await createCategory(payload);
    if (res.success) {
        isCatModalOpen.value = false;
        currentFilter.value = 'All Categories';
        searchQuery.value = '';
        currentPage.value = 1;
        await loadCategories();
        if (typeof fetchSearchSuggestions === 'function') {
            await fetchSearchSuggestions();
        }
    } else {
        showMessage(`${res.err}`, 'error');
    }
};

onMounted(() => {
    loadCategories()
    loadDepartments()
    fetchSearchSuggestions()
});
</script>

<template>
    <div class="min-h-screen bg-white p-4 sm:p-6 lg:p-10 font-sans">

        <div class="text-xs font-semibold text-gray-400 mb-4 tracking-wide uppercase">
            <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
            <span class="mx-1">></span>
            <span class="text-emerald-600 pointer-events-none">{{ $t('nav.categories') }}</span>
        </div>

        <header class="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">
            <div>
                <div class="flex flex-wrap items-center gap-3 mb-2">
                    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                        {{ $t('categories.index.title') }}
                    </h1>
                    <div v-if="totalCount" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ $t('categories.index.count', { count: totalCount }, totalCount) }}
                    </div>
                </div>
                <p class="text-xs sm:text-sm text-gray-500 mt-1">{{ $t('categories.index.subtitle') }}</p>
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
                        :placeholder="$t('categories.index.searchPlaceholder')"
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
                                    @click="isSearchDropdownOpen = false; $router.push(`/categories/${suggestion.id}`)"
                                    class="flex items-center gap-3 px-4 py-2.5 mx-2 my-1 rounded-xl text-sm font-medium text-slate-600 hover:bg-primary-50 hover:text-primary-700 cursor-pointer transition-all group/item">

                                    <div
                                        class="w-8 h-8 rounded-lg bg-slate-50 group-hover/item:bg-white flex items-center justify-center text-slate-400 group-hover/item:text-primary-500 transition-colors shadow-sm border border-slate-100 flex-shrink-0">
                                        <span class="text-lg leading-none">🏷️</span>
                                    </div>
                                    <span class="truncate">{{ suggestion.name }}</span>
                                </li>
                            </ul>

                            <div v-else class="px-6 py-8 flex flex-col items-center justify-center text-center">
                                <div class="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                                    <span class="text-xl opacity-50">🧭</span>
                                </div>
                                <p class="text-sm font-bold text-slate-700">{{ $t('categories.index.noCategoriesFound')
                                }}</p>
                            </div>
                        </div>
                    </Transition>
                </div>

                <button @click="isCatModalOpen = true"
                    class="w-full sm:w-auto justify-center bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 shrink-0 active:scale-95">
                    <span class="text-xl leading-none">+</span> {{ $t('categories.index.addNew') }}
                </button>
            </div>
        </header>

        <div class="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 mb-8">

            <div class="w-full xl:w-auto overflow-x-auto hide-scrollbar pb-1 -mb-1">
                <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm w-max min-w-full sm:min-w-0">
                    <button v-for="filter in filterButtons" :key="filter"
                        @click="currentFilter = filter === 'all' ? 'All Categories' : filter.charAt(0).toUpperCase() + filter.slice(1)"
                        :class="[
                            'px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm transition-all whitespace-nowrap flex-1 sm:flex-none text-center',
                            (currentFilter === 'All Categories' && filter === 'all') || (currentFilter.toLowerCase() === filter)
                                ? 'bg-primary-50 text-primary-700 font-bold'
                                : 'text-gray-400 font-medium hover:text-gray-600'
                        ]">
                        {{ $t('categories.index.filters.' + filter) }}
                    </button>
                </div>
            </div>

            <div class="flex bg-white p-1 rounded-lg border border-gray-100 shadow-sm shrink-0 self-end xl:self-auto">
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
            :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-10' : 'flex flex-col gap-4 mb-10'">
            <v-skeleton-loader v-for="_ in 6" :key="_"
                :type="viewMode === 'grid' ? 'card' : 'list-item-avatar-two-line'" class="rounded-3xl"
                style="background: transparent;"></v-skeleton-loader>
        </div>

        <div v-if="!loading"
            :class="viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-10 stagger-grid' : 'flex flex-col gap-4 mb-10 stagger-grid'">

            <template v-if="viewMode === 'grid'">
                <CategoryCard v-for="cat in categories" :key="`grid-${cat.id}`" :category="cat" />
            </template>
            <template v-else>
                <CategoryListItem v-for="cat in categories" :key="`list-${cat.id}`" :category="cat" />
            </template>

            <div v-if="categories.length === 0"
                :class="viewMode === 'grid' ? 'col-span-full py-12 text-center text-slate-500' : 'py-12 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200'">
                <span class="text-4xl block mb-3">📭</span>
                <p class="font-bold text-base sm:text-lg text-slate-700">
                    {{ $t('categories.index.empty.noFilterResults', {
                        filter: $t('categories.index.filters.' +
                            (currentFilter === 'All Categories' ? 'all' : currentFilter.toLowerCase()))
                    }) }}
                </p>
            </div>

            <button @click="isCatModalOpen = true"
                v-if="viewMode === 'grid' && (currentPage === totalPages || totalPages === 0) && categories.length !== 0"
                class="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-6 sm:p-10 bg-white/40 hover:bg-white hover:border-primary-400 transition-all group min-h-[250px] sm:min-h-[350px]">
                <div
                    class="w-14 h-14 sm:w-16 sm:h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary-50 transition-all shadow-sm">
                    <span class="text-2xl sm:text-3xl text-gray-300 group-hover:text-primary-500">📂</span>
                </div>
                <h3 class="font-bold text-slate-700 text-base sm:text-lg">{{ $t('categories.index.defineNew') }}</h3>
                <p class="text-xs sm:text-sm text-gray-400 mt-2 max-w-[220px] text-center leading-relaxed">
                    {{ $t('categories.index.defineNewDesc') }}
                </p>
            </button>

            <button @click="isCatModalOpen = true"
                v-if="viewMode === 'list' && (currentPage === totalPages || totalPages === 0) && categories.length !== 0"
                class="w-full bg-white rounded-2xl p-4 flex items-center justify-center gap-3 border-2 border-dashed border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-300 group">
                <div
                    class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                    <span class="text-lg sm:text-xl text-slate-400 group-hover:text-primary-600">+</span>
                </div>
                <span class="font-bold text-sm sm:text-base text-slate-600 group-hover:text-primary-700">{{
                    $t('categories.index.defineNew')
                    }}</span>
            </button>

        </div>

        <v-pagination v-if="totalPages > 0" v-model="currentPage" :length="totalPages"
            @update:modelValue="loadCategories" active-color="primary" density="comfortable"></v-pagination>

        <CategoryModal :isOpen="isCatModalOpen" @close="isCatModalOpen = false" @save="addNewCategory" />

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