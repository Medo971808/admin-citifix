<script setup lang="ts">
interface Report {
    id: number;
}

interface Category {
    id: number;
    name: string;
    description: string;
    departmentName: string;
    reports?: Report[];
}

defineProps<{ category: Category }>();
</script>

<template>
    <div
        class="group relative bg-white rounded-2xl flex flex-col h-full transition-all duration-300 hover:-translate-y-1 border border-slate-200/60 hover:border-primary-200 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0,05)] overflow-hidden">
        <div
            class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-400 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
        </div>

        <div class="p-6">
            <div class="flex justify-between items-start mb-4">
                <div class="space-y-1">
                    <h3
                        class="text-lg font-bold text-slate-900 tracking-tight group-hover:text-primary-600 transition-colors">
                        {{ category.name }}
                    </h3>
                    <span
                        class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 uppercase tracking-wider">
                        ID: {{ category.id }}
                    </span>
                </div>

                <div
                    class="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-primary-50 group-hover:scale-110 transition-all duration-300">
                    <span class="text-xl">📁</span>
                </div>
            </div>

            <p class="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-6 min-h-[40px]">
                {{ category.description }}
            </p>

            <div
                class="relative overflow-hidden bg-slate-50/80 border border-slate-100 p-3.5 rounded-2xl mb-6 group-hover:bg-white group-hover:border-primary-100 transition-colors">
                <p class="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Department</p>
                <p class="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                    {{ category.departmentName }}
                </p>
            </div>
        </div>

        <div
            class="mt-auto px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center group-hover:bg-primary-50/30 transition-colors">
            <div class="flex items-center gap-2">
                <div class="flex -space-x-2">
                    <div v-for="i in Math.min(category.reports?.length || 0, 2)" :key="i"
                        class="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {{ i }}
                    </div>
                </div>
                <span class="text-xs font-bold text-slate-600">
                    {{ category.reports?.length || 0 }} <span class="text-slate-400 font-medium">Reports</span>
                </span>
            </div>

            <NuxtLink :to="`/categories/${category.id}`"
                class="inline-flex items-center gap-1 text-xs font-black text-primary-600 uppercase tracking-widest hover:text-primary-700">
                Details
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 transition-transform group-hover:translate-x-1"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"
                    stroke-linejoin="round">
                    <path d="M5 12h14m-7-7 7 7-7 7" />
                </svg>
            </NuxtLink>
        </div>
    </div>
</template>