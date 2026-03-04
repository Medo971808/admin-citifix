<script setup lang="ts">
import type { an } from 'vue-router/dist/router-CWoNjPRp.mjs';

// State for the Area Modal
const isAreaModalOpen = ref(false);

// Mock Data for areas (needed for the selection dropdown in the modal)
const availableareas = [
    { id: 'REG-001', name: 'Downtown Core' },
    { id: 'REG-002', name: 'North Side Residential' },
    { id: 'REG-003', name: 'Industrial Zone' }
];

// Areas List State
const areas = ref([
    {
        id: 'AREA-101',
        name: 'Central Business District',
        status: 'ACTIVE',
        image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600',
        stats: { depts: 5, managers: 12, issues: 42 }
    },
    {
        id: 'AREA-102',
        name: 'Greenview Park',
        status: 'MAINTENANCE',
        image: 'https://images.unsplash.com/photo-1585829365235-ce302bb2b19e?w=600',
        stats: { depts: 3, managers: 6, issues: 89 }
    },
    {
        id: 'AREA-103',
        name: 'East Pier Extension',
        status: 'PLANNED',
        image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600',
        stats: { depts: 0, managers: 0, issues: 0 }
    }
]);

// Logic to handle saving from the modal
const handleSaveArea = (newAreaData: any) => {
    // Creating a new area object from modal data
    const newEntry: any = {
        id: `AREA-${Math.floor(Math.random() * 900) + 100}`,
        name: newAreaData.name,
        status: 'ACTIVE', // Default for new areas
        stats: { depts: 0, managers: 0, issues: 0 }
    };

    areas.value.push(newEntry);
    isAreaModalOpen.value = false;
};
</script>

<template>
    <div class="min-h-screen bg-[#fcfcfc] p-10 font-sans">

        <header class="flex justify-between items-start mb-8">
            <div>
                <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Areas Management</h1>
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
            <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm">
                <button class="px-5 py-2 rounded-lg bg-primary-50 text-primary-700 font-bold text-sm">All Areas</button>
                <button
                    class="px-5 py-2 rounded-lg text-gray-400 text-sm font-medium hover:text-gray-600">Active</button>
                <button
                    class="px-5 py-2 rounded-lg text-gray-400 text-sm font-medium hover:text-gray-600">Maintenance</button>
            </div>

            <div class="text-sm text-gray-400 font-medium">
                Showing <span class="text-slate-800">{{ areas.length }}</span> zones
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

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

        <AreaModal :is-open="isAreaModalOpen" :areas="availableareas" @close="isAreaModalOpen = false"
            @save="handleSaveArea" />

    </div>
</template>

<style scoped>
/* Optional: Smooth entry for the grid */
.grid>* {
    animation: slideUp 0.4s ease-out forwards;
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