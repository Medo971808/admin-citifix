<script setup lang="ts">
interface Report {
    id: number;
}

interface Category {
    id: number;
    name: string;
    description: string;
    departmentName: string;
    status?: string;
    isActive?: boolean;
    reports?: Report[];
}

defineProps<{ category: Category }>();
</script>

<template>
    <div @click="navigateTo(`/categories/${category.id}`)"
        class="group relative cursor-pointer bg-white rounded-2xl flex flex-col h-full transition-all duration-300 hover:-translate-y-1 border border-slate-200/60 hover:border-primary-200 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden">

        <div
            class="absolute top-0 left-0 rtl:left-auto rtl:right-0 w-full h-1 bg-gradient-to-r rtl:bg-gradient-to-l from-primary-400 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
        </div>

        <div class="p-6" style="background-color: rgb(50, 50, 50)">
            <div class="flex justify-between items-start mb-4 text-white">
                <div class="space-y-1">
                    <span class="text-[10px] text-slate-300 uppercase font-bold tracking-widest mb-1 font-mono">
                        {{ $t('categories.card.id') }}: {{ category.id }}
                    </span>
                    <h3 class="text-lg font-bold tracking-tight group-hover:text-blue-200 transition-colors">
                        {{ category.name }}
                    </h3>
                </div>

                <div :class="[
                    'px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-colors shrink-0',
                    (category.status === 'Active' || category.isActive)
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                ]">
                    {{ (category.status === 'Active' || category.isActive) ? $t('categories.card.active') :
                        $t('categories.card.inactive') }}
                </div>
            </div>

            <p class="text-sm text-slate-400 leading-relaxed line-clamp-2 mb-6 min-h-[40px]">
                {{ category.description }}
            </p>

            <div
                class="relative overflow-hidden bg-white border border-slate-700 p-3.5 rounded-2xl mb-6 group-hover:bg-slate-800 group-hover:border-slate-600 transition-colors">
                <p class="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">{{
                    $t('categories.card.department') }}</p>
                <p class="text-sm font-bold text-black flex items-center gap-2">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                    {{ category.departmentName }}
                </p>
            </div>
        </div>

        <div
            class="mt-auto px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center group-hover:bg-primary-50/30 transition-colors">
            <div class="flex items-center gap-2">
                <div class="flex -space-x-2 rtl:space-x-reverse">
                    <div v-for="i in Math.min(category.reports?.length || 0, 2)" :key="i"
                        class="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {{ i }}
                    </div>
                </div>
                <span class="text-xs font-bold text-slate-600">
                    {{ category.reports?.length || 0 }} <span class="text-slate-400 font-medium">{{
                        $t('categories.card.reports') }}</span>
                </span>
            </div>

            <NuxtLink :to="`/categories/${category.id}`"
                class="inline-flex items-center gap-1.5 text-[11px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-colors">
                {{ $t('categories.card.details') }}
                <svg xmlns="http://www.w3.org/2000/svg"
                    class="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14m-7-7 7 7-7 7" />
                </svg>
            </NuxtLink>
        </div>
    </div>
</template>