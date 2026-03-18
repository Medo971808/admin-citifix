<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 p-8">

        <section class="mb-10">
            <div class="bg-gradient-to-r from-primary-600 to-primary-700 
                  text-white rounded-2xl p-8 shadow-lg">

                <h1 class="text-3xl font-bold mb-2">
                    {{ $t('home.welcome.title') }}
                </h1>

                <p class="text-primary-100">
                    {{ $t('home.welcome.subtitle') }}
                </p>

                <div class="mt-6 flex gap-4">
                    <button @click="navigateTo('/reports')"
                        class="bg-white text-primary-700 px-6 py-2 rounded-lg font-semibold hover:scale-105 transition">
                        {{ $t('home.welcome.viewReports') }}
                    </button>
                    <button @click="navigateTo('/user_management')"
                        class="border border-white px-6 py-2 rounded-lg hover:bg-white hover:text-primary-700 transition">
                        {{ $t('home.welcome.manageUsers') }}
                    </button>
                </div>

            </div>
        </section>

        <section class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

            <div
                class="bg-white rounded-2xl p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <p class="text-gray-500 text-sm">{{ $t('home.stats.totalUsers') }}</p>
                <h2 class="text-3xl font-bold text-primary-600 mt-2">1,245</h2>
                <p class="text-green-500 text-sm mt-1">{{ $t('home.stats.userGrowth') }}</p>
            </div>

            <div
                class="bg-white rounded-2xl p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <p class="text-gray-500 text-sm">{{ $t('home.stats.activeServices') }}</p>
                <h2 class="text-3xl font-bold text-primary-600 mt-2">87</h2>
                <p class="text-green-500 text-sm mt-1">{{ $t('home.stats.serviceGrowth') }}</p>
            </div>

            <div
                class="bg-white rounded-2xl p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <p class="text-gray-500 text-sm">{{ $t('home.stats.pendingRequests') }}</p>
                <h2 class="text-3xl font-bold text-yellow-500 mt-2">34</h2>
                <p class="text-gray-400 text-sm mt-1">{{ $t('home.stats.needsAttention') }}</p>
            </div>

        </section>

        <section class="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <div class="lg:col-span-2 bg-white rounded-2xl p-6 shadow">
                <h3 class="text-lg font-semibold text-gray-700 mb-4">
                    {{ $t('home.activity.title') }}
                </h3>

                <div class="space-y-4">

                    <div
                        class="flex justify-between items-center p-4 rounded-lg hover:bg-primary-50 transition cursor-pointer">
                        <div>
                            <p class="font-medium">{{ $t('home.activity.demoService') }}</p>
                            <p class="text-sm text-gray-400">{{ $t('home.activity.hoursAgo', [2]) }}</p>
                        </div>
                        <span class="bg-primary-100 text-primary-700 px-3 py-1 text-sm rounded-full font-bold">
                            {{ $t('home.activity.approved') }}
                        </span>
                    </div>

                    <div
                        class="flex justify-between items-center p-4 rounded-lg hover:bg-primary-50 transition cursor-pointer">
                        <div>
                            <p class="font-medium">{{ $t('home.activity.demoUser') }}</p>
                            <p class="text-sm text-gray-400">{{ $t('home.activity.hoursAgo', [5]) }}</p>
                        </div>
                        <span class="bg-yellow-100 text-yellow-700 px-3 py-1 text-sm rounded-full font-bold">
                            {{ $t('home.activity.pending') }}
                        </span>
                    </div>

                </div>
            </div>

        </section>

    </div>
</template>