<script setup lang="ts">

const { getAllAreas, createArea } = useAdminArea()

const filters = ['All Areas', 'Active', 'Inactive', 'Planned', 'Maintenance']
const currentFilter = ref('All Areas')

// Computed property that automatically filters the areas based on the selected tab
const filteredAreas = computed(() => {
    if (currentFilter.value === 'All Areas') {
        return areas.value
    }

    return areas.value.filter((area: any) =>
        area.status?.toLowerCase() === currentFilter.value.toLowerCase()
    )
})

watch(currentFilter, () => {
    currentPage.value = 1
    fetchAreas()
})

// State for the Area Modal
const isAreaModalOpen = ref(false)

// State for API Data
const areas = ref<any>([])
const currentPage = ref(1)
const pageSize = ref(5)
const totalAreas = ref<any>(0)
const totalPages = ref<any>(0)
const loading = ref(true)

// Fetch areas from the backend
const fetchAreas = async () => {
    loading.value = true
    const response = await getAllAreas(currentPage.value, pageSize.value)

    if (response.success) {
        areas.value = response.areas
        totalAreas.value = response.totalCount
        totalPages.value = response.totalPages
    } else {
        console.error('Failed to load areas:', response.err)
        // TODO: Add a toast notification here to alert the user of the error
    }
    loading.value = false
}

// Initial Fetch
onMounted(() => {
    fetchAreas()
})

// Logic to handle saving from the modal
const handleSaveArea = async (newAreaData: any) => {
    const payload = {
        name: newAreaData.name,
        description: newAreaData.description
    }

    const response = await createArea(payload)

    if (response.success) {
        isAreaModalOpen.value = false
        await fetchAreas() // Re-fetch the list to show the newly added area
    } else {
        console.error('Failed to create area:', response.err)
        // TODO: Handle error state (e.g., show an error message in the modal)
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
                <div class="relative hidden lg:block">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                    <input type="text" placeholder="Search areas..."
                        class="pl-11 pr-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:ring-2 focus:ring-primary-500/20 outline-none w-64 transition-all" />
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
            <AreaCard v-for="area in filteredAreas" :key="area.id" :Area="area" />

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