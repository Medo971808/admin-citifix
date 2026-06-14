<template>
    <div class="min-h-screen bg-[#fcfbfa] p-4 sm:p-6 lg:p-8 font-sans w-full">

        <header class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 sm:mb-8 gap-4">
            <div class="w-full md:w-auto overflow-hidden">
                <div
                    class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase flex flex-wrap items-center gap-1">
                    <NuxtLink to="/" class="truncate max-w-[100px] sm:max-w-none">{{ $t('common.home') }}</NuxtLink>
                    <span class="pointer-events-none">></span>
                    <span class="text-emerald-600 pointer-events-none truncate">{{ $t('nav.dashboard') }}</span>
                </div>
            </div>

            <div class="flex items-center w-full md:w-auto">
                <button class="p-2 relative rounded-full hover:bg-gray-100 text-gray-600 shrink-0"
                    @click="navigateTo('/notifications')">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9">
                        </path>
                    </svg>
                    <span
                        class="absolute top-2 right-2.5 rtl:left-2.5 rtl:right-auto w-2 h-2 bg-red-500 rounded-full border-2 border-[#fcfbfa]"></span>
                </button>
            </div>
        </header>

        <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 sm:mb-8 gap-4 sm:gap-6">
            <div>
                <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{{ $t('dashboard.header.title') }}</h1>
                <p class="text-gray-500 text-sm">{{ $t('dashboard.header.subtitle') }}</p>
            </div>

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                <button @click="exportToExcel"
                    class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex justify-center items-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                    </svg>
                    {{ $t('dashboard.actions.exportReport') }}
                </button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.managers.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">
                        <v-progress-circular v-if="loading" indeterminate color="emerald"
                            :size="24"></v-progress-circular>
                        <span v-else>{{ dashboardData?.totalManagers || 0 }}</span>
                    </span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.managers.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-emerald-500 opacity-50"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>

            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.areas.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">
                        <v-progress-circular v-if="loading" indeterminate color="blue" :size="24"></v-progress-circular>
                        <span v-else>{{ dashboardData?.totalAreas || 0 }}</span>
                    </span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.areas.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-blue-500 opacity-50"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>

            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.issues.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">
                        <v-progress-circular v-if="loading" indeterminate color="red" :size="24"></v-progress-circular>
                        <span v-else>{{ dashboardData?.totalReports || 0 }}</span>
                    </span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.issues.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-red-500 opacity-50"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>

            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.resolved.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">
                        <v-progress-circular v-if="loading" indeterminate color="purple"
                            :size="24"></v-progress-circular>
                        <span v-else>{{ dashboardData?.todayResolvedReports || 0 }}</span>
                    </span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.resolved.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-purple-500 opacity-80"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 xl:col-span-2 flex flex-col">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-lg font-bold text-gray-900">{{ $t('dashboard.map.title') }}</h2>
                    <div class="flex gap-2 text-gray-400">
                        <button class="hover:text-gray-600" @click="refreshData">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15">
                                </path>
                            </svg>
                        </button>
                    </div>
                </div>

                <div
                    class="flex-grow min-h-[300px] sm:min-h-[400px] rounded-xl bg-slate-100 relative overflow-hidden z-0">
                    <ClientOnly>
                        <LMap style="height: 100%; min-height: 350px;" :zoom="12" :center="[31.41332, 31.659482]"
                            :use-global-leaflet="false">
                            <LTileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" layer-type="base"
                                name="OpenStreetMap" />

                            <LMarker v-for="marker in mapMarkers" :key="marker.id"
                                :lat-lng="[marker.latitude, marker.longitude]">
                                <LPopup :options="{ minWidth: 240, closeButton: false }"
                                    :class="locale === 'ar' ? 'font-cairo' : 'font-poppins'">
                                    <div class="flex flex-col text-slate-800" :dir="locale === 'ar' ? 'rtl' : 'ltr'"
                                        :class="locale === 'ar' ? 'text-right' : 'text-left'">

                                        <div class="pb-2 mb-2 border-b border-slate-100">
                                            <div class="flex items-center justify-between mb-1 gap-2">
                                                <span
                                                    class="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-500 shrink-0"
                                                    dir="ltr">
                                                    #{{ marker.id }}
                                                </span>
                                                <span class="text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0"
                                                    :class="getStatusColorClass(marker.status)">
                                                    {{
                                                        $t(`dashboard.map.reportStatus.${marker.status.toLocaleLowerCase()}`)
                                                    }}
                                                </span>
                                            </div>
                                            <h4 class="text-sm font-bold text-slate-800 line-clamp-1"
                                                :title="marker.title">
                                                {{ marker.title || $t('dashboard.recent.untitled', { id: marker.id }) }}
                                            </h4>
                                        </div>

                                        <div v-if="marker.imagesUrls && marker.imagesUrls.length"
                                            class="w-full h-24 mb-3 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                                            <img :src="marker.imagesUrls[0]" class="w-full h-full object-cover" />
                                        </div>

                                        <div class="text-xs text-slate-600 space-y-1.5 mb-3">
                                            <div class="flex justify-between gap-4">
                                                <span class="text-slate-400 shrink-0">{{
                                                    $t('reports.details.department') }}:</span>
                                                <span class="font-semibold text-slate-700 truncate max-w-[120px]">
                                                    {{ marker.departmentName || 'N/A' }}
                                                </span>
                                            </div>
                                            <div class="flex justify-between gap-4">
                                                <span class="text-slate-400 shrink-0">{{ $t('reports.details.category')
                                                }}:</span>
                                                <span class="font-semibold text-slate-700 truncate max-w-[120px]">
                                                    {{ marker.categoryName }}
                                                </span>
                                            </div>
                                            <div class="flex justify-between gap-4">
                                                <span class="text-slate-400 shrink-0">{{
                                                    $t('reports.details.citizenName') }}:</span>
                                                <span class="font-semibold text-slate-700 truncate max-w-[120px]">
                                                    {{ marker.citizenName || 'Anonymous' }}
                                                </span>
                                            </div>
                                            <div class="flex justify-between gap-4">
                                                <span class="text-slate-400 shrink-0">{{ $t('reports.details.date')
                                                }}:</span>
                                                <span class="font-semibold text-slate-700 truncate max-w-[120px]">
                                                    {{ formatDate(marker.createdAt).split(',')[0] }}
                                                </span>
                                            </div>
                                        </div>

                                        <button @click="navigateTo(`/reports/${marker.id}`)"
                                            class="w-full py-2 text-xs font-bold text-white transition-colors rounded-lg bg-emerald-600 hover:bg-emerald-700 shadow-sm mt-auto">
                                            {{ $t('dashboard.map.showDetails') }}
                                        </button>
                                    </div>
                                </LPopup>
                            </LMarker>
                        </LMap>

                        <template #fallback>
                            <div class="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400">
                                {{ $t('dashboard.map.loading') }}
                            </div>
                        </template>
                    </ClientOnly>
                </div>
            </div>

            <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 flex flex-col">
                <div class="flex justify-between items-start mb-6">
                    <h2 class="text-lg font-bold text-gray-900 leading-tight flex-1 pr-2 rtl:pr-0 rtl:pl-2">
                        {{ $t('dashboard.recent.title') }}
                    </h2>
                    <NuxtLink to="/reports"
                        class="text-sm font-semibold text-emerald-600 hover:text-emerald-700 whitespace-nowrap">
                        {{ $t('dashboard.actions.viewAll') }}
                    </NuxtLink>
                </div>

                <div
                    class="hidden sm:grid sm:grid-cols-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                    <div class="col-span-2">{{ $t('dashboard.recent.columns.reporterAndCategory') }}</div>
                    <div>{{ $t('dashboard.recent.columns.status') }}</div>
                    <div class="text-end">{{ $t('dashboard.recent.columns.date') }}</div>
                </div>

                <div class="flex flex-col gap-4 overflow-y-auto custom-scrollbar h-[350px]">
                    <template v-if="loading">
                        <div v-for="i in 5" :key="i" class="flex gap-3">
                            <v-skeleton-loader type="avatar" class="shrink-0"></v-skeleton-loader>
                            <v-skeleton-loader type="list-item-two-line" class="flex-1"></v-skeleton-loader>
                        </div>
                    </template>

                    <template v-else>
                        <div v-for="report in recentReports" :key="report.id"
                            class="grid grid-cols-2 sm:grid-cols-4 gap-y-3 sm:gap-y-0 items-center border-b border-gray-50 pb-4 last:border-0 last:pb-0 hover:bg-gray-50 p-2 rounded-lg cursor-pointer transition-colors"
                            @click="navigateTo(`/reports/${report.id}`)">

                            <div class="col-span-2 flex items-center gap-3">
                                <div
                                    class="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 font-bold text-sm shrink-0">
                                    {{ getInitials(report.citizenName) }}
                                </div>
                                <div class="min-w-0">
                                    <div class="text-sm font-semibold text-gray-900 truncate">{{ report.citizenName ||
                                        'Anonymous' }}</div>
                                    <div class="text-xs text-gray-500 truncate">{{ report.categoryName }}</div>
                                </div>
                            </div>

                            <div class="col-span-1 flex flex-col items-start gap-1">
                                <span
                                    :class="['text-[10px] px-2 py-0.5 rounded-md font-bold', getStatusColorClass(report.status)]">
                                    {{ $t(`dashboard.map.reportStatus.${report.status.toLocaleLowerCase()}`) }}
                                </span>
                            </div>

                            <div class="col-span-1 sm:text-end text-xs text-gray-500 font-medium sm:justify-self-end">
                                {{ formatDate(report.createdAt).split(',')[0] }}
                            </div>
                        </div>

                        <div v-if="!recentReports.length" class="text-center text-gray-400 py-8 text-sm">
                            {{ $t('dashboard.recent.empty') }}
                        </div>
                    </template>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Dashboard Data' })

const { getDashboardData } = useAdminDashboard()
const { locale, locales } = useI18n()

const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';
    const safeDateString = dateString.endsWith('Z') ? dateString : `${dateString}Z`;
    return new Date(safeDateString).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};

const getInitials = (name: any) => {
    if (!name || name.trim() === '') return 'U';
    const parts = name.trim().split(' ') as any
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name[0].toUpperCase();
};

const getStatusColorClass = (status: string | null | undefined) => {
    if (!status) return 'bg-gray-100 text-gray-700';
    const s = status.toLowerCase();

    if (s === 'resolved') return 'bg-emerald-100 text-emerald-700';
    if (s === 'inprogress') return 'bg-blue-100 text-blue-700';
    if (s === 'assigned') return 'bg-indigo-100 text-indigo-700';
    if (s === 'rejected') return 'bg-red-100 text-red-700';

    return 'bg-amber-100 text-amber-700';
};

const { data: rawData, pending: loading, error, refresh: refreshData } = getDashboardData()

const dashboardData = computed(() => rawData.value || null)
const recentReports = computed(() => dashboardData.value?.recentReports || [])

const mapMarkers = computed(() => {
    return recentReports.value.filter(r => r.latitude !== 0 && r.longitude !== 0)
})


const exportToExcel = () => {
    if (!recentReports.value || recentReports.value.length === 0) {
        alert("No reports available to export.");
        return;
    }

    // 1. Map data into HTML table rows
    const rows = recentReports.value.map(report => {
        return `
            <tr>
                <td>${report.id}</td>
                <td>${report.title || ''}</td>
                <td>${report.categoryName || ''}</td>
                <td>${report.departmentName || ''}</td>
                <td>${report.areaName || ''}</td>
                <td>${report.citizenName || 'Anonymous'}</td>
                <td>${report.workerName || 'Unassigned'}</td>
                <td>${report.status || ''}</td>
                <td>${formatDate(report.createdAt).split(',')[0]}</td>
            </tr>
        `;
    }).join('');

    // 2. Build the full HTML document with explicit column widths
    const tableHtml = `
        <html xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head>
            <meta charset="UTF-8">
        </head>
        <body>
            <table border="1">
                <thead>
                    <tr style="background-color: #059669; color: white; font-weight: bold;">
                        <th style="width: 100px;">ID</th>
                        <th style="width: 350px;">Title</th>
                        <th style="width: 250px;">Category</th>
                        <th style="width: 250px;">Department</th>
                        <th style="width: 200px;">Area</th>
                        <th style="width: 250px;">Citizen Name</th>
                        <th style="width: 250px;">Worker Name</th>
                        <th style="width: 150px;">Status</th>
                        <th style="width: 150px;">Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        </body>
        </html>
    `;

    // 3. Create Blob and trigger download as an .xls file
    const blob = new Blob(['\uFEFF' + tableHtml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    
    const dateString = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `Citifix_Reports_${dateString}.xls`);
    
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #e2e8f0;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: #cbd5e1;
}

.font-cairo {
    font-family: 'Cairo', sans-serif !important;
}

.font-poppins {
    font-family: 'Poppins', sans-serif !important;
}
</style>