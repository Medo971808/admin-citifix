<script setup lang="ts">
interface Department {
    id: string | number;
    name: string;
    description: string;
    status: 'Active' | 'INACTIVE';
    workersCount: number;
    reportsCount: number;
    handledCategoriesCount: number;
}

defineProps<{ Department: Department }>();

// Upgraded to use translucent glassmorphism effects with subtle rings
const statusMap = {
    Active: 'bg-emerald-500/90 text-white shadow-sm ring-1 ring-emerald-400/30 backdrop-blur-md',
    INACTIVE: 'bg-red-500 text-white shadow-sm ring-1 ring-blue-400/30 backdrop-blur-md'
};
</script>

<template>
    <div @click="navigateTo(`/departments/${Department.id}`)"
        class="group relative cursor-pointer bg-white rounded-3xl overflow-hidden flex flex-col h-full border border-slate-200/60 shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] hover:border-primary-200 transition-all duration-300 hover:-translate-y-1">

        <div class="h-44 bg-cover bg-center relative flex items-end p-6" style="background-color: rgb(50, 50, 50)">

            <span
                :class="['absolute top-3 end-3 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider', statusMap[Department.status] || 'bg-red-500 text-white shadow-sm ring-1 ring-blue-400/30 backdrop-blur-md']">
                {{ $t('departments.index.filters.' + Department.status.toLowerCase()) }}
            </span>

            <div class="relative z-10 text-white w-full">
                <p class="text-[10px] text-slate-300 uppercase font-bold tracking-widest mb-1 font-mono">
                    {{ $t('departments.card.id') }}: {{ Department.id }}
                </p>
                <h3 class="text-xl font-black tracking-tight group-hover:text-primary-200 transition-colors">
                    {{ Department.name }}
                </h3>
            </div>
        </div>

        <div class="p-6 flex flex-col flex-grow">
            <p class="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                {{ Department.description || '-' }}
            </p>

            <div v-if="Department.status !== 'INACTIVE'" class="grid grid-cols-3 gap-3 mb-6">
                <div
                    class="bg-slate-50/50 border border-slate-100 p-3 rounded-2xl flex flex-col items-center justify-center group-hover:bg-slate-50 transition-colors">
                    <p class="text-xl font-black mb-0.5 text-slate-800">
                        {{ Department.workersCount || 0 }}
                    </p>
                    <p
                        class="text-[9px] text-slate-400 font-bold uppercase tracking-widest text-center truncate w-full">
                        {{ $t('departments.card.stats.workers') }}
                    </p>
                </div>

                <div
                    class="bg-slate-50/50 border border-slate-100 p-3 rounded-2xl flex flex-col items-center justify-center group-hover:bg-slate-50 transition-colors">
                    <p class="text-xl font-black mb-0.5"
                        :class="Department.reportsCount > 0 ? 'text-amber-500' : 'text-slate-800'">
                        {{ Department.reportsCount || 0 }}
                    </p>
                    <p
                        class="text-[9px] text-slate-400 font-bold uppercase tracking-widest text-center truncate w-full">
                        {{ $t('departments.card.stats.reports') }}
                    </p>
                </div>

                <div
                    class="bg-slate-50/50 border border-slate-100 p-3 rounded-2xl flex flex-col items-center justify-center group-hover:bg-slate-50 transition-colors">
                    <p class="text-xl font-black mb-0.5 text-slate-800">
                        {{ Department.handledCategoriesCount || 0 }}
                    </p>
                    <p
                        class="text-[9px] text-slate-400 font-bold uppercase tracking-widest text-center truncate w-full">
                        {{ $t('departments.card.stats.categories') }}
                    </p>
                </div>
            </div>

            <div v-else
                class="flex flex-col justify-center items-center text-center py-6 mb-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <span class="text-2xl mb-2 opacity-50">🚧</span>
                <p class="text-slate-500 text-sm font-medium">{{ $t('departments.card.pending') }}</p>
                <div
                    class="mt-3 flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span class="bg-white px-2 py-1 rounded-md shadow-sm border border-slate-100">
                        {{ $t('departments.card.launch') }}: {{ $t('departments.card.tbd') }}
                    </span>
                    <button class="hover:text-primary-500 transition-colors flex items-center gap-1">
                        {{ $t('departments.card.setup') }} <span>⚙️</span>
                    </button>
                </div>
            </div>

            <div v-if="Department.status !== 'INACTIVE'"
                class="pt-5 border-t border-slate-100 flex justify-end items-center mt-auto">

                <button @click="navigateTo(`/departments/${Department.id}`)"
                    class="inline-flex items-center gap-1.5 text-[11px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-colors">
                    {{ $t('departments.card.details') }}
                    <svg xmlns="http://www.w3.org/2000/svg"
                        class="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180"
                        viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"
                        stroke-linejoin="round">
                        <path d="M5 12h14m-7-7 7 7-7 7" />
                    </svg>
                </button>
            </div>

        </div>
    </div>
</template>