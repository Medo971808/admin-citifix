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
            :error="emailError ? true : false" :error-messages="emailError" variant="outlined"
            density="comfortable" color="#FF7A00" class="mb-8" />

        <v-btn block size="large" color="#FF7A00" height="50" class="text-white font-semibold" type="submit">
            Send Reset Link
        </v-btn>

        <p class="text-center mt-6 text-sm">
            Remember your password?
            <NuxtLink to="/login" class="text-[#FF7A00] font-semibold">
                Back to Login
            </NuxtLink>
        </p>

    </form>
</template>

<script setup lang="ts">
definePageMeta({
    layout: 'auth'
})

useSeoMeta({
    title: 'Forgotten Password'
})



const { forgotPassword } = useAuth()
const { forgetPasswordSchema } = useValidation()

const { handleSubmit } = useForm({
    validationSchema: forgetPasswordSchema
})

const { value: email, errorMessage: emailError } = useField<string>('email')

const handleReset = handleSubmit(async () => {
    await forgotPassword({ email: email.value })
})
</script>