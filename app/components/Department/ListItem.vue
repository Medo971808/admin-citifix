<script setup lang="ts">
interface Department {
    id: string;
    name: string;
    status: 'Active' | 'INACTIVE';
    image?: string;
    stats?: { staff: number; managers: number; issues: number };
    description: string;
    reportsCount: number;
    workersCount: number;
    handledCategoriesCount: number;
}

const props = defineProps<{ Department: Department }>();
const statusMap = {
    Active: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    INACTIVE: 'bg-red-50 text-red-600 border-red-200'
};

const totalItems = computed(() => [
    {
        value: props.Department.workersCount,
        labelKey: 'departments.card.stats.workers'
    },
    {
        value: props.Department.reportsCount,
        labelKey: 'departments.card.stats.reports'
    },
    {
        value: props.Department.handledCategoriesCount,
        labelKey: 'departments.card.stats.categories'
    }
]);
</script>

<template>
    <div @click="navigateTo(`/departments/${Department.id}`)"
        class="group cursor-pointer bg-white rounded-2xl p-4 flex items-center gap-6 border border-slate-200/60 shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-300">

        <div
            class="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-slate-800 flex items-center justify-center text-white relative shadow-inner">
            <span class="text-2xl">🏢</span>
            <div class="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent"></div>
        </div>

        <div class="flex-grow min-w-0 flex flex-col justify-center">
            <div class="flex items-center gap-3 mb-1">
                <span
                    :class="['text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border', statusMap[Department.status] || 'bg-red-50 text-red-600 border-red-200']">
                    {{ $t('departments.index.filters.' + Department.status.toLowerCase()) }}
                </span>
                <span class="text-xs text-slate-400 font-mono font-medium">{{ $t('departments.card.id') }}: {{
                    Department.id }}</span>
            </div>

            <h3 class="text-base font-bold text-slate-900 truncate group-hover:text-primary-600 transition-colors">
                {{ Department.name }}
            </h3>

            <p class="text-sm text-slate-500 truncate mt-0.5">
                {{ Department.description }}
            </p>
        </div>

        <div v-if="Department.status !== 'INACTIVE'"
            class="hidden md:flex items-center gap-4 shrink-0 border-l border-slate-100 pl-6 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-6">
            <div v-for="(val, key) in Department.stats" :key="key"
                class="flex flex-col items-center justify-center min-w-[50px]">
                <p class="text-sm font-black leading-none mb-1"
                    :class="key === 'issues' && val > 0 ? 'text-red-500' : 'text-slate-700'">
                    {{ val }}
                </p>
                <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                    {{ $t('departments.card.stats.' + key) }}
                </p>
            </div>
        </div>

        <div v-else
            class="hidden md:flex items-center justify-center shrink-0 border-l border-slate-100 pl-6 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-6 min-w-[150px]">
            <span class="text-xs font-bold text-slate-400 uppercase tracking-widest">{{ $t('departments.card.pending')
                }}</span>
        </div>

        <div v-for="(item, index) in totalItems" :key="index" class="flex flex-col items-center justify-center">
            <p class="text-sm font-black text-slate-700 mb-0.5">{{ item.value || 0 }}</p>
            <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{{
                $t(item.labelKey) }}</p>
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