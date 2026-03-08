<script setup lang="ts">
definePageMeta({
    middleware: 'auth-department'
})

const departmentStore = useState<any>("currentDepartment", () => null);
</script>

<template>

    <div class="min-h-screen bg-[#f7f9f8] p-10">

        <!-- Header -->
        <div v-if="departmentStore" class="mb-10">

            <h1 class="text-3xl font-bold text-slate-900">
                {{ departmentStore.name }}
            </h1>

            <p class="text-gray-500 mt-2 max-w-xl">
                {{ departmentStore.description }}
            </p>

        </div>


        <!-- Workers Title -->
        <div class="flex items-center justify-between mb-6">

            <h2 class="text-xl font-semibold text-slate-800">
                Department Workers
            </h2>

            <span class="text-sm text-gray-400">
                {{ departmentStore?.workers.length }} workers
            </span>

        </div>


        <!-- Workers Grid -->
        <div v-if="departmentStore?.workers.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            <div v-for="worker in departmentStore.workers" :key="worker.id"
                class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition">

                <div class="flex items-center gap-4 mb-4">

                    <img :src="worker.profileImage || 'https://i.pravatar.cc/150'"
                        class="w-12 h-12 rounded-full object-cover" />

                    <div>

                        <h3 class="font-semibold text-slate-900">
                            {{ worker.fullName }}
                        </h3>

                        <p class="text-xs text-gray-400">
                            {{ worker.role }}
                        </p>

                    </div>

                </div>


                <div class="space-y-2 text-sm text-gray-500">

                    <p>📧 {{ worker.email }}</p>
                    <p>📞 {{ worker.phoneNumber }}</p>
                    <p>📍 {{ worker.address }}</p>

                </div>


                <div class="flex justify-between items-center mt-4">

                    <span v-if="worker.verified" class="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded">
                        Verified
                    </span>

                    <span v-else class="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                        Unverified
                    </span>

                    <span class="text-xs text-gray-400">
                        Age {{ worker.age }}
                    </span>

                </div>

            </div>

        </div>


        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center py-20 text-center">

            <div class="text-4xl mb-4">
                👷
            </div>

            <h3 class="text-lg font-semibold text-slate-800">
                No Workers Assigned
            </h3>

            <p class="text-gray-400 text-sm mt-2">
                This department does not have any workers yet.
            </p>

        </div>

    </div>

</template>