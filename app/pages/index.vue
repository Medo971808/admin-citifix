<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 p-4 sm:p-6 md:p-8">

        <!-- Welcome Banner -->
        <section class="mb-6 sm:mb-10">
            <div class="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-2xl p-6 sm:p-8 shadow-lg">
                <h1 class="text-2xl sm:text-3xl font-bold mb-2">
                    {{ $t('home.welcome.title') }}
                </h1>
                <p class="text-primary-100 text-sm sm:text-base">
                    {{ $t('home.welcome.subtitle') }}
                </p>
                <div class="mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <button @click="navigateTo('/reports')"
                        class="w-full sm:w-auto text-center bg-white text-primary-700 px-6 py-2.5 sm:py-2 rounded-lg font-semibold hover:scale-105 transition">
                        {{ $t('home.welcome.viewReports') }}
                    </button>
                    <button @click="navigateTo('/user_management')"
                        class="w-full sm:w-auto text-center border border-white px-6 py-2.5 sm:py-2 rounded-lg hover:bg-white hover:text-primary-700 transition">
                        {{ $t('home.welcome.manageUsers') }}
                    </button>
                </div>
            </div>
        </section>

        <!-- Dynamic Quick Stats -->
        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-10">
            <!-- Loading Skeletons for Stats -->
            <template v-if="statsLoading">
                <v-skeleton-loader v-for="i in 3" :key="'stat-skel-'+i" type="article" class="rounded-2xl shadow"></v-skeleton-loader>
            </template>
            
            <!-- Actual Stats -->
            <template v-else-if="stats">
                <div class="bg-white rounded-2xl p-5 sm:p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <p class="text-gray-500 text-xs sm:text-sm">{{ $t('home.stats.totalUsers') }}</p>
                    <h2 class="text-2xl sm:text-3xl font-bold text-primary-600 mt-2">{{ stats.totalUsers }}</h2>
                    <p :class="['text-xs sm:text-sm mt-1 font-medium', stats.totalUsersChangePercent >= 0 ? 'text-emerald-500' : 'text-rose-500']">
                        {{ stats.totalUsersChangePercent > 0 ? '+' : '' }}{{ stats.totalUsersChangePercent }}% {{ $t('home.stats.userGrowth') }}
                    </p>
                </div>

                <div class="bg-white rounded-2xl p-5 sm:p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <p class="text-gray-500 text-xs sm:text-sm">{{ $t('home.stats.activeReports') }}</p>
                    <h2 class="text-2xl sm:text-3xl font-bold text-primary-600 mt-2">{{ stats.activeReports }}</h2>
                    <p class="text-emerald-500 text-xs sm:text-sm mt-1 font-medium">
                        +{{ stats.newReportsToday }} {{ $t('home.stats.newToday') }}
                    </p>
                </div>

                <div class="bg-white rounded-2xl p-5 sm:p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1 sm:col-span-2 lg:col-span-1">
                    <p class="text-gray-500 text-xs sm:text-sm">{{ $t('home.stats.pendingRequests') }}</p>
                    <h2 class="text-2xl sm:text-3xl font-bold text-amber-500 mt-2">{{ stats.pendingReports }}</h2>
                    <p class="text-gray-400 text-xs sm:text-sm mt-1 font-medium">{{ $t('home.stats.needsAttention') }}</p>
                </div>
            </template>
        </section>

        <!-- Dynamic Top Achievements Section -->
        <section class="grid grid-cols-1 gap-6">
            <div class="bg-white rounded-2xl p-5 sm:p-6 shadow">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-lg font-bold text-gray-800 flex items-center gap-2">
                        🌟 {{ $t('home.achievements.title') }}
                    </h3>
                    <button @click="refreshData" :class="{'animate-spin': achievementsLoading}" class="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                        <v-icon>mdi-refresh</v-icon>
                    </button>
                </div>

                <!-- Loading State -->
                <div v-if="achievementsLoading" class="space-y-4">
                    <v-skeleton-loader v-for="i in 3" :key="'ach-skel-'+i" type="list-item-avatar-two-line" class="rounded-xl border border-gray-100"></v-skeleton-loader>
                </div>

                <!-- Error State -->
                <div v-else-if="achievementsError" class="bg-red-50 text-red-600 p-4 rounded-xl text-center text-sm font-medium">
                    {{ achievementsError.message || $t('home.achievements.error') }}
                </div>

                <!-- Empty State -->
                <div v-else-if="!achievementsList.length" class="text-center py-8 text-gray-400">
                    <v-icon size="48" class="mb-3 opacity-50">mdi-trophy-broken</v-icon>
                    <p>{{ $t('home.achievements.empty') }}</p>
                </div>

                <!-- Data State -->
                <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div v-for="achievement in achievementsList" :key="achievement.reportId" 
                        class="group flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/50 transition-all cursor-pointer"
                        @click="navigateTo(`/reports/${achievement.reportId}`)">
                        
                        <!-- Thumbnail -->
                        <div class="w-full sm:w-24 h-32 sm:h-24 shrink-0 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 relative">
                            <img v-if="achievement.completionImageUrls?.length" 
                                 :src="achievement.completionImageUrls[0]" 
                                 class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            <div v-else class="w-full h-full flex items-center justify-center text-gray-300 bg-gray-50">
                                <v-icon size="32">mdi-image-off-outline</v-icon>
                            </div>
                            <div v-if="achievement.completionImageUrls?.length > 1" class="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-1.5 rounded-md font-bold backdrop-blur-sm">
                                +{{ achievement.completionImageUrls.length - 1 }}
                            </div>
                        </div>

                        <!-- Content -->
                        <div class="flex-1 min-w-0 flex flex-col justify-center">
                            <div class="flex justify-between items-start mb-1">
                                <h4 class="font-bold text-gray-800 text-base truncate pr-2">
                                    {{ achievement.title }}
                                </h4>
                                <span class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                                    {{ $t('home.achievements.completedAt') }}: {{ formatDate(achievement.completedAt) }}
                                </span>
                            </div>
                            
                            <p class="text-xs text-gray-500 mb-2 flex items-center gap-1 truncate">
                                <v-icon size="12" color="primary">mdi-account-hard-hat</v-icon>
                                <span class="font-medium text-gray-700">{{ achievement.workerName }}</span>
                                <span class="mx-1 text-gray-300">•</span>
                                {{ achievement.categoryName }}
                            </p>

                            <p dir="auto" class="text-sm text-gray-600 bg-white p-2 rounded-lg border border-gray-100 italic line-clamp-2 shadow-sm">
                                "{{ achievement.completionNote }}"
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Admin Dashboard' })

const { getDashboardStats, getTopAchievements } = useAdminDashboard()

const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';
    
    const safeDateString = dateString.endsWith('Z') ? dateString : `${dateString}Z`;
    
    return new Date(safeDateString).toLocaleString('en-US', {
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: 'numeric', 
        minute: '2-digit', 
        timeZone: 'Africa/Cairo',
    });
};

const { data: rawStats, pending: statsLoading, refresh: refreshStats } = getDashboardStats()
const stats = computed(() => rawStats.value || null)

const { data: rawAchievements, pending: achievementsLoading, error: achievementsError, refresh: refreshAchv } = getTopAchievements()
const achievementsList = computed(() => rawAchievements.value || [])

const refreshData = () => {
    refreshStats()
    refreshAchv()
}
</script>