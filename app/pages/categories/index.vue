<script setup lang="ts">
const isCatModalOpen = ref(false);
const { getAllCategories, createCategory } = useAdminCategory()
const { getDepartmentsList } = useAdminDepartment()

// State
const categories = ref<any>([])
const departmentsStore = useState<any>("departmentsItems", () => [])

// --- View State ---
const viewMode = ref<'grid' | 'list'>('grid')

// --- Filtering State ---
const filterButtons = ['all', 'active', 'inactive'];
const currentFilter = ref('All Categories');

const filteredCategories = computed(() => {
    if (currentFilter.value === 'All Categories') {
        return categories.value
    }

    return categories.value.filter((cat: any) => {
        if (typeof cat.status === 'string') {
            return cat.status.toLowerCase() === currentFilter.value.toLowerCase()
        }

        if (currentFilter.value === 'Active') return cat.isActive === true;
        if (currentFilter.value === 'Inactive') return cat.isActive === false;

        return false;
    })
})

// Pagination State
const currentPage = ref(1)
const pageSize = ref(6)
const totalPages = ref(0)
const totalCount = ref(0)

// --- Data Fetching ---
const loading = ref(false)

const loadCategories = async () => {
    loading.value = true

    const res = await getAllCategories(currentPage.value, pageSize.value)
    if (res.success) {
        categories.value = res.categories
        totalPages.value = res.totalPages || 1
        totalCount.value = res.totalCount || 0
    } else {
        console.error("Failed to fetch categories:", res.err);
    }
    loading.value = false
}

const loadDepartments = async () => {
    const res = await getDepartmentsList()
    departmentsStore.value = res
}

watch(currentFilter, () => {
    currentPage.value = 1
    loadCategories()
})

// Create a new category
const addNewCategory = async (newCat: any) => {
    const res = await createCategory({
        name: newCat.name,
        description: newCat.description,
        departmentId: newCat.departmentId
    });

    if (res.success) {
        isCatModalOpen.value = false;
        currentFilter.value = 'All Categories';
        currentPage.value = 1;
        await loadCategories();
    } else {
        console.error("Failed to create category:", res.err);
    }
};

onMounted(() => {
    loadCategories()
    loadDepartments()
});
</script>

<template>
    <div class="min-h-screen bg-white p-4 sm:p-6 lg:p-10 font-sans">

        <div class="text-xs font-semibold text-gray-400 mb-4 tracking-wide uppercase">
            <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
            <span class="mx-1">></span>
            <span class="text-emerald-600 pointer-events-none">{{ $t('nav.categories') }}</span>
        </div>

        <header class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-8">
            <div>
                <div class="flex flex-wrap items-center gap-3 mb-2">
                    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{{
                        $t('categories.index.title') }}</h1>
                    <div v-if="totalCount" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ $t('categories.index.count', { count: totalCount }, totalCount) }}
                    </div>
                </div>
                <p class="text-xs sm:text-sm text-gray-500 mt-1">{{ $t('categories.index.subtitle') }}</p>
            </div>

            <div class="w-full sm:w-auto">
                <button @click="isCatModalOpen = true"
                    class="w-full sm:w-auto justify-center bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 active:scale-95 shrink-0">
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

            <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm shrink-0 self-end xl:self-auto">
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
                <CategoryCard v-for="cat in filteredCategories" :key="`grid-${cat.id}`" :category="cat" />
            </template>
            <template v-else>
                <CategoryListItem v-for="cat in filteredCategories" :key="`list-${cat.id}`" :category="cat" />
            </template>

            <div v-if="filteredCategories.length === 0"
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
                v-if="viewMode === 'grid' && (currentPage === totalPages || totalPages === 0) && filteredCategories.length !== 0"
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
                v-if="viewMode === 'list' && (currentPage === totalPages || totalPages === 0) && filteredCategories.length !== 0"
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
    </div>
</template>

<style scoped>
/* Hide scrollbar for Chrome, Safari and Opera */
.hide-scrollbar::-webkit-scrollbar {
    display: none;
}

/* Hide scrollbar for IE, Edge and Firefox */
.hide-scrollbar {
    -ms-overflow-style: none;
    /* IE and Edge */
    scrollbar-width: none;
    /* Firefox */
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