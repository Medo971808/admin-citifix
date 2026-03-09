<script setup lang="ts">
definePageMeta({
    middleware: 'auth-all-categories',
})

const isCatModalOpen = ref(false);

const { getAllCategories, createCategory } = useAdminCategory();

const categoriesStore = useState<any>("categoriesItems", () => []);

const loadCategories = async () => {
    const res = await getAllCategories();
    window.location.reload()
};

const addNewCategory = async (newCat: any) => {
    await createCategory({
        name: newCat.name,
        description: newCat.description,
        departmentId: newCat.departmentId
    });

    await loadCategories();
};
</script>

<template>
    <div class="min-h-screen bg-[#fcfcfc] p-10 font-sans">
        <header class="flex justify-between items-start mb-8">
            <div>
                <h1 class="text-2xl font-bold text-slate-900">Categories Management</h1>
                <p class="text-sm text-gray-500 mt-1">Classify resources and manage taxonomies.</p>
            </div>
            <button @click="isCatModalOpen = true"
                class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2">
                <span class="text-xl">+</span> Add New Category
            </button>
        </header>

        <div v-if="categoriesStore.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <CategoryCard v-for="cat in categoriesStore" :key="cat.id" :category="cat" />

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

        <CategoryModal :is-open="isCatModalOpen" @close="isCatModalOpen = false" @save="addNewCategory" />
    </div>
</template>