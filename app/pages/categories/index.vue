<script setup lang="ts">
const isCatModalOpen = ref(false);
const { getAllCategories, createCategory } = useAdminCategory()
const { getAllDepartments } = useAdminDepartment()

// State
const categories = ref<any>([])
const departmentsStore = useState<any>("departmentsItems", () => [])

// Pagination State
const currentPage = ref(1)
const pageSize = ref(5)
const totalPages = ref(1)
const totalCount = ref(0)

// --- Pagination Logic ---
const visiblePages = computed(() => {
    const current = currentPage.value;
    const total = totalPages.value;

    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    if (current <= 3) {
        return [1, 2, 3, 4, '...', total];
    }

    if (current >= total - 2) {
        return [1, '...', total - 3, total - 2, total - 1, total];
    }

    return [1, '...', current - 1, current, current + 1, '...', total];
})

const goToPage = (page: any) => {
    if (page !== '...' && page >= 1 && page <= totalPages.value) {
        currentPage.value = page
        loadCategories() // Fetch new page data
    }
}

// --- Data Fetching ---
const loading = ref(false)
const loadCategories = async () => {
    // Pass the pagination variables to the API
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
    const res = await getAllDepartments()
    departmentsStore.value = res.departments
}

// Create a new category
const addNewCategory = async (newCat: any) => {
    const res = await createCategory({
        name: newCat.name,
        description: newCat.description,
        departmentId: newCat.departmentId
    });

    if (res.success) {
        isCatModalOpen.value = false;

        // Optional: Jump back to page 1 to see the newest category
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
    <div class="min-h-screen bg-[#fcfcfc] p-10 font-sans">
        <header class="flex justify-between items-start mb-8">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-3xl font-bold text-slate-900">Department Management</h1>
                    <div
                        class="bg-slate-800 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        {{ totalCount }} Categories
                    </div>
                </div>
                <p class="text-sm text-gray-500 mt-1">Classify resources and manage taxonomies.</p>
            </div>
            <button @click="isCatModalOpen = true"
                class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2">
                <span class="text-xl">+</span> Add New Category
            </button>
        </header>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            <div v-if="loading" v-for="_ in 5">
                <v-skeleton-loader type="card" style="background: transparent;"></v-skeleton-loader>
            </div>

            <CategoryCard v-for="cat in categories" :key="cat.id" :category="cat" v-else />

            <button @click="isCatModalOpen = true"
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

        <div v-if="totalPages > 1" class="flex justify-center gap-1 mt-6">
            <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1" :class="[
                'w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white transition-colors',
                currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'
            ]">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
            </button>

            <template v-for="(page, index) in visiblePages" :key="index">
                <span v-if="page === '...'" class="px-1 flex items-end justify-center text-gray-400 pb-1">
                    ...
                </span>

                <button v-else @click="goToPage(page)" :class="[
                    'w-8 h-8 flex items-center justify-center rounded text-xs font-bold transition-all',
                    currentPage === page
                        ? 'bg-primary-600 text-white shadow-sm shadow-primary-200 border border-primary-600'
                        : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                ]">
                    {{ page }}
                </button>
            </template>

            <button @click="goToPage(currentPage + 1)" :disabled="currentPage === totalPages" :class="[
                'w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white transition-colors',
                currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'
            ]">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
            </button>
        </div>

        <CategoryModal :is-open="isCatModalOpen" @close="isCatModalOpen = false" @save="addNewCategory" />
    </div>
</template>