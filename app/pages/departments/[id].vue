<script setup lang="ts">
const { editDepartmentById, deleteDepartmentById, getDepartmentById } = useAdminDepartment()

const department = ref<any>(null)
const loading = ref(false)
const id = useRoute().params.id as string | number

const loadDepartments = async () => {
    loading.value = true
    try {
        const res = await getDepartmentById(id)
        department.value = res
    } catch (error) {
        console.error("Failed to load department", error)
    }
    loading.value = false
}

const isDeptModalOpen = ref(false)

const handleSaveDept = async (data: { id: string | number, name: string; description: string }) => {
    await editDepartmentById(data)
    isDeptModalOpen.value = false
    await loadDepartments()
}

onMounted(() => {
    loadDepartments()
})
</script>

<template>
    <div class="min-h-screen bg-[#f8fafc] p-6 lg:p-10 font-sans">
        <div class="max-w-7xl mx-auto space-y-8">

            <div v-if="department || loading"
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
                                {{ department.name }}
                            </h1>
                            <span
                                class="px-2.5 py-1 bg-slate-100 text-slate-500 text-[10px] font-mono rounded-lg uppercase tracking-widest border border-slate-200">
                                ID: {{ id }}
                            </span>
                        </div>

                        <p class="text-slate-500 text-lg leading-relaxed">
                            {{ department.description }}
                        </p>
                    </div>

                    <div v-if="!loading" class="flex gap-3 shrink-0">
                        <button @click="isDeptModalOpen = true"
                            class="px-5 py-2.5 text-sm font-bold bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm flex items-center gap-2">
                            <span>✏️</span> Edit
                        </button>

                        <button @click="deleteDepartmentById(id as string); navigateTo('/departments')"
                            class="px-5 py-2.5 text-sm font-bold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all flex items-center gap-2">
                            <span>🗑️</span> Delete
                        </button>
                    </div>
                </div>
            </div>

            <hr class="border-slate-200/60" />

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-800">Department Workers</h2>
                    <p class="text-sm text-slate-500 mt-1">Manage personnel assigned to this department.</p>
                </div>

                <div
                    class="bg-slate-800 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                    {{ department?.workers?.length || 0 }} Workers
                </div>
            </div>

            <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <v-skeleton-loader type="card" v-for="_ in 6" :key="_" class="rounded-2xl"></v-skeleton-loader>
            </div>

            <div v-else-if="department?.workers?.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div v-for="worker in department.workers" :key="worker.id"
                    class="group flex flex-col bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 h-full">

                    <div class="flex items-start gap-4 mb-5">
                        <img :src="worker.profileImage || `/images/users.png`"
                            class="w-16 h-16 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0 border border-slate-100" />

                        <div class="flex-1 min-w-0 pt-1">
                            <h3
                                class="font-bold text-slate-900 text-lg truncate group-hover:text-blue-600 transition-colors">
                                {{ worker.fullName }}
                            </h3>
                            <p
                                class="text-[11px] text-blue-500 uppercase font-bold tracking-wider mt-0.5 truncate bg-blue-50 inline-block px-2 py-0.5 rounded-md">
                                {{ worker.role }}
                            </p>
                        </div>
                    </div>

                    <div class="space-y-3 text-sm text-slate-500 mb-6 flex-grow">
                        <div class="flex items-center gap-2">
                            <span class="text-slate-300">📧</span>
                            <span class="truncate">{{ worker.email }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="text-slate-300">📞</span>
                            <span>{{ worker.phoneNumber }}</span>
                        </div>
                        <div class="flex items-start gap-2">
                            <span class="text-slate-300 mt-0.5">📍</span>
                            <span class="line-clamp-2 leading-tight">{{ worker.address }}</span>
                        </div>
                    </div>

                    <div class="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                        <span v-if="worker.verified"
                            class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-1 rounded-lg">
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Verified
                        </span>
                        <span v-else
                            class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-lg">
                            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span> Unverified
                        </span>

                        <span
                            class="text-xs font-medium text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            Age {{ worker.age }}
                        </span>
                    </div>

                </div>
            </div>

            <div v-else
                class="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div class="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner mb-5">
                    <span class="text-4xl opacity-80">👷</span>
                </div>
                <h3 class="text-xl font-bold text-slate-800">No Workers Assigned</h3>
                <p class="text-slate-400 text-sm mt-2 max-w-sm">
                    This department currently has no personnel. Add workers to start managing this team.
                </p>
            </div>

        </div>

        <DepartmentModal :isOpen="isDeptModalOpen" :initial-data="department" @close="isDeptModalOpen = false"
            @save="handleSaveDept" />
    </div>
</template>