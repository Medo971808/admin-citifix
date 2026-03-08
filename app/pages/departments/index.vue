<script setup lang="ts">
const { getAllDepartments, createDepartment } = useAdminDepartment()

const isDeptModalOpen = ref(false)

const loadDepartments = async () => {
    await getAllDepartments()
}

definePageMeta({
    middleware: 'auth-all-departments'
})

const departmentsStore = useState<any>('departmentsItems')
    
const handleSaveDept = async (data: { name: string; description: string }) => {
    await createDepartment(data)
    await loadDepartments()
    isDeptModalOpen.value = false
}
</script>

<template>
    <div class="min-h-screen bg-[#f7f9f8] p-10">

        <!-- Header -->
        <header class="flex items-center justify-between mb-12">
            <div>
                <h1 class="text-3xl font-bold text-slate-900">Department Management</h1>
                <p class="text-gray-500 text-sm mt-1">Manage and monitor all administrative departments.</p>
            </div>
            <button @click="isDeptModalOpen = true"
                class="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center gap-2">
                <span class="text-xl">+</span> Add New Department
            </button>
        </header>

        <!-- Departments -->
        <div v-if="departmentsStore.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <DepartmentCard v-for="dept in departmentsStore" :key="dept.id" :Department="dept" :id="dept.id" />
        </div>

        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center py-24 text-center">
            <div class="w-20 h-20 bg-white shadow rounded-full flex items-center justify-center text-3xl mb-4">🏢</div>
            <h3 class="text-lg font-semibold text-slate-800">No Departments Yet</h3>
            <p class="text-gray-400 text-sm mt-2">Start by creating your first department.</p>
            <button @click="isDeptModalOpen = true" class="mt-6 bg-[#5E9182] text-white px-6 py-2 rounded-xl">Create
                Department</button>
        </div>

        <!-- Modal -->
        <DepartmentModal :isOpen="isDeptModalOpen" @close="isDeptModalOpen = false" @save="handleSaveDept" />

    </div>
</template>