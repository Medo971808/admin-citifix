<template>
    <form @submit.prevent="handleReset" class="w-full max-w-md md:px-10 mt-10">

        <div class="flex flex-col items-center justify-center mb-10 text-center">
            <h1 class="text-4xl font-bold text-[#FF7A00] mb-3">
                Forgot Password
            </h1>
            <p class="text-gray-600 text-sm px-2">
                We will send a reset code to your registered email to verify your identity and help you
                get back into your account
            </p>
        </div>

        <v-text-field v-model="email" hide-details="auto" label="Email" type="email" prepend-inner-icon="mdi-email"
            :error="emailError ? true : false" :error-messages="emailError" variant="outlined" density="comfortable"
            color="#FF7A00" class="mb-8" />

        <v-btn block size="large" color="#FF7A00" height="50" type="submit" :loading="loading">
            Send Reset Link
        </v-btn>

        <p class="text-center mt-6 text-sm">
            Remember your password?
            <NuxtLink to="/login"
                class="text-[#FF7A00] font-semibold transition duration-300 hover:bg-orange-500 hover:text-white hover:scale-105 px-2 py-2 rounded-full">
                Back to Login
            </NuxtLink>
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
definePageMeta({
    layout: 'auth',
    middleware: 'guest'
})

useSeoMeta({
    title: 'Forgotten Password'
})

const { forgotPassword } = useAuth()
const { forgetPasswordSchema } = useValidation()

const loading = ref(false)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const { handleSubmit } = useForm({
    validationSchema: forgetPasswordSchema
})

const { value: email, errorMessage: emailError } = useField<string>('email')

const handleReset = handleSubmit(async () => {
    loading.value = true

    const response = await forgotPassword({ email: email.value })

    snackbarText.value = response?.message
    if (!response.success) snackbarColor.value = 'error'
    else snackbarColor.value = 'success'
    snackbar.value = true

    loading.value = false
})
</script>