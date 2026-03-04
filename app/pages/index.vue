<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 p-8">

        <!-- Welcome Section -->
        <section class="mb-10">
            <div class="bg-gradient-to-r from-primary-600 to-primary-700 
                  text-white rounded-2xl p-8 shadow-lg">

                <h1 class="text-3xl font-bold mb-2">
                    Welcome back, Admin 👋
                </h1>

                <p class="text-primary-100">
                    Here’s what’s happening today in CitiFix platform.
                </p>

                <div class="mt-6 flex gap-4">
                    <button
                        class="bg-white text-primary-700 px-6 py-2 rounded-lg font-semibold hover:scale-105 transition">
                        View Reports
                    </button>
                    <button
                        class="border border-white px-6 py-2 rounded-lg hover:bg-white hover:text-primary-700 transition">
                        Manage Users
                    </button>
                </div>

            </div>
        </section>

        <!-- Stats Cards -->
        <section class="grid grid-cols-3 gap-6 mb-10">

            <div
                class="bg-white rounded-2xl p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <p class="text-gray-500 text-sm">Total Users</p>
                <h2 class="text-3xl font-bold text-primary-600 mt-2">1,245</h2>
                <p class="text-green-500 text-sm mt-1">+12% this month</p>
            </div>

            <div
                class="bg-white rounded-2xl p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <p class="text-gray-500 text-sm">Active Services</p>
                <h2 class="text-3xl font-bold text-primary-600 mt-2">87</h2>
                <p class="text-green-500 text-sm mt-1">+5 new today</p>
            </div>

            <div
                class="bg-white rounded-2xl p-6 shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <p class="text-gray-500 text-sm">Pending Requests</p>
                <h2 class="text-3xl font-bold text-yellow-500 mt-2">34</h2>
                <p class="text-gray-400 text-sm mt-1">Needs attention</p>
            </div>

        </section>

        <!-- Activity + Quick Actions -->
        <section class="grid grid-cols-2 gap-6">

            <!-- Recent Activity -->
            <div class="lg:col-span-2 bg-white rounded-2xl p-6 shadow">
                <h3 class="text-lg font-semibold text-gray-700 mb-4">
                    Recent Activity
                </h3>

                <div class="space-y-4">

                    <div class="flex justify-between items-center p-4 rounded-lg hover:bg-primary-50 transition">
                        <div>
                            <p class="font-medium">Ahmed requested plumbing service</p>
                            <p class="text-sm text-gray-400">2 hours ago</p>
                        </div>
                        <span class="bg-primary-100 text-primary-700 px-3 py-1 text-sm rounded-full">
                            Approved
                        </span>
                    </div>

                    <div class="flex justify-between items-center p-4 rounded-lg hover:bg-primary-50 transition">
                        <div>
                            <p class="font-medium">New user registered</p>
                            <p class="text-sm text-gray-400">5 hours ago</p>
                        </div>
                        <span class="bg-yellow-100 text-yellow-700 px-3 py-1 text-sm rounded-full">
                            Pending
                        </span>
                    </div>

                </div>
            </div>

        </section>

    </div>
</template>

<script setup lang="ts">
const { user } = useAuth()

console.log(user.value.role)
</script>