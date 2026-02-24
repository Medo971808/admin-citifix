<template>
    <div class="min-h-screen bg-gray-100 py-12 px-4">

        <div class="max-w-4xl mx-auto">

            <!-- Back To Home -->
            <div class="mb-6">
                <NuxtLink to="/"
                    class="inline-flex items-center gap-2 text-[#FF7A00] font-semibold transition duration-300 hover:underline hover:underline-offset-8 hover:scale-105">
                    <v-icon size="18">mdi-arrow-left</v-icon>
                    Back to Home
                </NuxtLink>
            </div>

            <div class="bg-white shadow-2xl rounded-3xl overflow-hidden">

                <div class="bg-gradient-to-r from-[#FF7A00] to-orange-400 h-40 relative">

                    <div class="absolute -bottom-16 left-8">
                        <div class="relative">
                            <v-avatar size="130" class="border-4 border-white shadow-xl">

                                <!-- صورة المستخدم -->
                                <v-img v-if="user?.profileImage" :src="user.profileImage" cover />

                                <!-- أول حرف من الاسم لو مفيش صورة -->
                                <div v-else
                                    class="w-full h-full flex items-center justify-center text-5xl font-bold text-white bg-gray-400">
                                    {{ user?.fullName?.charAt(0).toUpperCase() }}
                                </div>

                                <!-- زر التعديل -->
                            </v-avatar>
                            <button
                                class="absolute bottom-0 right-2 w-8 h-8 rounded-full bg-black flex items-center justify-center shadow-lg">
                                <v-icon color="#FF7A00">mdi-pencil</v-icon>
                            </button>
                        </div>
                    </div>

                </div>

                <div class="pt-20 pb-10 px-8">

                    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-8">

                        <div>
                            <h2 class="text-3xl font-bold text-gray-800">
                                {{ user?.fullName }}
                            </h2>
                            <p class="text-gray-500 mt-1">
                                {{ user?.email }}
                            </p>
                        </div>

                        <div class="flex gap-3 mt-4 md:mt-0">

                            <v-chip color="#FF7A00" variant="flat" class="text-white font-medium">
                                {{ user?.role }}
                            </v-chip>

                            <v-chip :color="user?.verified ? 'success' : 'error'" variant="flat" class="font-medium">
                                <v-icon start size="16">
                                    {{ user?.verified ? 'mdi-check-circle' : 'mdi-close-circle' }}
                                </v-icon>
                                {{ user?.verified ? 'Verified' : 'Not Verified' }}
                            </v-chip>

                        </div>

                    </div>

                    <v-divider class="mb-8" />

                    <div class="grid md:grid-cols-2 gap-8">

                        <div class="space-y-6">

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-card-account-details</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">National ID</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.nationalId }}
                                    </p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-phone</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">Phone Number</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.phoneNumber }}
                                    </p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-map-marker</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">Address</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.address }}
                                    </p>
                                </div>
                            </div>

                        </div>

                        <div class="space-y-6">

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-cake-variant</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">Age</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.age || 'Not Provided' }}
                                    </p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-calendar</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">Date of Birth</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.dateOfBirth || 'Not Provided' }}
                                    </p>
                                </div>
                            </div>

                        </div>

                    </div>

                    <div class="mt-12">
                        <v-divider class="mb-6" />

                        <h3 class="text-lg font-semibold text-gray-700 mb-6">
                            Account Security
                        </h3>

                        <div class="md:flex justify-end w-full">

                            <div class="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                                <v-btn @click="handleLogout" color="error" variant="flat" size="large"
                                    prepend-icon="mdi-logout" class="w-full md:w-auto">
                                    Logout
                                </v-btn>

                                <v-btn @click="handleLogoutAll" color="error" variant="outlined" size="large"
                                    prepend-icon="mdi-logout-variant" class="w-full md:w-auto">
                                    Logout All Devices
                                </v-btn>

                            </div>

                        </div>

                    </div>

                </div>
            </div>

        </div>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
    layout: 'default',
    middleware: 'auth'
})

useSeoMeta({
    title: 'Profile'
})

const { logout, logoutAll } = useAuth()

const user = useState<any>("user", () => null)

const handleLogout = async () => {
    await logout()
    user.value = null
    navigateTo('/login')
}

const handleLogoutAll = async () => {
    await logoutAll()
    user.value = null
    navigateTo('/login')
}
</script>
