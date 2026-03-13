<script setup lang="ts">
definePageMeta({
    ssr: false
})

const { getAllDepartments } = useAdminDepartment()
const { getCategoryById, editCategoryById, deleteCategoryById } = useAdminCategory()

const formatCoord = (num: number) => {
    return Math.round(num * 100000) / 100000;
};

const categoryStore = ref<any>([])

const loading = ref(false)

const loadCategoryDetails = async () => {
    loading.value = true

    const res = await getCategoryById(id)
    await getAllDepartments()

    categoryStore.value = res.category

    loading.value = false
}

const editCategory = async (newCat: any) => {
    const res = await editCategoryById({
        id,
        name: newCat.name,
        description: newCat.description,
        departmentId: newCat.departmentId
    });

    if (res.success) {
        isCatModalOpen.value = false;

        await loadCategoryDetails();
    } else {
        console.error("Failed to edit category:", res.err);
    }
}

const id = useRoute().params.id as string | number

const isCatModalOpen = ref(false)

const handleSaveCat = async (newCat: any) => {
    await editCategory(newCat)
}

onMounted(() => {
    loadCategoryDetails()
})
</script>

<template>
    <div class="min-h-screen p-6 lg:p-10 font-sans">
        <div class="max-w-7xl mx-auto space-y-8">

            <div v-if="categoryStore"
                class="bg-white rounded-3xl p-8 border border-slate-200/60 shadow-sm relative overflow-hidden">
                <div
                    class="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/3">
                </div>

                <div class="relative flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div v-if="loading" class="w-full md:w-2/3">
                        <v-skeleton-loader boilerplate type="heading, paragraph"></v-skeleton-loader>
                    </div>

                    <div v-else class="space-y-4 max-w-2xl">
                        <div class="flex items-center gap-3">
                            <h1 class="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                                {{ categoryStore.name }}
                            </h1>
                            <span
                                class="px-2.5 py-1 bg-slate-100 text-slate-500 text-[10px] font-mono rounded-lg uppercase tracking-widest border border-slate-200">
                                ID: {{ id }}
                            </span>
                        </div>

                        <p class="text-slate-500 text-lg leading-relaxed">
                            {{ categoryStore.description }}
                        </p>

                        <div
                            class="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-xl">
                            <span class="text-xs text-blue-400 uppercase font-bold tracking-wider">Department:</span>
                            <span class="text-sm font-bold text-blue-700">{{ categoryStore.departmentName }}</span>
                        </div>
                    </div>

                    <div class="flex gap-3 shrink-0">
                        <button @click="isCatModalOpen = true"
                            class="px-5 py-2.5 text-sm font-bold bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm flex items-center gap-2">
                            <span>✏️</span> Edit
                        </button>

                        <button @click="deleteCategoryById(id as string); navigateTo('/categories')"
                            class="px-5 py-2.5 text-sm font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all flex items-center gap-2">
                            <span>🗑️</span> Delete
                        </button>
                    </div>
                </div>
            </div>

            <hr class="border-slate-200/60" />

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-800">Linked Reports</h2>
                    <p class="text-sm text-slate-500 mt-1">Manage all issues filed under this category.</p>
                </div>

                <div
                    class="bg-slate-800 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                    {{ categoryStore?.reports?.length || 0 }} Reports
                </div>
            </div>

            <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <v-skeleton-loader type="card" v-for="_ in 6" :key="_" class="rounded-2xl"></v-skeleton-loader>
            </div>

            <div v-else-if="categoryStore?.reports?.length"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div v-for="report in categoryStore.reports" :key="report.id"
                    class="group flex flex-col bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 h-full">

                    <div class="flex items-start gap-4 mb-5">
                        <img :src="report.imagesUrls?.[0] || '/images/img-1.jpg'"
                            class="w-16 h-16 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0 border border-slate-100" />

                        <div class="flex-1 min-w-0">
                            <h3
                                class="font-bold text-slate-900 text-lg truncate group-hover:text-blue-600 transition-colors">
                                {{ report.title }}
                            </h3>
                            <p class="text-[11px] text-slate-400 uppercase font-bold tracking-wider mt-1 truncate">
                                {{ report.areaName }} • {{ report.location }}
                            </p>
                        </div>
                    </div>

                    <p class="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-6 flex-grow">
                        {{ report.description }}
                    </p>

                    <div class="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                        <div class="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                            <span class="text-blue-500 text-sm">📍</span>
                            <div class="text-[11px] font-mono text-slate-500 font-medium">
                                {{ formatCoord(report.latitude) }}, {{ formatCoord(report.longitude) }}
                            </div>
                        </div>

                        <div
                            class="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                            <span class="text-slate-400 group-hover:text-blue-500 transition-colors">→</span>
                        </div>
                    </div>

                </div>
            </div>

            <div v-else
                class="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div class="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner mb-5">
                    <span class="text-4xl">📝</span>
                </div>
                <h3 class="text-xl font-bold text-slate-800">No Reports Found</h3>
                <p class="text-slate-400 text-sm mt-2 max-w-sm">
                    This category is currently empty. Any newly filed reports under this category will appear here.
                </p>
            </div>

        </div>

        <CategoryModal :isOpen="isCatModalOpen" :initial-data="categoryStore" @close="isCatModalOpen = false"
            @save="handleSaveCat" />
    </div>
</template>