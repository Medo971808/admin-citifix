<template>
    <div class="flex h-screen w-full bg-[#f6faf7]">

        <!-- Sidebar -->
        <aside class="w-72 flex-shrink-0 bg-white border-r border-[#e6f0ea] flex flex-col shadow-sm overflow-hidden">

            <!-- Top Section -->
            <div class="p-6">

                <!-- Brand -->
                <div class="flex items-center gap-3 mb-5">
                    <NuxtImg src="/citiFixLogo.svg" class="w-11 h-11" />
                    <div>
                        <h1 class="font-extrabold text-xl text-[#1b4332] tracking-wide">
                            CitiFix
                        </h1>
                        <p class="text-xs text-[#74c69d] font-medium tracking-wider">
                            ADMIN DASHBOARD
                        </p>
                    </div>
                </div>

                <!-- Navigation -->
                <div class="flex flex-col gap-2">

                    <NuxtLink v-for="item in navItems" :key="item.label" :to="item.link"
                        class="group relative flex items-center gap-3 px-4 py-2 rounded-md transition-all duration-200"
                        :class="route.path === item.link
                            ? 'bg-[#d8f3dc] text-[#1b4332] font-semibold shadow-sm'
                            : 'text-[#344e41] hover:bg-[#edf7f1]'">

                        <!-- Active Indicator -->
                        <span v-if="route.path === item.link"
                            class="absolute left-0 top-0 bottom-0 w-1 bg-[#2d6a4f] rounded-r-lg">
                        </span>

                        <v-icon :class="route.path === item.link
                            ? 'text-[#2d6a4f]'
                            : 'text-[#52796f] group-hover:text-[#2d6a4f]'">
                            {{ item.icon }}
                        </v-icon>

                        <span>
                            {{ item.label }}
                        </span>

                    </NuxtLink>

                </div>
            </div>

            <!-- Profile Section -->
            <div class="mt-auto p-3 border-t border-[#e6f0ea] bg-[#f8fdf9]">

                <div class="flex items-center gap-3 mb-5">
                    <div
                        class="h-12 w-12 rounded-full bg-[#d8f3dc] flex items-center justify-center text-[#2d6a4f] font-bold shadow-sm overflow-hidden">
                        <img :src="user.profileImage" alt="Admin Photo" class="w-full h-full object-cover">
                    </div>

                    <div>
                        <p class="text-sm font-semibold text-[#1b4332]">
                            {{ user.fullName }}
                        </p>
                        <p class="text-xs text-[#74c69d]">
                            {{ user.email }}
                        </p>
                    </div>
                </div>

                <button @click="handleSignOut"
                    class="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-[#2d6a4f] text-white text-sm font-medium hover:bg-[#1b4332] transition">
                    <v-icon small>mdi-logout</v-icon>
                    Sign Out
                </button>

            </div>

        </aside>

        <!-- Main Content -->
        <main class="flex-1 h-screen overflow-y-auto p-8">
            <slot />
        </main>

    </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { logout, user, getProfile } = useAuth()

const navItems = [
    { icon: 'mdi-view-dashboard', label: 'Dashboard', link: '/dashboard' },
    { icon: 'mdi-map', label: 'Areas', link: '/areas' },
    { icon: 'mdi-domain', label: 'Departments', link: '/departments' },
    { icon: 'mdi-shape', label: 'Categories', link: '/categories' },
    { icon: 'mdi-file-document-outline', label: 'Reports', link: '/reports' },
    { icon: 'mdi-account-group-outline', label: 'Users', link: '/user_management' },
    { icon: 'mdi-cog-outline', label: 'Settings', link: '/settings' },
]

await getProfile()

const handleSignOut = async () => {
    await logout()
    navigateTo('/login')
}
</script>