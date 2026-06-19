<script setup lang="ts">
const route = useRoute();
const { getReportById, deleteReport } = useAdminReports();

const snackbar = ref({
    show: false,
    message: '',
    color: 'success'
})

const showMessage = (msg: string, color: 'success' | 'error' = 'success') => {
    snackbar.value.message = msg
    snackbar.value.color = color
    snackbar.value.show = true
}

const showDeleteConfirm = ref(false)
const deleteLoading = ref(false)

const handleDeleteReport = async () => {
    deleteLoading.value = true
    const res = await deleteReport(reportId)

    if (res.success) {
        showDeleteConfirm.value = false
        navigateTo('/reports')
    } else {
        showMessage(res.message, 'error')
        showDeleteConfirm.value = false
    }

    deleteLoading.value = false
}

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

// Helpers
const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    const safeDateString = dateString.endsWith('Z') ? dateString : `${dateString}Z`
    return new Date(safeDateString).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZone: 'africa/cairo',
    })
}

const getTimelineStatusColor = (status: string, isOuter: boolean) => {
    const s = status.toLowerCase();
    if (s === 'resolved') return isOuter ? 'bg-emerald-100' : 'bg-emerald-500'
    if (s === 'inprogress') return isOuter ? 'bg-blue-100' : 'bg-blue-500'
    if (s === 'assigned') return isOuter ? 'bg-indigo-100' : 'bg-indigo-500'
    return isOuter ? 'bg-amber-100' : 'bg-[#FF7A00]'
}

const formatTime = (dateString: string) => {
    if (!dateString) return ''
    const safeDateString = dateString.endsWith('Z') ? dateString : `${dateString}Z`
    return new Date(safeDateString).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'africa/cairo',
    })
}

const formatCoord = (num: number) => {
    return Math.round(num * 100000) / 100000;
};

const getInitials = (name: any) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name[0].toUpperCase();
}

// Compute status color
const statusColorClass = computed(() => {
    if (!report.value) return 'bg-gray-100 text-gray-700 border-gray-200';
    const status = report.value.status.toLowerCase();
    if (status === 'resolved') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'critical') return 'bg-red-50 text-red-700 border-red-200';
    if (status === 'in progress' || status === 'assigned') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-amber-50 text-amber-700 border-amber-200'; // Default/Pending
});

const isMediaModalOpen = ref(false)
const currentIndex = ref(0)
const slideDirection = ref('slide-left')

// Add completion images to the global media pool so the modal handles them
const allMedia = computed(() => {
    if (!report.value) return [];
    const images = (report.value.imagesUrls || []).map((url: string) => ({ url, type: 'image' }));
    const videos = (report.value.videosUrls || []).map((url: string) => ({ url, type: 'video' }));
    const completionImages = (report.value.completion?.imageUrls || []).map((url: string) => ({ url, type: 'image' }));
    return [...images, ...videos, ...completionImages];
});

const openMediaModal = (url: string) => {
    const index = allMedia.value.findIndex(m => m.url === url);
    currentIndex.value = index !== -1 ? index : 0;
    slideDirection.value = 'slide-left';
    isMediaModalOpen.value = true;
}

const closeMediaModal = () => {
    isMediaModalOpen.value = false;
}

const nextMedia = () => {
    if (allMedia.value.length === 0) return;
    slideDirection.value = 'slide-left';
    currentIndex.value = (currentIndex.value + 1) % allMedia.value.length;
}

const prevMedia = () => {
    if (allMedia.value.length === 0) return;
    slideDirection.value = 'slide-right';
    currentIndex.value = (currentIndex.value - 1 + allMedia.value.length) % allMedia.value.length;
}

const { locale, locales } = useI18n();

const isRtl = computed(() => {
    const current = locales.value.find((l: any) => l.code === locale.value)
    return current?.dir === 'rtl' || locale.value === 'ar'
});

const touchStartX = ref(0);
const touchEndX = ref(0);
const swipeThreshold = 50;

const handleTouchStart = (e: any) => {
    if (e.changedTouches.length === 1) {
        touchStartX.value = e.changedTouches[0].screenX;
    }
};

const handleTouchEnd = (e: any) => {
    if (e.changedTouches.length === 1) {
        touchEndX.value = e.changedTouches[0].screenX;
        processSwipe();
    }
};

const processSwipe = () => {
    if (allMedia.value.length <= 1) return;

    const diffX = touchEndX.value - touchStartX.value;
    const directionMultiplier = isRtl.value ? -1 : 1;

    if (diffX * directionMultiplier < -swipeThreshold) {
        prevMedia();
    } else if (diffX * directionMultiplier > swipeThreshold) {
        nextMedia();
    }
};
</script>

<template>
    <div class="min-h-screen bg-white p-6 lg:p-10 font-sans w-full pb-20">

        <div class="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="w-full">
                <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                    <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
                    <span class="mx-1">></span>
                    <NuxtLink to="/reports">{{ $t('nav.reports') }}</NuxtLink>
                    <span class="mx-1">></span>
                    <span class="text-emerald-600 pointer-events-none">{{ report?.title || 'Loading...' }}</span>
                </div>
                <div class="flex items-center gap-3 w-full">
                    <button @click="$router.back()"
                        class="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-500">
                        <svg class="w-5 h-5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div class="flex items-center justify-between w-full">
                        <div>
                            <h1 class="text-2xl font-bold text-slate-900">{{ $t('reports.details.title') }}</h1>
                            <p class="text-sm text-gray-500">{{ $t('reports.details.subtitle') }}</p>
                        </div>

                        <button @click="showDeleteConfirm = true"
                            class="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-slate-200 text-red-600 rounded-xl hover:bg-rose-50 hover:border-rose-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">
                            <svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" v-if="deleteLoading"
                                viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15">
                                </path>
                            </svg>
                            <v-icon>mdi-delete</v-icon>
                            {{ $t('reports.details.actions.deleteReport') }}
                        </button>
                    </div>
                </div>
            </div>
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
                        <h2 dir="auto" class="text-2xl lg:text-3xl font-[#000000] text-slate-900 leading-tight">
                            {{ report.title || $t('reports.card.untitled') }}
                        </h2>
                        <span
                            :class="['px-3 py-1.5 rounded-lg text-[11px] font-[#000000] uppercase tracking-widest border whitespace-nowrap shrink-0', statusColorClass]">
                            {{ $t('reports.index.filters.' + report.status.toLowerCase()) }}
                        </span>
                    </div>

                    <div>
                        <h3 class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{{
                            $t('reports.details.description') }}</h3>
                        <p dir="auto"
                            class="text-slate-700 text-lg leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100 whitespace-pre-wrap">
                            {{ report.description || 'No description provided.' }}
                        </p>
                    </div>
                </div>

                <div v-if="(report.imagesUrls?.length > 0 || report.videosUrls?.length > 0)"
                    class="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        📸 {{ $t('reports.details.images') }}
                        <span class="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                            {{ (report.imagesUrls?.length || 0) + (report.videosUrls?.length || 0) }}
                        </span>
                    </h3>

                    <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div v-for="(img, idx) in report.imagesUrls" :key="'img-' + idx"
                            class="aspect-square rounded-2xl overflow-hidden border border-gray-200 shadow-sm group cursor-pointer"
                            @click="openMediaModal(img)">
                            <img :src="img"
                                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        </div>

                        <div v-for="(vid, idx) in report.videosUrls" :key="'vid-' + idx"
                            class="relative aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-gray-200 shadow-sm group cursor-pointer"
                            @click="openMediaModal(vid)">
                            <video :src="vid"
                                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                                muted playsinline preload="metadata"></video>
                            <div
                                class="absolute inset-0 flex items-center justify-center bg-[#000000]/20 group-hover:bg-[#000000]/40 transition-colors">
                                <div
                                    class="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                                    <svg class="w-6 h-6 text-slate-800 ml-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M4 4l12 6-12 6V4z"></path>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="report.completion"
                    class="bg-white rounded-3xl p-8 border border-emerald-100 shadow-sm relative overflow-hidden">
                    <div
                        class="absolute top-0 left-0 rtl:left-auto rtl:right-0 w-full h-1.5 bg-gradient-to-r rtl:bg-gradient-to-l from-emerald-400 to-emerald-600">
                    </div>

                    <h3 class="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                        ✅ {{ $t('reports.details.completion.title') }}
                    </h3>

                    <div v-if="report.completion.note" class="mb-6">
                        <h4 class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{{
                            $t('reports.details.completion.note') }}</h4>
                        <p dir="auto"
                            class="text-emerald-900 text-base leading-relaxed bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100/50 whitespace-pre-wrap">
                            {{ report.completion.note }}
                        </p>
                    </div>

                    <div v-if="report.completion.imageUrls?.length > 0">
                        <h4
                            class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                            📸 {{ $t('reports.details.completion.images') }}
                            <span class="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                                {{ report.completion.imageUrls.length }}
                            </span>
                        </h4>
                        <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div v-for="(img, idx) in report.completion.imageUrls" :key="'comp-img-' + idx"
                                class="aspect-square rounded-2xl overflow-hidden border border-emerald-100 shadow-sm group cursor-pointer"
                                @click="openMediaModal(img)">
                                <img :src="img"
                                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    class="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[500px]">
                    <div class="px-8 py-5 border-b border-gray-100 bg-slate-50 flex items-center justify-between">
                        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
                            💬 {{ $t('reports.details.discussion.title') }}
                        </h3>
                        <span
                            class="text-xs font-bold text-slate-500 uppercase tracking-wide bg-slate-200 px-3 py-1 rounded-full">
                            {{ $t('reports.details.discussion.messagesCount', { count: report?.comments?.length || 0 },
                                report?.comments?.length || 0) }}
                        </span>
                    </div>

                    <div class="flex-1 overflow-y-auto py-8 bg-slate-50/50 space-y-6">
                        <div v-if="!report?.comments || report.comments.length === 0"
                            class="h-full flex flex-col items-center justify-center text-center text-slate-400">
                            <svg class="w-10 h-10 mb-3 opacity-50" fill="none" stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z">
                                </path>
                            </svg>
                            <p class="text-sm font-medium">{{ $t('reports.details.discussion.emptyTitle') }}</p>
                            <p class="text-xs mt-1">{{ $t('reports.details.discussion.emptySubtitle') }}</p>
                        </div>

                        <template v-else>
                            <div v-for="(comment, index) in report.comments" :key="comment.id || index" :class="[
                                'flex gap-3 max-w-[95%] ltr:px-7',
                                comment.userRole === 'Worker' ? 'self-end flex-row-reverse ml-auto' : 'self-start mr-auto'
                            ]">
                                <div :class="[
                                    'w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border shadow-sm overflow-hidden',
                                    comment.userRole === 'Worker' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-white text-slate-600 border-gray-200'
                                ]">
                                    <img v-if="comment.userProfileImageUrl" :src="comment.userProfileImageUrl"
                                        class="w-full h-full object-cover" />
                                    <span v-else>{{ getInitials(comment.userName || comment.userRole) }}</span>
                                </div>

                                <div :class="['flex flex-col', comment.userRole === 'Worker' ? 'items-end'
                                    : 'items-start']">
                                    <div class="flex items-baseline gap-2 mb-1"
                                        :class="comment.userRole === 'Worker' ? 'justify-end rtl:flex-row-reverse' : 'rtl:flex-row-reverse'">
                                        <span class="text-xs font-bold text-slate-700">
                                            {{ comment.userName || comment.userRole }}
                                        </span>
                                        <span class="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                                            {{ formatTime(comment.createdAt) }}
                                        </span>
                                    </div>

                                    <div dir="auto" :class="[
                                        'px-5 py-3 text-sm shadow-sm max-w-[75%]',
                                        comment.userRole === 'Worker'
                                            ? 'bg-emerald-600 text-white rounded-2xl ltr:rounded-tr-sm rtl:rounded-tl-sm'
                                            : 'bg-white border border-gray-100 text-[#000000] rounded-2xl ltr:rounded-tl-sm rtl:rounded-tr-sm'
                                    ]">
                                        {{ comment.content }}
                                    </div>
                                </div>
                            </div>
                        </template>
                    </div>
                </div>

                <div class="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        🗺️ {{ $t('reports.details.location') }}
                    </h3>
                    <div
                        class="h-[300px] w-full rounded-2xl overflow-hidden border border-gray-200 bg-slate-100 relative z-0">
                        <ClientOnly>
                            <LMap style="height: 100%; width: 100%" :zoom="14"
                                :center="[report.latitude, report.longitude]" :use-global-leaflet="false">
                                <LTileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" layer-type="base"
                                    name="OpenStreetMap" />
                                <LMarker :lat-lng="[report.latitude, report.longitude]"></LMarker>
                            </LMap>
                        </ClientOnly>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-1 space-y-6">

                <div class="text-white rounded-3xl p-6 shadow-sm" style="background-color: rgb(50, 50, 50)">
                    <h3 class="font-bold mb-4 pb-4 border-b border-slate-600">{{ $t('reports.details.info') }}</h3>
                    <div class="space-y-4">
                        <div @click="navigateTo(`/categories/${report.categoryId}`)" class="cursor-pointer">
                            <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('reports.details.category') }}</p>
                            <p dir="auto" class="text-sm font-medium">{{ report.categoryName || 'N/A' }}</p>
                        </div>
                        <div @click="navigateTo(`/departments/${report.departmentId}`)" class="cursor-pointer">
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

                <div v-if="report.timeline?.length"
                    class="bg-[#FFFFFF] rounded-3xl p-6 border border-slate-200 shadow-sm transition-colors duration-300">
                    <h3 class="font-bold text-slate-900 mb-6 transition-colors duration-300">
                        ⏱️ {{ $t('reports.details.timeline.title') }}
                    </h3>

                    <div
                        class="relative border-l-2 rtl:border-l-0 rtl:border-r-2 border-slate-200 ml-3 rtl:ml-0 rtl:mr-3 space-y-6 transition-colors duration-300">
                        <div v-for="(event, idx) in report.timeline" :key="'tl-' + idx"
                            class="relative pl-6 rtl:pl-0 rtl:pr-6">
                            <span
                                :class="['absolute -left-[9px] rtl:-left-auto rtl:-right-[9px] top-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center transition-colors', getTimelineStatusColor(event.status, true)]">
                                <span
                                    :class="['w-1.5 h-1.5 rounded-full', getTimelineStatusColor(event.status, false)]"></span>
                            </span>
                            <p
                                class="text-[10px] text-slate-400 font-bold mb-0.5 transition-colors">
                                {{ formatDate(event.date) }}
                            </p>
                            <p class="text-sm font-bold text-slate-700 transition-colors">
                                {{ $t(`reports.index.filters.${event.status.toLowerCase()}`) }}
                            </p>
                        </div>
                    </div>
                </div>

                <div class="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                    <h3 class="font-bold text-slate-900 mb-4 pb-4 border-b border-slate-100">{{
                        $t('reports.details.reporter') }}
                    </h3>
                    <div @click="navigateTo(`/user_management/${report.citizenUserId}`)"
                        class="flex items-center justify-between rounded-2xl hover:bg-slate-50 hover:shadow-sm active:scale-[0.98]">
                        <div class="flex items-center gap-4 cursor-pointer">
                            <img v-if="report.citizenProfileImageUrl" :src="report.citizenProfileImageUrl"
                                class="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-full object-cover">
                            <div v-else
                                class="flex items-center justify-center flex-shrink-0 w-12 h-12 font-bold text-blue-600 bg-blue-100 border border-blue-200 rounded-full">
                                {{ getInitials(report.citizenName) }}
                            </div>
                            <div v-if="report.citizenName" class="hover:opacity-80 transition-opacity">
                                <p dir="auto" class="text-sm font-bold text-slate-900">{{ report.citizenName }}</p>
                                <p class="text-xs text-slate-500">{{ $t('reports.details.citizenId') }}: #{{
                                    report.citizenId || 'N/A' }}</p>
                            </div>
                            <div v-else>
                                <p dir="auto" class="text-sm font-bold text-slate-900">{{
                                    $t('reports.details.anonymousUser') }}</p>
                                <p class="text-xs text-slate-500">{{ $t('reports.details.identityProtected') }}</p>
                            </div>
                        </div>
                        <div class="flex-shrink-0 text-slate-300">
                            <svg class="w-5 h-5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7">
                                </path>
                            </svg>
                        </div>
                    </div>
                </div>

                <div class="p-6 bg-white border shadow-sm rounded-3xl border-gray-100">
                    <h3 class="pb-4 mb-4 font-bold border-b text-slate-900 border-slate-100">
                        {{ $t('reports.details.assignedWorker') }}
                    </h3>

                    <div @click="navigateTo(`/user_management/${report.workerUserId}`)" v-if="report.workerId"
                        class="flex items-center justify-between rounded-2xl hover:bg-slate-50 hover:shadow-sm active:scale-[0.98]">
                        <div class="flex items-center gap-4 cursor-pointer">
                            <img v-if="report.workerProfileImageUrl" :src="report.workerProfileImageUrl"
                                class="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-full object-cover">
                            <div v-else
                                class="flex items-center justify-center flex-shrink-0 w-12 h-12 font-bold text-blue-600 bg-blue-100 border border-blue-200 rounded-full">
                                {{ getInitials(report.workerName) }}
                            </div>
                            <div class="transition-opacity hover:opacity-80">
                                <p dir="auto" class="text-sm font-bold text-slate-900">{{ report.workerName }}</p>
                                <p class="text-xs font-medium text-blue-600">{{ $t('reports.details.currentlyAssigned')
                                }}
                                </p>
                            </div>
                        </div>
                        <div class="flex-shrink-0 text-slate-300">
                            <svg class="w-5 h-5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7">
                                </path>
                            </svg>
                        </div>
                    </div>
                    <div v-else class="py-4 text-center border border-dashed bg-slate-50 rounded-xl border-gray-300">
                        <p class="text-sm font-medium text-slate-500">{{ $t('reports.details.noWorkerAssigned') }}</p>
                    </div>


                </div>

                <div class="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                    <h3 class="font-bold text-slate-900 mb-4 pb-4 border-b border-slate-100">{{
                        $t('reports.details.location') }}
                    </h3>
                    <div class="space-y-4">
                        <div @click="navigateTo(`/areas/${report.areaId}`)" class="cursor-pointer">
                            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('nav.areas') }}</p>
                            <p dir="auto"
                                class="text-sm font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 inline-block">
                                {{ report.areaName || 'N/A' }}
                            </p>
                        </div>
                        <div>
                            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{{
                                $t('reports.details.address') }}</p>
                            <p dir="auto" class="text-sm font-medium text-slate-700">{{ report.location || 'N/A' }}</p>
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

        <!-- Show Media -->
        <Teleport to="body">
            <Transition name="modal-fade">
                <div v-if="isMediaModalOpen"
                    class="fixed inset-0 z-[300] flex items-center justify-center p-0 md:p-4 sm:p-8 overflow-hidden font-sans text-slate-800">

                    <div class="absolute inset-0 transition-opacity duration-300 bg-slate-950/90"
                        @click="closeMediaModal">
                    </div>

                    <button @click="closeMediaModal"
                        class="absolute top-6 right-6 lg:top-8 lg:right-10 z-[320] group w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white/70 hover:text-white transition-all duration-300 hover:scale-110 hover:rotate-90 active:scale-90 shadow-2xl">
                        <svg class="w-5 h-5 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>

                    <div class="absolute inset-y-0 hidden md:flex items-center left-4 lg:left-8 z-[310]">
                        <button @click.stop="prevMedia" v-if="allMedia.length > 1"
                            class="group w-14 h-14 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white/70 hover:text-white transition-all duration-300 hover:-translate-x-1 hover:scale-110 active:scale-95 shadow-2xl">
                            <svg class="w-6 h-6 rtl:rotate-180 stroke-[2.5] group-hover:-translate-x-0.5 transition-transform duration-300"
                                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
                            </svg>
                        </button>
                    </div>

                    <div class="absolute inset-y-0 hidden md:flex items-center right-4 lg:right-8 z-[310]">
                        <button @click.stop="nextMedia" v-if="allMedia.length > 1"
                            class="group w-14 h-14 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white/70 hover:text-white transition-all duration-300 hover:translate-x-1 hover:scale-110 active:scale-95 shadow-2xl">
                            <svg class="w-6 h-6 rtl:rotate-180 stroke-[2.5] group-hover:translate-x-0.5 transition-transform duration-300"
                                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"></path>
                            </svg>
                        </button>
                    </div>

                    <div class="relative w-full h-full md:max-w-[90vw] lg:max-w-[85vw] md:h-[85vh] flex flex-col items-center justify-center select-none overflow-hidden pb-24 md:pb-0 touch-pan-y"
                        @touchstart="handleTouchStart" @touchend="handleTouchEnd">

                        <div class="relative flex items-center justify-center w-full h-full" v-if="allMedia.length > 0">
                            <Transition :name="slideDirection">
                                <div :key="allMedia[currentIndex].url"
                                    class="absolute inset-0 flex items-center justify-center p-2 md:p-0">
                                    <template v-if="allMedia[currentIndex].type === 'image'">
                                        <img :src="allMedia[currentIndex].url" draggable="false"
                                            class="object-contain max-w-full max-h-full rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10 pointer-events-none" />
                                    </template>
                                    <template v-else>
                                        <video :src="allMedia[currentIndex].url" controls autoplay playsinline
                                            class="max-w-full max-h-full rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10 bg-[#000000]"></video>
                                    </template>
                                </div>
                            </Transition>
                        </div>

                        <div
                            class="absolute inset-x-6 bottom-8 z-[310] flex md:hidden items-center justify-between pointer-events-none">
                            <button @click.stop="nextMedia" v-if="allMedia.length > 1"
                                class="flex items-center justify-center w-12 h-12 transition-all border rounded-full shadow-2xl pointer-events-auto group bg-white/10 hover:bg-white/20 border-white/10 text-white/80 hover:text-white active:scale-95">
                                <svg class="w-6 h-6 rtl:rotate-180 stroke-[2.5]" fill="none" stroke="currentColor"
                                    viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"></path>
                                </svg>
                            </button>
                            <div v-else class="w-12 h-12"></div> <button @click.stop="prevMedia"
                                v-if="allMedia.length > 1"
                                class="flex items-center justify-center w-12 h-12 transition-all border rounded-full shadow-2xl pointer-events-auto group bg-white/10 hover:bg-white/20 border-white/10 text-white/80 hover:text-white active:scale-95">
                                <svg class="w-6 h-6 rtl:rotate-180 stroke-[2.5]" fill="none" stroke="currentColor"
                                    viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
                                </svg>
                            </button>
                            <div v-else class="w-12 h-12"></div>
                        </div>

                        <div v-if="allMedia.length > 0"
                            class="absolute bottom-10 md:bottom-4 lg:bottom-0 left-1/2 -translate-x-1/2 px-5 py-2.5 bg-[#000000]/50 border border-white/10 rounded-full text-white/90 text-xs font-bold tracking-[0.2em] uppercase z-[310] flex items-center gap-3 shadow-2xl">
                            <span>{{ String(currentIndex + 1).padStart(2, '0') }}</span>
                            <div class="w-1.5 h-1.5 rounded-full bg-white/30"></div>
                            <span class="text-white/50">{{ String(allMedia.length).padStart(2, '0') }}</span>
                        </div>

                    </div>
                </div>
            </Transition>
        </Teleport>

        <!-- Show Message -->
        <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="top" elevation="24">
            <div class="flex items-center gap-2 font-medium">
                <v-icon v-if="snackbar.color === 'success'" icon="mdi-check-circle"></v-icon>
                <v-icon v-else icon="mdi-alert-circle"></v-icon>
                {{ snackbar.message }}
            </div>
            <template v-slot:actions>
                <button @click="snackbar.show = false" class="p-1 rounded-full hover:bg-[#FFFFFF]/20 transition-colors">
                    <v-icon icon="mdi-close" size="small"></v-icon>
                </button>
            </template>
        </v-snackbar>

        <v-dialog v-model="showDeleteConfirm" max-width="400">
            <v-card class="p-2 text-center shadow-xl rounded-[1.5rem] transition-colors duration-300">
                <div
                    class="w-16 h-16 mx-auto mt-6 bg-rose-50 text-rose-500 border border-rose-100 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-300">
                    <v-icon size="36">mdi-alert-circle-outline</v-icon>
                </div>

                <h3 class="text-xl font-extrabold text-slate-800 mb-2 transition-colors duration-300">
                    {{ $t('reports.details.actions.deleteConfirmTitle') }}
                </h3>
                <p class="text-sm font-medium text-slate-500 mb-8 px-6 leading-relaxed transition-colors duration-300">
                    {{ $t('reports.details.actions.deleteConfirmText') }}
                </p>

                <div class="flex items-center justify-center gap-3 mb-4 px-6">
                    <v-btn flex-1 variant="text" color="#64748b" height="48" class="font-bold rounded-xl"
                        @click="showDeleteConfirm = false">
                        {{ $t('reports.details.actions.btnCancel') }}
                    </v-btn>
                    <v-btn flex-1 color="#e11d48" variant="flat" height="48"
                        class="font-bold rounded-xl text-white shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
                        :loading="deleteLoading" @click="handleDeleteReport">
                        {{ $t('reports.details.actions.btnConfirmDelete') }}
                    </v-btn>
                </div>
            </v-card>
        </v-dialog>
    </div>
</template>

<style scoped>
/* Modal Overall Fade */
.modal-fade-enter-active,
.modal-fade-leave-active {
    transition: opacity 0.4s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
    opacity: 0;
}

/* Slide Left Animation (Next) */
.slide-left-enter-active,
.slide-left-leave-active {
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-left-enter-from {
    transform: translateX(100%);
    opacity: 0;
}

.slide-left-leave-to {
    transform: translateX(-100%);
    opacity: 0;
}

/* Slide Right Animation (Prev) */
.slide-right-enter-active,
.slide-right-leave-active {
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-right-enter-from {
    transform: translateX(-100%);
    opacity: 0;
}

.slide-right-leave-to {
    transform: translateX(100%);
    opacity: 0;
}
</style>