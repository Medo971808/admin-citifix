<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 p-4 sm:p-6 md:p-8 relative">

        <!-- Global Snackbar for Notifications -->
        <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="top" elevation="24">
            <div class="flex items-center gap-2 font-medium">
                <v-icon v-if="snackbar.color === 'success'" icon="mdi-check-circle"></v-icon>
                <v-icon v-else icon="mdi-alert-circle"></v-icon>
                {{ snackbar.message }}
            </div>
            <template v-slot:actions>
                <button @click="snackbar.show = false" class="p-1 rounded-full hover:bg-white/20 transition-colors">
                    <v-icon icon="mdi-close" size="small"></v-icon>
                </button>
            </template>
        </v-snackbar>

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
            <template v-if="statsLoading">
                <v-skeleton-loader v-for="i in 3" :key="'stat-skel-'+i" type="article" class="rounded-2xl shadow"></v-skeleton-loader>
            </template>
            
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
                
                <div class="flex items-center justify-between mb-6 flex-wrap gap-4">
                    <h3 class="text-lg font-bold text-gray-800 flex items-center gap-2">
                        🌟 {{ $t('home.achievements.title') }}
                        <span class="text-xs font-bold bg-gray-100 text-gray-500 px-2 py-1 rounded-md ml-2 rtl:mr-2 rtl:ml-0">
                            {{ achievementsList.length }} / 5
                        </span>
                    </h3>
                    
                    <div class="flex items-center gap-2">
                        <button v-if="achievementsList.length < 5" @click="openAddModal" 
                            class="px-4 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-sm font-bold hover:bg-emerald-600 hover:text-white transition-colors flex items-center gap-1">
                            <v-icon size="16">mdi-plus</v-icon> {{ $t('home.achievements.addButton') }}
                        </button>
                        
                        <button @click="refreshData" :class="{'animate-spin': achievementsLoading}" class="p-2 text-gray-400 hover:text-primary-600 transition-colors bg-gray-50 rounded-lg hover:bg-gray-100">
                            <v-icon>mdi-refresh</v-icon>
                        </button>
                    </div>
                </div>

                <div v-if="achievementsLoading" class="space-y-4">
                    <v-skeleton-loader v-for="i in 3" :key="'ach-skel-'+i" type="list-item-avatar-two-line" class="rounded-xl border border-gray-100"></v-skeleton-loader>
                </div>

                <div v-else-if="achievementsError" class="bg-red-50 text-red-600 p-4 rounded-xl text-center text-sm font-medium">
                    {{ achievementsError.message || $t('home.achievements.error') }}
                </div>

                <div v-else-if="!achievementsList.length" class="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-2xl">
                    <v-icon size="48" class="mb-3 opacity-50">mdi-trophy-outline</v-icon>
                    <p class="mb-4">{{ $t('home.achievements.empty') }}</p>
                </div>

                <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div v-for="achievement in achievementsList" :key="achievement.reportId" 
                        class="group flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/50 transition-all cursor-pointer relative"
                        @click="navigateTo(`/reports/${achievement.reportId}`)">
                        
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

                        <div class="flex-1 min-w-0 flex flex-col justify-center">
                            <div class="flex justify-between items-start mb-1">
                                <h4 class="font-bold text-gray-800 text-base truncate pr-2">
                                    {{ achievement.title }}
                                </h4>
                                
                                <div class="flex items-center gap-2">
                                    <span class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap hidden sm:block">
                                        {{ $t('home.achievements.completedAt') }}: {{ formatDate(achievement.completedAt) }}
                                    </span>
                                    
                                    <!-- Delete Button -->
                                    <button @click.stop="handleRemove(achievement.reportId)" 
                                        class="text-amber-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-colors focus:outline-none"
                                        title="Remove from Top Achievements">
                                        <v-progress-circular v-if="removingIds.has(achievement.reportId)" indeterminate color="red" :size="18" :width="2"></v-progress-circular>
                                        <v-icon v-else size="20">mdi-star-minus</v-icon>
                                    </button>
                                </div>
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

        <!-- Custom Teleport Modal for Add Achievement -->
        <Teleport to="body">
            <transition name="fade">
                <div v-if="showAddModal" 
                    class="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                    @click.self="showAddModal = false">
                    
                    <div class="bg-white rounded-2xl shadow-2xl flex flex-col w-full max-w-[600px] max-h-[85vh] transform transition-all">
                        
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/80 rounded-t-2xl shrink-0">
                            <div>
                                <h3 class="font-bold text-gray-800 text-lg">{{ $t('home.achievements.modal.title') }}</h3>
                                <p class="text-xs text-gray-500 mt-1">{{ $t('home.achievements.modal.subtitle') }}</p>
                            </div>
                            <button @click="showAddModal = false" class="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors">
                                <v-icon>mdi-close</v-icon>
                            </button>
                        </div>

                        <div class="p-5 overflow-y-auto custom-scrollbar flex-1">
                            <div v-if="allAchvsPending" class="flex flex-col items-center justify-center p-12 gap-3 text-emerald-600">
                                <v-progress-circular indeterminate color="emerald" size="40"></v-progress-circular>
                                <span class="text-sm font-medium">{{ $t('home.achievements.modal.loading') }}</span>
                            </div>
                            
                            <div v-else-if="!availableAchievements.length" class="text-center p-8 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <v-icon size="40" class="mb-2 opacity-40">mdi-check-all</v-icon>
                                <p class="text-sm font-medium">{{ $t('home.achievements.modal.empty') }}</p>
                            </div>
                            
                            <div v-else class="flex flex-col gap-3">
                                <div v-for="ach in availableAchievements" :key="ach.reportId" 
                                    class="flex justify-between items-center p-3 sm:p-4 border border-gray-100 rounded-xl hover:border-emerald-200 hover:bg-emerald-50/30 transition-colors">
                                    
                                    <div class="min-w-0 pr-4">
                                        <div class="flex items-center gap-2 mb-1">
                                            <span class="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded" dir="ltr">#{{ ach.reportId }}</span>
                                            <h4 class="font-bold text-sm text-gray-800 truncate" :title="ach.title">{{ ach.title }}</h4>
                                        </div>
                                        <p class="text-xs text-gray-500 truncate">{{ ach.workerName }} • {{ ach.categoryName }}</p>
                                    </div>
                                    
                                    <button @click="handleAdd(ach.reportId)" :disabled="addingIds.has(ach.reportId)" 
                                        class="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 disabled:opacity-50 min-w-[70px] flex justify-center items-center shadow-sm transition-colors shrink-0">
                                        <v-progress-circular v-if="addingIds.has(ach.reportId)" indeterminate color="white" :size="16" :width="2"></v-progress-circular>
                                        <span v-else>{{ $t('home.achievements.modal.selectButton') }}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </transition>
        </Teleport>

    </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Admin Dashboard' })

const { getDashboardStats, getTopAchievements } = useAdminDashboard()
const { getAllAchievements, removeFromTopAchievements, addToTopAchievements } = useAchievements()

const snackbar = ref({ show: false, color: 'success', message: '' })
const showAddModal = ref(false)
const removingIds = ref(new Set<number | string>())
const addingIds = ref(new Set<number | string>())

const { data: rawStats, pending: statsLoading, refresh: refreshStats } = getDashboardStats()
const { data: rawAchievements, pending: achievementsLoading, error: achievementsError, refresh: refreshAchv } = getTopAchievements()
const { data: allAchievementsRaw, pending: allAchvsPending, refresh: refreshAllAchvs } = getAllAchievements()

const stats = computed(() => rawStats.value || null)
const achievementsList = computed(() => rawAchievements.value || [])

const availableAchievements = computed(() => {
    if (!allAchievementsRaw.value || !allAchievementsRaw.value.items) return []
    const topIds = achievementsList.value.map((a: any) => a.reportId)
    return allAchievementsRaw.value.items.filter((a: any) => !topIds.includes(a.reportId))
})

const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';
    const safeDateString = dateString.endsWith('Z') ? dateString : `${dateString}Z`;
    return new Date(safeDateString).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo',
    });
};

const showToast = (message: string, color: 'success' | 'error' = 'success') => {
    snackbar.value = { show: true, color, message }
}

const refreshData = () => {
    refreshStats()
    refreshAchv()
    if (showAddModal.value) refreshAllAchvs()
}

const openAddModal = () => {
    refreshAllAchvs()
    showAddModal.value = true
}

const handleRemove = async (reportId: number | string) => {
    removingIds.value.add(reportId)
    const response = await removeFromTopAchievements(reportId)
    removingIds.value.delete(reportId)

    if (response.success) {
        showToast(response.message, 'success')
        refreshAchv()
    } else {
        showToast(response.message, 'error')
    }
}

const handleAdd = async (reportId: number | string) => {
    addingIds.value.add(reportId)
    const response = await addToTopAchievements(reportId)
    addingIds.value.delete(reportId)

    if (response.success) {
        showToast(response.message, 'success')
        await refreshAchv()
        
        if (achievementsList.value.length >= 5) {
            showAddModal.value = false
        }
    } else {
        showToast(response.message, 'error')
    }
}

watch(showAddModal, (isOpen) => {
    if (isOpen) {
        document.body.style.overflow = 'hidden'
    } else {
        document.body.style.overflow = ''
    }
})

onUnmounted(() => {
    document.body.style.overflow = ''
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 20px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background-color: #94a3b8;
}

/* Modal Fade Animation */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>