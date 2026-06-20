<script setup lang="ts">
interface Report {
    id: number;
    title: string;
    description: string;
    status: string;
    latitude: number;
    longitude: number;
    areaName: string;
    createdAt: string;
    imagesUrls?: string[];
    videosUrls?: string[];
    displayImage?: string;
}

defineProps<{ report: Report }>();

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
};
</script>

<template>
    <div @click="navigateTo(`/reports/${report.id}`)"
        class="group cursor-pointer bg-white rounded-2xl p-4 flex items-center gap-6 border border-slate-200/60 shadow-sm hover:shadow-md hover:border-amber-200 transition-all duration-300">

        <div class="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
            <img v-if="report.displayImage" :src="report.displayImage" alt="Report image"
                class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            <div v-else class="w-full h-full flex items-center justify-center text-slate-400 text-2xl">
                📄
            </div>

            <div v-if="report.videosUrls?.length && !report.imagesUrls?.length" 
                 class="absolute inset-0 flex items-center justify-center z-0 bg-black/20">
                <v-icon color="white" size="24" class="drop-shadow-md opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">mdi-play-circle</v-icon>
            </div>

            <div v-if="report.imagesUrls && report.imagesUrls.length > 1"
                class="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                +{{ report.imagesUrls.length - 1 }}
            </div>
        </div>

        <div class="flex-grow min-w-0">
            <div class="flex items-center gap-3 mb-1">
                <span :class="[
                    'text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border',
                    report.status.toLowerCase() === 'resolved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                        report.status.toLowerCase() === 'critical' ? 'bg-red-50 text-red-600 border-red-200' :
                            'bg-amber-50 text-amber-600 border-amber-200'
                ]">
                    {{ $t('reports.index.filters.' + report.status.toLowerCase()) }}
                </span>
                <span class="text-xs text-slate-400 font-mono font-medium">#{{ report.id }}</span>
            </div>

            <h3 dir="auto"
                class="text-base font-bold text-slate-900 truncate group-hover:text-amber-600 transition-colors">
                {{ report.title || $t('reports.card.untitled') }}
            </h3>

            <p dir="auto" class="text-sm text-slate-500 truncate mt-0.5">
                {{ report.description }}
            </p>
        </div>

        <div
            class="hidden sm:flex flex-col items-end shrink-0 gap-2 border-l border-slate-100 pl-6 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-6">
            <span
                class="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg shadow-sm">
                <span class="opacity-75">📍</span>
                <span class="truncate max-w-[120px]" :title="report.areaName">{{ report.areaName ||
                    $t('reports.card.unknownArea') }}</span>
            </span>
            <span class="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                🕒 {{ formatDate(report.createdAt) }}
            </span>
        </div>

        <div
            class="shrink-0 w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-amber-50 group-hover:border-amber-100 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg"
                class="w-4 h-4 text-slate-400 group-hover:text-amber-600 transition-transform group-hover:translate-x-0.5 rtl:rotate-180"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                stroke-linejoin="round">
                <path d="M5 12h14m-7-7 7 7-7 7" />
            </svg>
        </div>

    </div>
</template>