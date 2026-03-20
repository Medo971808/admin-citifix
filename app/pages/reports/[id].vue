<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const { t } = useI18n();

// Assuming you added getReportById to useAdminReports as discussed earlier
const { getReportById } = useAdminReports();

const reportId = route.params.id as string;
const report = ref<any>(null);
const loading = ref(true);

const fetchReportDetails = async () => {
    loading.value = true;
    const res = await getReportById(reportId);

    if (res.success && res.data) {
        report.value = res.data;
    } else {
        console.error("Failed to load report", res.err);
    }

    loading.value = false;
};

onMounted(() => {
    fetchReportDetails();
});

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
};

const formatCoord = (num: number) => {
    return Math.round(num * 100000) / 100000;
};

// Compute status color
const statusColorClass = computed(() => {
    if (!report.value) return 'bg-gray-100 text-gray-700 border-gray-200';
    const status = report.value.status.toLowerCase();
    if (status === 'resolved') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'critical') return 'bg-red-50 text-red-700 border-red-200';
    if (status === 'in progress') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-amber-50 text-amber-700 border-amber-200'; // Default/Pending
});

// Delete Logic
const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);

const executeDelete = async () => {
    isDeleting.value = true;
    // const res = await deleteReportById(reportId); // Add this function if needed
    // Simulate API call
    setTimeout(() => {
        isDeleting.value = false;
        router.push('/reports');
    }, 1000);
};
</script>

<template>
    <div class="min-h-screen bg-white p-6 lg:p-10 font-sans w-full">

        <div class="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                    <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
                    <span class="mx-1">></span>
                            <NuxtLink to="/reports">{{ $t('nav.reports') }}</NuxtLink>
                            <span class="mx-1">></span>
                                    <span class="text-emerald-600 pointer-events-none">{{ report?.title }}</span>
                </div>
                <div class="flex items-center gap-3">
                    <button @click="$router.back()"
                        class="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-500">
                        <svg class="w-5 h-5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h1 class="text-2xl font-bold text-slate-900">{{ $t('reports.details.title') }}</h1>
                        <p class="text-sm text-gray-500">{{ $t('reports.details.subtitle') }}</p>
                    </div>
                </div>
            </div>

            <!-- <div v-if="report" class="flex gap-3">
                <button
                    class="px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm">
                    {{ $t('reports.details.actions.updateStatus') }}
                </button>
                <button @click="isDeleteModalOpen = true"
                    class="px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors flex items-center gap-2 shadow-sm">
                    <v-icon icon="mdi-delete" size="small"></v-icon> {{ $t('reports.details.actions.deleteReport') }}
                </button>
            </div> -->
        </div>

        <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 space-y-8">
                <v-skeleton-loader type="image, article" class="rounded-3xl"></v-skeleton-loader>
            </div>
            <div class="lg:col-span-1 space-y-8">
                <v-skeleton-loader type="list-item-avatar-three-line, list-item-avatar-three-line"
                    class="rounded-3xl"></v-skeleton-loader>
            </div>
        </div>

        <div v-else-if="!report" class="rounded-3xl p-12 text-center text-white shadow-sm"
            style="background-color: rgb(50, 50, 50)">
            <span class="text-5xl mb-4 block">📄</span>
            <h3 class="text-xl font-bold">{{ $t('reports.details.notFound') }}</h3>
            <p class="mt-2 text-gray-300">{{ $t('reports.details.notFoundDesc') }}</p>
            <button @click="$router.push('/reports')"
                class="mt-6 px-6 py-2 bg-emerald-600 rounded-lg font-bold hover:bg-emerald-500 transition-colors">
                {{ $t('common.back') }}
            </button>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div class="lg:col-span-2 space-y-8">

                <div class="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden">
                    <div
                        class="absolute top-0 left-0 rtl:left-auto rtl:right-0 w-full h-1.5 bg-gradient-to-r rtl:bg-gradient-to-l from-amber-400 to-amber-600">
                    </div>

                    <div class="flex justify-between items-start gap-4 mb-6">
                        <h2 dir="auto" class="text-2xl lg:text-3xl font-black text-slate-900 leading-tight">
                            {{ report.title || $t('reports.card.untitled') }}
                        </h2>
                        <span
                            :class="['px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-widest border whitespace-nowrap shrink-0', statusColorClass]">
                            {{ report.status }}
                        </span>
                    </div>

                    <div>
                        <h3 class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{{
                            $t('reports.details.description') }}</h3>
                        <p dir="auto"
                            class="text-slate-700 text-lg leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100">
                            {{ report.description }}
                        </p>
                    </div>
                </div>

                <div class="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        📸 {{ $t('reports.details.images') }}
                        <span class="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{{
                            report.imagesUrls?.length || 0 }}</span>
                    </h3>

                    <div v-if="!report.imagesUrls || report.imagesUrls.length === 0"
                        class="flex flex-col items-center justify-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <span class="text-3xl opacity-50 mb-2">📷</span>
                        <p class="text-sm text-slate-500 font-medium">{{ $t('reports.details.noImages') }}</p>
                    </div>

                    <div v-else class="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div v-for="(img, idx) in report.imagesUrls" :key="idx"
                            class="aspect-square rounded-2xl overflow-hidden border border-gray-200 shadow-sm group">
                            <img :src="img"
                                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer" />
                        </div>
                    </div>
                </div>

                <div class="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        🗺️ {{ $t('reports.details.location') }}
                    </h3>
                    <div
                        class="h-[300px] w-full rounded-2xl overflow-hidden border border-gray-200 bg-slate-100 relative z-0">
                        <LMap style="height: 100%; width: 100%" :zoom="14" :center="[report.latitude, report.longitude]"
                            :use-global-leaflet="false">
                            <LTileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" layer-type="base"
                                name="OpenStreetMap" />
                            <LMarker :lat-lng="[report.latitude, report.longitude]"></LMarker>
                        </LMap>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-1 space-y-6">

                <div class="text-white rounded-3xl p-6 shadow-sm" style="background-color: rgb(50, 50, 50)">
                    <h3 class="font-bold mb-4 pb-4 border-b border-slate-600">{{ $t('reports.details.info') }}</h3>
                    <div class="space-y-4">
                        <div>
                            <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('reports.details.category') }}</p>
                            <p dir="auto" class="text-sm font-medium">{{ report.categoryName || 'N/A' }}</p>
                        </div>
                        <div>
                            <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('reports.details.department') }}</p>
                            <p dir="auto" class="text-sm font-medium">{{ report.departmentName || 'N/A' }}</p>
                        </div>
                        <div>
                            <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('reports.details.date') }}</p>
                            <p class="text-sm font-medium">{{ formatDate(report.createdAt) }}</p>
                        </div>
                    </div>
                </div>

                <div class="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                    <h3 class="font-bold text-slate-900 mb-4 pb-4 border-b border-slate-100">{{
                        $t('reports.details.reporter') }}</h3>
                    <div class="flex items-center gap-4 mb-4">
                        <div
                            class="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl font-bold shrink-0">
                            👤
                        </div>
                        <NuxtLink :to="`/user_management/${report.userId}`">
                            <p dir="auto" class="text-sm font-bold text-slate-900">{{ report.citizenName }}</p>
                            <p class="text-xs text-slate-500">{{ $t('reports.details.citizenId') }}: #{{
                                report.citizenId }}</p>
                        </NuxtLink>
                    </div>
                </div>

                <div class="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                    <h3 class="font-bold text-slate-900 mb-4 pb-4 border-b border-slate-100">{{
                        $t('reports.details.location') }}</h3>
                    <div class="space-y-4">
                        <NuxtLink v-if="report.areaName" :to="`/areas/${report.areaId}`">
                            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('nav.areas') }}</p>
                            <p dir="auto"
                                class="text-sm font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 inline-block">
                                {{ report.areaName }}
                            </p>
                        </NuxtLink>
                        <div>
                            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('reports.details.address') }}</p>
                            <p dir="auto" class="text-sm font-medium text-slate-700">{{ report.location }}</p>
                        </div>
                        <div>
                            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('reports.details.coordinates') }}</p>
                            <p
                                class="text-xs font-mono text-slate-500 font-medium bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                                {{ formatCoord(report.latitude) }}, {{ formatCoord(report.longitude) }}
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>

        <!-- <Teleport to="body">
            <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
                enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
                leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">

                <div v-if="isDeleteModalOpen" @click.self="isDeleteModalOpen = false"
                    class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div
                        class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 text-center p-8">
                        <div
                            class="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 border-8 border-red-50/50">
                            ⚠️
                        </div>
                        <h3 class="text-2xl font-bold text-slate-800 mb-2">{{ $t('reports.details.deleteModal.title') }}
                        </h3>
                        <p class="text-sm text-gray-500 leading-relaxed mb-8">
                            {{ $t('reports.details.deleteModal.warning') }} <strong class="text-slate-700">#{{ reportId
                                }}</strong>{{ $t('reports.details.deleteModal.consequence') }}
                        </p>
                        <div class="flex items-center gap-3 w-full">
                            <button @click="isDeleteModalOpen = false" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">
                                {{ $t('common.cancel') }}
                            </button>
                            <button @click="executeDelete" :disabled="isDeleting"
                                class="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                                <span v-if="isDeleting"
                                    class="w-4 h-4 border-2 border-red-200 border-t-white rounded-full animate-spin"></span>
                                {{ isDeleting ? $t('reports.details.deleteModal.deleting') :
                                    $t('reports.details.deleteModal.confirm') }}
                            </button>
                        </div>
                    </div>
                </div>
            </Transition>
        </Teleport> -->

    </div>
</template>