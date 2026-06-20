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
        class="group relative cursor-pointer bg-white rounded-3xl overflow-hidden flex flex-col h-full border border-slate-200/60 shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] hover:border-amber-200 transition-all duration-300 hover:-translate-y-1">

        <div class="h-44 bg-cover bg-center relative flex items-end p-6"
            :style="`background-image: linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(50,50,50,0.9)), url(${report.displayImage || '/images/img-1.jpg'})`">

            <div v-if="report.videosUrls?.length && !report.imagesUrls?.length" 
                 class="absolute inset-0 flex items-center justify-center z-0">
                <v-icon color="white" size="48" class="drop-shadow-lg opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">mdi-play-circle</v-icon>
            </div>

            <span :class="[
                'absolute top-4 end-4 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider backdrop-blur-md shadow-sm ring-1 z-10',
                report.status.toLowerCase() === 'resolved' ? 'bg-emerald-500/90 text-white ring-emerald-400/30' :
                    report.status.toLowerCase() === 'rejected' ? 'bg-red-500/90 text-white ring-red-400/30' :
                        report.status.toLowerCase() === 'in progress' ? 'bg-blue-500/90 text-white ring-blue-400/30' :
                            report.status.toLowerCase() === 'assigned' ? 'bg-indigo-500/90 text-white ring-indigo-400/30' :
                                'bg-amber-500/90 text-white ring-amber-400/30'
            ]">
                {{ $t('reports.index.filters.' + report.status.toLowerCase()) }}
            </span>

            <div class="relative z-10 text-white w-full">
                <p class="text-[10px] text-gray-300 uppercase font-bold tracking-widest mb-1 font-mono">
                    {{ $t('common.id') }}: {{ report.id }}
                </p>
                <h3 dir="auto"
                    class="text-xl font-black tracking-tight group-hover:text-amber-200 transition-colors line-clamp-1">
                    {{ report.title || $t('reports.card.untitled') }}
                </h3>
            </div>
        </div>

        <div class="p-6 flex flex-col flex-grow">

            <div class="flex items-center gap-2 mb-4">
                <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg shadow-sm">
                    <span class="opacity-75">📍</span>
                    <span class="truncate max-w-[140px]">{{ report.areaName || $t('reports.card.unknownArea') }}</span>
                </span>
                <span class="text-xs font-medium text-slate-400">
                    {{ formatDate(report.createdAt) }}
                </span>
            </div>

            <p dir="auto" class="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                {{ report.description }}
            </p>

            <div class="pt-5 border-t border-slate-100 flex justify-between items-center mt-auto">
                
                <div v-if="report.imagesUrls?.length" class="flex -space-x-2.5 rtl:space-x-reverse">
                    <div v-for="(img, i) in report.imagesUrls.slice(0, 5)" :key="i"
                        class="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-sm group-hover:-translate-y-0.5 transition-transform"
                        :style="`transition-delay: ${i * 50}ms`">
                        <img :src="img" alt="Report image" class="w-full h-full object-cover" />
                    </div>
                    <div v-if="report.imagesUrls.length > 5"
                        class="w-8 h-8 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-500 shadow-sm z-10">
                        +{{ report.imagesUrls.length - 5 }}
                    </div>
                </div>
                <div v-else-if="report.videosUrls?.length" class="flex items-center gap-1.5 text-xs text-slate-500 font-bold bg-slate-100 px-2.5 py-1 rounded-md">
                    <v-icon size="14" class="text-blue-500">mdi-video-outline</v-icon> Video
                </div>
                <div v-else class="text-xs text-slate-400 italic">{{ $t('reports.card.noImages') }}</div>

                <button
                    class="inline-flex items-center gap-1.5 text-[11px] font-black text-amber-600 uppercase tracking-widest hover:text-amber-800 transition-colors">
                    {{ $t('reports.card.review') }}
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