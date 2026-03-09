<script setup lang="ts">
interface Report {
    id: number;
}

interface Category {
    id: number;
    name: string;
    description: string;
    departmentName: string;
    reports: Report[];
}

defineProps<{ category: Category }>();
</script>


<template>
    <div
        class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all hover:shadow-md">

        <div class="p-6 border-b border-gray-50">
            <h3 class="text-xl font-bold text-slate-800">
                {{ category.name }}
            </h3>

            <p class="text-xs text-gray-400 font-mono mt-1">
                ID: {{ category.id }}
            </p>
        </div>

        <div class="p-6 flex flex-col flex-grow">

            <p class="text-sm text-gray-500 mb-4">
                {{ category.description }}
            </p>

            <div class="bg-gray-50 p-3 rounded-xl mb-4">
                <p class="text-xs text-gray-400 uppercase font-bold">Department</p>
                <p class="text-sm font-semibold text-slate-700">
                    {{ category.departmentName }}
                </p>
            </div>

            <div class="mt-auto pt-4 border-t border-gray-50 flex justify-between items-center">

                <div class="text-sm text-slate-700 font-semibold">
                    {{ category.reports.length }} Reports
                </div>

                <button @click="navigateTo(`/categories/${category.id}`); console.log(category)"
                    class="text-primary-600 font-bold text-sm flex items-center gap-1 hover:text-primary-800 transition-colors">
                    View Details <span class="text-lg">→</span>
                </button>

            </div>

        </div>
    </div>
</template>