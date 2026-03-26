<template>
    <div>
        <div class="max-w-5xl mx-auto w-full animate-fade-in pb-10 relative">

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 class="text-3xl font-extrabold text-[#1b4332] tracking-tight">
                        {{ $t('notifications.title') }}
                    </h1>
                    <p class="text-sm text-[#52796f] mt-1 font-medium">
                        {{ $t('notifications.subtitle') }}
                    </p>
                </div>

                <div class="flex flex-wrap items-center gap-3">
                    <button v-if="hasUnreadNotifications && !isLoading" @click="handleMarkAllAsRead"
                        class="group flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-[#2d6a4f] bg-[#edf7f1] hover:bg-[#d8f3dc] hover:shadow-sm rounded-xl transition-all duration-200">
                        <v-icon size="small" class="group-hover:scale-110 transition-transform">mdi-check-all</v-icon>
                        {{ $t('notifications.markAllAsRead') }}
                    </button>

                    <button v-if="notifications.length > 0 && !isLoading" @click="isClearModalOpen = true"
                        class="group flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 hover:shadow-sm rounded-xl transition-all duration-200 focus:ring-2 focus:ring-red-200">
                        <v-icon size="small"
                            class="group-hover:scale-110 transition-transform">mdi-delete-sweep-outline</v-icon>
                        {{ $t('notifications.clearAll') }}
                    </button>
                </div>
            </div>

            <div
                class="bg-white rounded-2xl shadow-sm border border-[#e6f0ea] overflow-hidden min-h-[400px] flex flex-col">

                <div v-if="isLoading" class="p-6 space-y-4">
                    <div v-for="i in 5" :key="i" class="animate-pulse flex gap-4 p-4 rounded-xl border border-gray-100">
                        <div class="w-12 h-12 bg-gray-200 rounded-full shrink-0"></div>
                        <div class="flex-1 space-y-3 py-1">
                            <div class="h-4 bg-gray-200 rounded w-1/3"></div>
                            <div class="space-y-2">
                                <div class="h-3 bg-gray-100 rounded"></div>
                                <div class="h-3 bg-gray-100 rounded w-5/6"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else-if="notifications.length === 0"
                    class="flex-1 flex flex-col items-center justify-center text-center p-10">
                    <div class="w-24 h-24 bg-[#edf7f1] rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <v-icon size="x-large" class="text-[#74c69d] opacity-80"
                            style="font-size: 48px;">mdi-bell-sleep-outline</v-icon>
                    </div>
                    <h3 class="text-xl font-extrabold text-[#1b4332] mb-2">{{ $t('notifications.emptyTitle') }}</h3>
                    <p class="text-[#52796f] max-w-sm text-sm leading-relaxed">
                        {{ $t('notifications.emptyDesc') }}
                    </p>
                </div>

                <div v-else class="divide-y divide-[#e6f0ea] flex-1">
                    <div v-for="notification in notifications" :key="notification.id"
                        class="group relative flex flex-col sm:flex-row gap-4 p-5 transition-all duration-300 hover:bg-[#f8fdf9]"
                        :class="!notification.isRead ? 'bg-[#f4fbf6]' : 'bg-white'">

                        <div v-if="!notification.isRead"
                            class="absolute start-0 top-1/2 -translate-y-1/2 w-1 h-14 bg-[#2d6a4f] rounded-e-full shadow-[0_0_8px_rgba(45,106,79,0.4)]">
                        </div>

                        <div class="flex-shrink-0 flex items-start">
                            <div class="w-12 h-12 rounded-full flex items-center justify-center shadow-sm border-2 border-white ring-1 ring-gray-100"
                                :class="getNotificationConfig(notification.type).bgClass">
                                <v-icon :class="getNotificationConfig(notification.type).iconClass">
                                    {{ getNotificationConfig(notification.type).icon }}
                                </v-icon>
                            </div>
                        </div>

                        <div class="flex-1 min-w-0">
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 mb-1">
                                <h4 class="text-base font-bold truncate"
                                    :class="!notification.isRead ? 'text-[#1b4332]' : 'text-[#344e41]'">
                                    {{ notification.title || $t('notifications.systemNotification') }}
                                </h4>
                                <span
                                    class="text-xs font-semibold text-[#74c69d] whitespace-nowrap flex items-center gap-1">
                                    <v-icon size="x-small">mdi-clock-outline</v-icon>
                                    {{ formatTimeAgo(notification.createdAt) }}
                                </span>
                            </div>
                            <p v-if="notification.message"
                                class="text-sm text-[#52796f] leading-relaxed line-clamp-2 pr-8 rtl:pr-0 rtl:pl-8 sm:pr-0 sm:rtl:pl-0">
                                {{ notification.message }}
                            </p>
                        </div>

                        <div
                            class="flex sm:flex-col items-center sm:justify-center gap-2 mt-4 sm:mt-0 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <button v-if="!notification.isRead" @click="handleMarkAsRead(notification.id)"
                                class="flex-1 sm:flex-none p-2 flex items-center justify-center text-[#2d6a4f] bg-[#edf7f1] hover:bg-[#d8f3dc] rounded-lg transition-colors tooltip"
                                :title="$t('notifications.markAsRead')">
                                <v-icon size="small">mdi-check-all</v-icon>
                            </button>

                            <button @click="handleDelete(notification.id)"
                                class="flex-1 sm:flex-none p-2 flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-700 rounded-lg transition-colors tooltip"
                                :title="$t('notifications.delete')">
                                <v-icon size="small">mdi-trash-can-outline</v-icon>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <Transition name="modal">
            <div v-if="isClearModalOpen" class="fixed inset-0 z-[200] flex items-center justify-center p-4">
                <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" @click="isClearModalOpen = false"></div>

                <div
                    class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 overflow-hidden transform transition-all">
                    <div class="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
                        <v-icon class="text-red-600">mdi-alert-outline</v-icon>
                    </div>

                    <h3 class="text-xl font-bold text-center text-gray-900 mb-2">
                        {{ $t('notifications.modal.title') }}
                    </h3>
                    <p class="text-center text-gray-500 text-sm mb-6">
                        {{ $t('notifications.modal.desc') }}
                    </p>

                    <div class="flex gap-3">
                        <button @click="isClearModalOpen = false"
                            class="flex-1 py-2.5 px-4 bg-white border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors">
                            {{ $t('notifications.modal.cancel') }}
                        </button>
                        <button @click="confirmClearAll"
                            class="flex-1 py-2.5 px-4 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
                            <v-icon size="small">mdi-delete</v-icon>
                            {{ $t('notifications.modal.confirm') }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>

<script setup lang="ts">
const { t, locale } = useI18n()
const { 
    getNotifications, 
    markAsRead, 
    markAllAsRead, 
    clearAllNotifications, 
    deleteNotification,
    unreadCount
} = useNotifications()

const notifications = ref<any[]>([])
const isLoading = ref(true)
const isClearModalOpen = ref(false)

const hasUnreadNotifications = computed(() => {
    return notifications.value.some(n => !n.isRead)
})

const fetchNotifications = async () => {
    isLoading.value = true
    const { success, data } = await getNotifications()
    if (success && data) {
        notifications.value = data as any
        unreadCount.value = notifications.value.filter(n => !n.isRead).length
    }
    isLoading.value = false
}

const handleMarkAsRead = async (id: number | string) => {
    const item = notifications.value.find(n => n.id === id)
    if (item && !item.isRead) {
        item.isRead = true
        unreadCount.value = Math.max(0, unreadCount.value - 1)
    }
    await markAsRead(id)
}

const handleMarkAllAsRead = async () => {
    const unreadItems = notifications.value.filter(n => !n.isRead)
    if (!unreadItems.length) return
    
    unreadItems.forEach(n => n.isRead = true)
    
    const previousCount = unreadCount.value
    unreadCount.value = 0 
    
    const { success } = await markAllAsRead()
    if (!success) {
        unreadItems.forEach(n => n.isRead = false)
        unreadCount.value = previousCount
    }
}

const handleDelete = async (id: number | string) => {
    const itemToDelete = notifications.value.find(n => n.id === id)
    if (itemToDelete && !itemToDelete.isRead) {
        unreadCount.value = Math.max(0, unreadCount.value - 1)
    }
    notifications.value = notifications.value.filter(n => n.id !== id)
    await deleteNotification(id)
}

const confirmClearAll = async () => {
    isClearModalOpen.value = false
    notifications.value = []
    unreadCount.value = 0
    await clearAllNotifications()
}

const getNotificationConfig = (type: string | null) => {
    const configs: Record<string, any> = {
        'alert': { icon: 'mdi-alert-circle-outline', bgClass: 'bg-red-50', iconClass: 'text-red-500' },
        'success': { icon: 'mdi-check-circle-outline', bgClass: 'bg-[#edf7f1]', iconClass: 'text-[#2d6a4f]' },
        'info': { icon: 'mdi-information-outline', bgClass: 'bg-blue-50', iconClass: 'text-blue-500' },
        'report': { icon: 'mdi-file-document-outline', bgClass: 'bg-orange-50', iconClass: 'text-orange-500' },
        'default': { icon: 'mdi-bell-outline', bgClass: 'bg-gray-50', iconClass: 'text-gray-500' }
    }
    return configs[type?.toLowerCase() || 'default'] || configs['default']
}

const formatTimeAgo = (dateString: string | null) => {
    if (!dateString) return t('users.noActivity') || 'No activity';

    const utcDateString = dateString.endsWith('Z') ? dateString : `${dateString}Z`;

    const date = new Date(utcDateString);
    const now = new Date();

    const diffInSeconds = Math.round((date.getTime() - now.getTime()) / 1000);

    const rtf = new Intl.RelativeTimeFormat(locale.value, { numeric: 'auto' });

    const absDiff = Math.abs(diffInSeconds);

    if (absDiff < 60) {
        return rtf.format(diffInSeconds, 'second');
    } else if (absDiff < 3600) {
        return rtf.format(Math.round(diffInSeconds / 60), 'minute');
    } else if (absDiff < 86400) {
        return rtf.format(Math.round(diffInSeconds / 3600), 'hour');
    } else if (absDiff < 2592000) {
        return rtf.format(Math.round(diffInSeconds / 86400), 'day');
    } else if (absDiff < 31536000) {
        return rtf.format(Math.round(diffInSeconds / 2592000), 'month');
    } else {
        return rtf.format(Math.round(diffInSeconds / 31536000), 'year');
    }
}

onMounted(() => {
    fetchNotifications()
})
</script>

<style scoped>
.animate-fade-in {
    animation: fadeIn 0.4s ease-out forwards;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
    transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
    transform: scale(0.95) translateY(10px);
}

::-webkit-scrollbar {
    width: 6px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background: #d8f3dc;
    border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
    background: #74c69d;
}
</style>