<script setup lang="ts">
interface Area {
    id: string;
    name: string;
    description: string;
    managerName?: string;
    managerId?: string;
    departmentsCount: number;
    reportsCount: number;
    status: 'Active' | 'Inactive' | 'Maintenance' | 'Planned';
}

defineProps<{ Area: Area }>();

const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
        case 'active': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
        case 'maintenance': return 'bg-amber-50 text-amber-600 border-amber-200';
        case 'planned': return 'bg-blue-50 text-blue-600 border-blue-200';
        default: return 'bg-red-50 text-red-600 border-red-200'; // Inactive
    }
};
</script>

<template>
    <div @click="navigateTo(`/areas/${Area.id}`)"
        class="group cursor-pointer bg-white rounded-2xl p-4 flex items-center gap-6 border border-slate-200/60 shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-300">

        <div
            class="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-slate-800 flex items-center justify-center text-white relative shadow-inner">
            <span class="text-2xl">🗺️</span>
            <div class="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent"></div>
        </div>

        <div class="flex-grow min-w-0 flex flex-col justify-center">
            <div class="flex items-center gap-3 mb-1">
                <span
                    :class="['text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border', getStatusColor(Area.status)]">
                    {{ $t('areas.index.filters.' + Area.status.toLowerCase()) }}
                </span>
                <span class="text-xs text-slate-400 font-mono font-medium">{{ $t('areas.card.id') }}: {{ Area.id
                    }}</span>
            </div>

            <h3 class="text-base font-bold text-slate-900 truncate group-hover:text-primary-600 transition-colors">
                {{ Area.name }}
            </h3>

            <p class="text-sm text-slate-500 truncate mt-0.5">
                {{ Area.description || $t('areas.details.about.noDescription') }}
            </p>
        </div>

        <div v-if="Area.status.toLowerCase() !== 'planned'"
            class="hidden md:flex items-center gap-6 shrink-0 border-l border-slate-100 pl-6 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-6">

            <div class="flex flex-col items-end min-w-[100px]">
                <p class="text-sm font-bold text-slate-700 mb-0.5 truncate max-w-[120px]" :title="Area.managerName">
                    {{ Area.managerName || Area.managerId || $t('areas.card.unassigned') }}
                </p>
                <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                    {{ $t('areas.card.manager') }}
                </p>
            </div>

            <div class="flex items-center gap-4">
                <div class="flex flex-col items-center justify-center min-w-[40px]">
                    <p class="text-sm font-black text-slate-700 mb-0.5">{{ Area.departmentsCount }}</p>
                    <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{{ $t('areas.card.depts')
                        }}</p>
                </div>
                <div class="flex flex-col items-center justify-center min-w-[40px]">
                    <p class="text-sm font-black text-slate-700 mb-0.5"
                        :class="{ 'text-red-500': Area.reportsCount > 0 }">{{ Area.reportsCount }}</p>
                    <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{{ $t('areas.card.reports')
                        }}</p>
                </div>
            </div>
        </div>

        <div v-else
            class="hidden md:flex flex-col items-center justify-center shrink-0 border-l border-slate-100 pl-6 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-6 min-w-[150px]">
            <span class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{{ $t('areas.card.pending')
                }}</span>
            <span
                class="text-[10px] text-slate-400 font-medium bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{{
                    $t('areas.card.launchDate') }}: : Oct 2024</span>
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