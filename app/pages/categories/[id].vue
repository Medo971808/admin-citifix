<script setup lang="ts">
definePageMeta({
    middleware: 'auth-category'
})

const formatCoord = (num: number) => {
    return Math.round(num * 100000) / 100000;
};

const categoryStore = useState<any>("currentCategory", () => null);

const { editCategoryById, deleteCategoryById } = useAdminCategory()
const id = useRoute().params.id

const isCatModalOpen = ref(false)

const handleSaveCat = async (data: { id: string | number, name: string; description: string, departmentId: number }) => {
    await editCategoryById(data)
    isCatModalOpen.value = false

    window.location.reload()
}
</script>

<template>
    <div class="min-h-screen bg-[#f7f9f8] p-10">

        <!-- Header -->
        <div v-if="categoryStore" class="mb-10 flex items-start justify-between">

            <div>
                <h1 class="text-3xl font-bold text-slate-900">
                    {{ categoryStore.name }}
                </h1>

                <p class="text-gray-500 mt-2 max-w-xl">
                    {{ categoryStore.description }}
                </p>

                <p class="text-gray-400 mt-1 text-sm">
                    Department: {{ categoryStore.departmentName }}
                </p>
            </div>

            <div class="flex gap-3">
                <button @click="isCatModalOpen = true"
                    class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                    Edit
                </button>

                <button @click="deleteCategoryById(id as string); navigateTo('/categories')"
                    class="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
                    Delete
                </button>
            </div>

        </div>

        <!-- Reports Title -->
        <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-semibold text-slate-800">
                Reports in this Category
            </h2>

            <span class="text-sm text-gray-400">
                {{ categoryStore?.reports.length || 0 }} reports
            </span>
        </div>

        <!-- Reports Grid -->
        <div v-if="categoryStore?.reports.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div v-for="report in categoryStore.reports" :key="report.id"
                class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition">

                <div class="flex items-center gap-4 mb-4">
                    <img :src="report.imagesUrls?.[0] || '/images/img-1.jpg'"
                        class="w-12 h-12 rounded-full object-cover" />

                    <div>
                        <h3 class="font-semibold text-slate-900">{{ report.title }}</h3>
                        <p class="text-xs text-gray-400">{{ report.areaName }} - {{ report.location }}</p>
                    </div>
                </div>

                <div class="space-y-2 text-sm text-gray-500">
                    <p>{{ report.description }}</p>
                    <p>
                        📍 Latitude: {{ formatCoord(report.latitude) }},
                        Longitude: {{ formatCoord(report.longitude) }}
                    </p>
                </div>

            </div>
        </div>

        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center py-20 text-center">
            <div class="text-4xl mb-4">📝</div>
            <h3 class="text-lg font-semibold text-slate-800">
                No Reports Found
            </h3>
            <p class="text-gray-400 text-sm mt-2">
                This category does not have any reports yet.
            </p>
        </div>

        <CategoryModal :isOpen="isCatModalOpen" @close="isCatModalOpen = false" @save="handleSaveCat" />

    </div>
</template>