<template>
    <div class="flex h-screen w-full bg-[#f6faf7] overflow-hidden">

        <div v-if="isSidebarOpen" @click="isSidebarOpen = false"
            class="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[105] lg:hidden transition-opacity"></div>

        <aside :class="[
            'fixed inset-y-0 start-0 z-[110] w-72 bg-white border-e border-[#e6f0ea] flex flex-col shadow-2xl lg:shadow-sm transition-transform duration-300 ease-in-out lg:relative lg:!translate-x-0',
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        ]">
            <div class="p-6 flex-shrink-0">
                <div class="flex items-center justify-between mb-5">
                    <div class="flex items-center gap-3">
                        <NuxtImg src="/citiFixLogo.svg" class="w-11 h-11" />
                        <div>
                            <h1 class="font-extrabold text-xl text-[#1b4332] tracking-wide">
                                {{ $t('brand.title') }}
                            </h1>
                            <p class="text-xs text-[#74c69d] font-medium tracking-wider">
                                {{ $t('brand.subtitle') }}
                            </p>
                        </div>
                    </div>

                    <button @click="isSidebarOpen = false"
                        class="lg:hidden p-1 text-gray-400 hover:text-gray-600 bg-gray-50 rounded-lg">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div class="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-200px)]">
                    <NuxtLink v-for="item in navItems" :key="item.labelKey" :to="item.link"
                        class="group relative flex items-center gap-3 px-4 py-2 rounded-md transition-all duration-200"
                        :class="route.path === item.link
                            ? 'bg-[#d8f3dc] text-[#1b4332] font-semibold shadow-sm'
                            : 'text-[#344e41] hover:bg-[#edf7f1]'">

                        <span v-if="route.path === item.link"
                            class="absolute start-0 top-0 bottom-0 w-1 bg-[#2d6a4f] rounded-e-lg">
                        </span>

                        <v-icon :class="route.path === item.link
                            ? 'text-[#2d6a4f]'
                            : 'text-[#52796f] group-hover:text-[#2d6a4f]'">
                            {{ item.icon }}
                        </v-icon>

                        <span class="flex-1">
                            {{ $t(item.labelKey) }}
                        </span>

                        <span v-if="item.link === '/notifications' && unreadCount > 0"
                            class="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                            {{ unreadCount > 99 ? '99+' : unreadCount }}
                        </span>

                    </NuxtLink>
                </div>
            </div>

            <div class="mt-auto p-3 border-t border-[#e6f0ea] bg-[#f8fdf9] flex-shrink-0">
                <div class="flex items-center gap-3 mb-5">

                    <div v-if="user"
                        class="h-12 w-12 rounded-full bg-[#d8f3dc] flex items-center justify-center text-[#2d6a4f] text-lg font-bold shadow-sm overflow-hidden">
                        <img v-if="user?.profileImage" :src="user.profileImage" alt="Admin Photo"
                            class="w-full h-full object-cover">
                        <span v-else>{{ user.fullName?.charAt(0).toUpperCase() }}</span>
                    </div>
                    <div v-else class="h-12 w-12 rounded-full bg-[#d8f3dc]/60 animate-pulse shadow-sm">
                    </div>

                    <div class="flex-1 min-w-0">
                        <template v-if="user">
                            <p class="text-sm font-semibold text-[#1b4332] truncate">
                                {{ user.fullName }}
                            </p>
                            <p class="text-xs text-[#74c69d] truncate">
                                {{ user.email }}
                            </p>
                        </template>
                        <template v-else>
                            <div class="h-3.5 w-24 bg-[#d8f3dc]/60 animate-pulse rounded mb-1.5"></div>
                            <div class="h-2.5 w-32 bg-[#d8f3dc]/40 animate-pulse rounded"></div>
                        </template>
                    </div>

                </div>

                <button @click="handleSignOut"
                    class="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-[#2d6a4f] text-white text-sm font-medium hover:bg-[#1b4332] transition">
                    <v-icon small>mdi-logout</v-icon>
                    {{ $t('auth.signOut') }}
                </button>
            </div>
        </aside>

        <main class="flex-1 flex flex-col h-screen overflow-hidden relative">

            <header
                class="lg:hidden flex items-center justify-between bg-white border-b border-[#e6f0ea] px-4 py-3 flex-shrink-0 z-40 shadow-sm">
                <div class="flex items-center gap-3">
                    <button @click="isSidebarOpen = true"
                        class="p-2 text-[#2d6a4f] bg-[#edf7f1] rounded-lg hover:bg-[#d8f3dc] transition-colors">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <div class="flex items-center gap-2">
                        <NuxtImg src="/citiFixLogo.svg" class="w-6 h-6" />
                        <span class="font-bold text-[#1b4332] text-sm">{{ $t('brand.title') }}</span>
                    </div>
                </div>
            </header>

            <div class="flex-1 overflow-y-auto p-4 lg:p-8">
                <slot />
            </div>

        </main>
    </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { logout, user, getProfile } = useAuth()
const { getUnreadCount, unreadCount } = useNotifications()

const isSidebarOpen = ref(false)

watch(() => route.path, () => {
    isSidebarOpen.value = false
})

const navItems = [
    { icon: 'mdi-home', labelKey: 'nav.home', link: '/' },
    { icon: 'mdi-view-dashboard', labelKey: 'nav.dashboard', link: '/dashboard' },
    { icon: 'mdi-map', labelKey: 'nav.areas', link: '/areas' },
    { icon: 'mdi-domain', labelKey: 'nav.departments', link: '/departments' },
    { icon: 'mdi-shape', labelKey: 'nav.categories', link: '/categories' },
    { icon: 'mdi-file-document-outline', labelKey: 'nav.reports', link: '/reports' },
    { icon: 'mdi-account-group-outline', labelKey: 'nav.users', link: '/user_management' },
    { icon: 'mdi-bell-outline', labelKey: 'nav.notifications', link: '/notifications' },
    { icon: 'mdi-cog-outline', labelKey: 'nav.settings', link: '/settings' },
]

onMounted(async () => {
    await getProfile(),
    await Promise.all([
        getUnreadCount().then(({ success, data }) => {
            if (success && data !== undefined) {
                unreadCount.value = data
            }
        })
    ])
})

const handleSignOut = async () => {
    await logout()
    navigateTo('/login', { external: true })
}
</script>