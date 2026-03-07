<script setup lang="ts">
const isDeptModalOpen = ref(false);

// Departments List State
const departments = ref([
    {
        id: 'DEPT-101',
        name: 'Public Works',
        status: 'ACTIVE',
        image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600',
        stats: { staff: 45, managers: 4, issues: 12 }
    },
    {
        id: 'DEPT-102',
        name: 'Sanitation & Waste',
        status: 'RESTRUCTURING',
        image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600',
        stats: { staff: 82, managers: 6, issues: 34 }
    },
    {
        id: 'DEPT-103',
        name: 'Parks & Recreation',
        status: 'PLANNED',
        image: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=600',
        stats: { staff: 0, managers: 0, issues: 0 }
    }
]);

// Logic to handle saving from the modal
const handleSaveDept = (newDeptData: any) => {
    const newEntry: any = {
        id: `DEPT-${Math.floor(Math.random() * 900) + 100}`,
        name: newDeptData.name,
        status: 'ACTIVE', // Default for new departments
        stats: { staff: 0, managers: 0, issues: 0 }
    };

    departments.value.push(newEntry);
    isDeptModalOpen.value = false;
};
</script>

<template>
    <div class="min-h-screen bg-[#fcfcfc] p-10 font-sans">

        <header class="flex justify-between items-start mb-8">
            <div>
                <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Department Management</h1>
                <p class="text-sm text-gray-500 mt-1">Configure and monitor administrative departments and their staff.
                </p>
            </div>
            <div class="flex items-center gap-4">
                <div class="relative hidden lg:block">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                    <input type="text" placeholder="Search departments..."
                        class="pl-11 pr-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:ring-2 focus:ring-emerald-500/20 outline-none w-64 transition-all" />
                </div>
                <button @click="isDeptModalOpen = true"
                    class="bg-[#5E9182] hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2 active:scale-95">
                    <span class="text-xl">+</span> Add Department
                </button>
            </div>
        </header>

        <div class="flex items-center justify-between mb-10">
            <div class="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm">
                <button class="px-5 py-2 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-sm">All
                    Departments</button>
                <button
                    class="px-5 py-2 rounded-lg text-gray-400 text-sm font-medium hover:text-gray-600">Active</button>
                <button
                    class="px-5 py-2 rounded-lg text-gray-400 text-sm font-medium hover:text-gray-600">Restructuring</button>
            </div>

            <div class="text-sm text-gray-400 font-medium">
                Showing <span class="text-slate-800">{{ departments.length }}</span> departments
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            <DepartmentCard v-for="dept in departments" :key="dept.id" :Department="dept" />

            <button @click="isDeptModalOpen = true"
                class="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-10 bg-white/40 hover:bg-white hover:border-emerald-400 transition-all group min-h-[350px]">
                <div
                    class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-emerald-50 transition-all shadow-sm">
                    <span class="text-3xl text-gray-300 group-hover:text-emerald-500">🏢</span>
                </div>
                <h3 class="font-bold text-slate-700 text-lg">Create Department</h3>
                <p class="text-sm text-gray-400 mt-2 max-w-[220px] text-center leading-relaxed">
                    Establish a new administrative branch to handle specific city operations.
                </p>
            </button>

        </div>

        <DepartmentModal :is-open="isDeptModalOpen" @close="isDeptModalOpen = false" @save="handleSaveDept" />

    </div>
</template>

<style scoped>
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