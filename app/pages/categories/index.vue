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
const totalPages = ref(0)
const totalCount = ref(0)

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
    <div class="min-h-screen bg-white p-10 font-sans">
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
            <div v-if="loading" v-for="_ in 6">
                <v-skeleton-loader type="card" style="background: transparent;"></v-skeleton-loader>
            </div>

            <CategoryCard v-for="cat in categories" :key="cat.id" :category="cat" v-else />

            <button @click="isCatModalOpen = true" v-if="!loading"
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

        <v-pagination v-model="currentPage" :length="totalPages" @update:modelValue="loadCategories"
            active-color="primary" density="comfortable"></v-pagination>

        <CategoryModal :is-open="isCatModalOpen" @close="isCatModalOpen = false" @save="addNewCategory" />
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