<script setup lang="ts">
const isCatModalOpen = ref(false);
const { getAllCategories, createCategory } = useAdminCategory()
const { getDepartmentsList } = useAdminDepartment()

// State
const categories = ref<any>([])
const departmentsStore = useState<any>("departmentsItems", () => [])

// --- Filtering State ---
const filters = ['All Categories', 'Active', 'Inactive']
const currentFilter = ref('All Categories')

const filteredCategories = computed(() => {
    if (currentFilter.value === 'All Categories') {
        return categories.value
    }

    return categories.value.filter((cat: any) => {
        if (typeof cat.status === 'string') {
            return cat.status.toLowerCase() === currentFilter.value.toLowerCase()
        }

        // If it sends a boolean like isActive: true/false:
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

    // Fetch categories (add filter parameter here if your API handles filtering backend-side)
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

// Watch for filter changes to reset pagination (if filtering via API)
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
        currentFilter.value = 'All Categories'; // Reset filter to show the new item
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
    <div class="min-h-screen bg-white p-10 font-sans">

        <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
            <NuxtLink to="/">Home</NuxtLink> <span class="mx-1">></span>
            <span class="text-emerald-600 pointer-events-none">Categories</span>
        </div>

        <header class="flex justify-between items-start mb-8">
            <div>
                <div class="flex items-center gap-3 mb-2">
                    <h1 class="text-3xl font-bold text-slate-900 tracking-tight">Category Management</h1>
                    <div v-if="totalCount" style="background-color: rgb(50, 50, 50)"
                        class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ totalCount > 1 ? `${totalCount} Categories` : '1 Category' }}
                    </div>
                </div>
                <p class="text-sm text-gray-500 mt-1">Classify resources and manage taxonomies.</p>
            </div>

            <div class="flex items-center gap-4">
                <button @click="isCatModalOpen = true"
                    class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2 active:scale-95">
                    <span class="text-xl">+</span> Add New Category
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

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10" v-if="loading">
            <div v-for="_ in 6" :key="_">
                <v-skeleton-loader type="card" style="background: transparent;"></v-skeleton-loader>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10" v-if="!loading">

            <CategoryCard v-for="cat in filteredCategories" :key="cat.id" :category="cat" />

            <div v-if="filteredCategories.length === 0" class="col-span-full py-12 text-center text-slate-500">
                <span class="text-4xl block mb-3">📭</span>
                <p class="font-bold text-lg text-slate-700">No {{ currentFilter.toLowerCase() }} found.</p>
            </div>

            <button @click="isCatModalOpen = true" v-if="filteredCategories.length > 0"
                class="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-10 bg-white/40 hover:bg-white hover:border-primary-400 transition-all group min-h-[350px]">
                <div
                    class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary-50 transition-all shadow-sm">
                    <span class="text-3xl text-gray-300 group-hover:text-primary-500">📂</span>
                </div>
                <h3 class="font-bold text-slate-700 text-lg">Define New Category</h3>
                <p class="text-sm text-gray-400 mt-2 max-w-[220px] text-center leading-relaxed">
                    Set up a sub-zone to manage teams and monitor local issues.
                </p>
            </button>
        </div>

        <v-pagination v-if="totalPages > 0" v-model="currentPage" :length="totalPages"
            @update:modelValue="loadCategories" active-color="primary" density="comfortable"></v-pagination>

        <CategoryModal :isOpen="isCatModalOpen" @close="isCatModalOpen = false" @save="addNewCategory" />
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