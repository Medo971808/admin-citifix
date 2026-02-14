<template>
    <form @submit.prevent="handleLogin" class="w-full max-w-md md:px-10">

        <div class="flex justify-center mb-8">
            <h1 class="text-4xl font-bold text-[#FF7A00]">
                Login
            </h1>
        </div>

        <v-text-field v-model="email" hide-details="auto" label="Email" type="email" prepend-inner-icon="mdi-email"
            variant="outlined" rounded="xl" density="comfortable" color="#FF7A00" class="mb-5" required />

        <v-text-field v-model="password" label="New Password" :type="showPassword ? 'text' : 'password'"
            prepend-inner-icon="mdi-lock-reset" :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showPassword = !showPassword" hide-details="auto" variant="outlined" rounded="xl"
            density="comfortable" color="#FF7A00" class="mb-5" required />

        <div class="flex justify-end items-center mb-6 text-sm">
            <!-- <v-checkbox v-model="remember" label="Remember me" color="#FF7A00" hide-details /> -->
            <NuxtLink to="/forgot-password" class="text-[#FF7A00] font-medium">
                Forgot password?
            </NuxtLink>
        </div>

        <v-btn block size="large" rounded="xl" color="#FF7A00" height="50" class="text-white font-semibold"
            type="submit">
            Login
        </v-btn>

        <p class="text-center mt-6 text-sm">
            Don't have an account?
            <NuxtLink to="/signup" class="text-[#FF7A00] font-semibold">
                Sign up
            </NuxtLink>
        </p>

    </form>
</template>

<script setup lang="ts">
definePageMeta({
    layout: 'auth',
})

useSeoMeta({
    title: 'Login'
})

const email = ref('hdjdrtrrf@gmail.com')
const password = ref('Medoadpodw@11')
const showPassword = ref(false)
// const remember = ref(false)

const { login } = useAuth()

const handleLogin = async () => {
    await login({ email: email.value, password: password.value })
    navigateTo('/')
}
</script>
