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
        class="group cursor-pointer bg-white rounded-2xl p-4 flex items-center gap-6 border border-slate-200/60 shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-300">

        <div
            class="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-slate-800 flex items-center justify-center text-white relative shadow-inner">
            <span class="text-2xl">📂</span>
            <div class="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent"></div>
            <div
                class="absolute left-0 top-0 w-1 h-full bg-gradient-to-b from-primary-400 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
            </div>
        </div>

        <div class="flex-grow min-w-0 flex flex-col justify-center">
            <div class="flex items-center gap-3 mb-1">
                <span :class="[
                    'text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border shrink-0',
                    (category.status === 'Active' || category.isActive)
                        ? 'bg-green-50 text-green-600 border-green-200'
                        : 'bg-red-50 text-red-600 border-red-200'
                ]">
                    {{ (category.status === 'Active' || category.isActive) ? $t('categories.card.active') :
                        $t('categories.card.inactive') }}
                </span>
                <span class="text-xs text-slate-400 font-mono font-medium">{{ $t('categories.card.id') }}: {{
                    category.id }}</span>
            </div>

            <h3 class="text-base font-bold text-slate-900 truncate group-hover:text-primary-600 transition-colors">
                {{ category.name }}
            </h3>

            <p class="text-sm text-slate-500 truncate mt-0.5">
                {{ category.description }}
            </p>
        </div>

        <div
            class="hidden md:flex items-center gap-6 shrink-0 border-l border-slate-100 pl-6 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-6">

            <div class="flex flex-col items-end min-w-[120px]">
                <p class="text-sm font-bold text-slate-700 mb-0.5 flex items-center gap-1.5 truncate max-w-[140px]"
                    :title="category.departmentName">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0"></span>
                    <span class="truncate">{{ category.departmentName }}</span>
                </p>
                <p class="text-[9px] text-slate-400 font-black uppercase tracking-widest">
                    {{ $t('categories.card.department') }}
                </p>
            </div>

            <div class="flex items-center gap-3 min-w-[80px] justify-end">
                <div class="hidden lg:flex -space-x-1.5 rtl:space-x-reverse shrink-0">
                    <div v-for="i in Math.min(category.reports?.length || 0, 2)" :key="i"
                        class="w-5 h-5 rounded-full border border-white bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500">
                        {{ i }}
                    </div>
                </div>
                <div class="flex flex-col items-center justify-center">
                    <p class="text-sm font-black text-slate-700 mb-0.5">{{ category.reports?.length || 0 }}</p>
                    <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{{
                        $t('categories.card.reports') }}</p>
                </div>
            </div>
        </div>

        <div
            class="shrink-0 w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-primary-50 group-hover:border-primary-100 transition-colors ml-2 rtl:ml-0 rtl:mr-2">
            <svg xmlns="http://www.w3.org/2000/svg"
                class="w-4 h-4 text-slate-400 group-hover:text-primary-600 transition-transform group-hover:translate-x-0.5 rtl:rotate-180"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                stroke-linejoin="round">
                <path d="M5 12h14m-7-7 7 7-7 7" />
            </svg>
        </div>

    </div>
</template>