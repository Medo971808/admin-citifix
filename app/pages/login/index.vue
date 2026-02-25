<template>
    <form @submit.prevent="onSubmit" class="w-full max-w-md md:px-10">

        <div class="flex justify-center mb-8">
            <h1 class="text-4xl font-bold text-[#FF7A00]">Login</h1>
        </div>

        <!-- Email Field -->
        <v-text-field v-model="email" :error-messages="emailError" hide-details="auto"
            label="Email" type="email" prepend-inner-icon="mdi-email" variant="outlined" density="comfortable"
            color="#FF7A00" class="mb-5" />

        <!-- Password Field -->
        <v-text-field v-model="password" :type="showPassword ? 'text' : 'password'" hide-details="auto"
            :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showPassword = !showPassword" :error="passwordError ? true : false"
            :error-messages="passwordError" label="Password" prepend-inner-icon="mdi-lock-reset" variant="outlined"
            density="comfortable" color="#FF7A00" class="mb-5" />

        <div class="flex justify-between items-center mb-6 text-sm">
            <v-checkbox v-model="remember" label="Remember me" color="#FF7A00" hide-details />
            <NuxtLink to="/forgot-password" class="text-[#FF7A00] font-medium transition duration-300 hover:bg-orange-500 hover:text-white hover:scale-105 px-2 py-2 rounded-full">
                Forgot password?
            </NuxtLink>
        </div>

        <v-btn block size="large" color="#FF7A00" height="50" :loading="loading"
            type="submit">
            Login
        </v-btn>

        <p class="text-center mt-6 text-sm">
            Don't have an account?
            <NuxtLink to="/signup" class="text-[#FF7A00] font-semibold duration-300 hover:bg-orange-500 hover:text-white hover:scale-105 px-2 py-2 rounded-full">Sign up</NuxtLink>
        </p>

        <v-snackbar v-model="snackbar" :color="snackbarColor" location="top" timeout="3000">
            {{ snackbarText }}
            <template #actions>
                <v-btn variant="text" icon="mdi-close" @click="snackbar = false" />
            </template>
        </v-snackbar>

    </form>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Login' })

const showPassword = ref(false)
const remember = ref(false)
const loading = ref(false)

const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const { loginSchema } = useValidation()

const { handleSubmit } = useForm({
    validationSchema: loginSchema
})
const { value: email, errorMessage: emailError } = useField<string>('email')
const { value: password, errorMessage: passwordError } = useField<string>('password')

const { login } = useAuth()

const onSubmit = handleSubmit(async () => {
    loading.value = true

    const response = await login({
        email: email.value,
        password: password.value
    })

    if (!response?.success) {
        snackbarText.value = response.message
        snackbarColor.value = 'error'
        snackbar.value = true
        loading.value = false

        if (
            response.message ===
            'Email not confirmed. Please check your email to confirm your account.'
        ) {
            setTimeout(() => {
                navigateTo('/confirm-email')
            }, 1500)
        }

        return
    }

    snackbarText.value = 'Logged In Successfully!'
    snackbarColor.value = 'success'
    snackbar.value = true

    setTimeout(() => {
        navigateTo('/')
    }, 1500)
})
</script>
