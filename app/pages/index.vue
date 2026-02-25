<template>
    <main
        class="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 via-white to-blue-50 px-6">

        <div class="absolute top-10 left-10 w-72 h-72 bg-orange-200 rounded-full blur-3xl opacity-30 animate-pulse">
        </div>
        <div class="absolute bottom-10 right-10 w-72 h-72 bg-blue-200 rounded-full blur-3xl opacity-30 animate-pulse">
        </div>

        <div class="relative z-10 text-center max-w-2xl">

            <div class="flex justify-center mb-6 animate-fadeIn">
                <NuxtImg src="/citiFix.svg" alt="CitiFix Logo" class="w-32 h-32 object-contain drop-shadow-xl" />
            </div>

            <h1 class="text-5xl md:text-6xl font-extrabold tracking-tight mb-4">
                <span class="text-gray-800">Citi</span>
                <span class="text-orange-500 drop-shadow-sm">Fix</span>
            </h1>

            <p class="text-gray-600 text-lg md:text-xl mb-10 leading-relaxed">
                Smart city service management platform that connects citizens
                with reliable solutions — fast, secure, and efficient.
            </p>

            <div class="flex justify-center gap-6 mb-12" v-if="!user">

                <NuxtLink to="/login"
                    class="px-8 py-3 rounded-[10px] border-2 border-orange-500 text-orange-500 font-semibold transition duration-300 hover:bg-orange-500 hover:text-white hover:scale-105">
                    Login
                </NuxtLink>

                <NuxtLink to="/signup"
                    class="px-8 py-3 rounded-[10px] bg-orange-500 text-white font-semibold shadow-lg transition duration-300 hover:bg-orange-600 hover:scale-105">
                    Sign Up
                </NuxtLink>

            </div>

            <div class="flex justify-center gap-6 my-12" v-else>

                <NuxtLink to="/profile"
                    class="inline-flex items-center justify-center px-8 py-3 rounded-md border-2 border-[#FF7A00] text-[#FF7A00] font-semibold shadow-md transition-all duration-300 transform hover:bg-gradient-to-r hover:from-[#FF7A00] hover:to-orange-400 hover:text-white hover:scale-105 hover:shadow-xl">
                    <v-icon size="20" class="mr-2">mdi-account-circle</v-icon>
                    Profile
                </NuxtLink>

            </div>


            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600">

                <div class="p-5 bg-white rounded-2xl shadow-md hover:shadow-lg transition">
                    🚀 Fast Response
                    <p class="mt-2 text-gray-500">
                        Quick handling of service requests.
                    </p>
                </div>

                <div class="p-5 bg-white rounded-2xl shadow-md hover:shadow-lg transition">
                    🔒 Secure System
                    <p class="mt-2 text-gray-500">
                        Your data is fully protected.
                    </p>
                </div>

                <div class="p-5 bg-white rounded-2xl shadow-md hover:shadow-lg transition">
                    📍 Smart Tracking
                    <p class="mt-2 text-gray-500">
                        Track services in real time.
                    </p>
                </div>

            </div>
            
        </div>

    </main>
</template>

<script setup lang="ts">
const { getProfile } = useAuth()

useSeoMeta({
    title: 'Home'
})

onMounted( async () => {
    await getProfile()
})

const user = useAuth()
</script>

<style>
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.animate-fadeIn {
    animation: fadeIn 0.8s ease forwards;
}
</style>
