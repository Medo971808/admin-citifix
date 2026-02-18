<template>
    <form @submit.prevent="handleReset" class="w-full max-w-md md:px-10">

        <div class="flex justify-center mb-8">
            <h1 class="text-4xl font-bold text-[#FF7A00]">
                Reset Password
            </h1>
        </div>

        <v-text-field hide-details="auto" v-model="password" label="New Password"
            :type="showPassword ? 'text' : 'password'" :error="passwordError ? true : false"
            :error-messages="passwordError" prepend-inner-icon="mdi-lock-reset"
            :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showPassword = !showPassword" variant="outlined" density="comfortable" color="#FF7A00"
            class="mb-5" />

        <v-text-field hide-details="auto" v-model="confirmPassword" label="Confirm New Password"
            :type="showConfirmPassword ? 'text' : 'password'" prepend-inner-icon="mdi-lock-check"
            :append-inner-icon="showConfirmPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showConfirmPassword = !showConfirmPassword" variant="outlined" density="comfortable"
            color="#FF7A00" class="mb-10" :rules="[passwordMatchRule]" />

        <v-btn block size="large" color="#FF7A00" height="50" type="submit"
            :loading="loading">
            Set New Password
        </v-btn>

        <p class="text-center mt-6 text-sm">
            Remember your password?
            <NuxtLink to="/login" class="text-[#FF7A00] font-semibold">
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
    title: 'Reset Password'
})

const loading = ref(false)

const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const route = useRoute()

const email = route.query.email as string
const tokenFromUrl = route.query.token as string
const fixedToken = tokenFromUrl.replace(/ /g, '+')
const encodedToken = encodeURIComponent(fixedToken)

const { resetPassword } = useAuth()
const { resetPasswordSchema } = useValidation()

const { handleSubmit } = useForm({
    validationSchema: resetPasswordSchema
})
const { value: password, errorMessage: passwordError } = useField<string>('password')

const passwordMatchRule = computed(() => {
    return () => (password.value === confirmPassword.value) || 'Passwords do not match'
})

const handleReset = handleSubmit(async () => {
    if (password.value !== confirmPassword.value) return

    loading.value = true

    const response = await resetPassword({ email: email, token: encodedToken, newPassword: password.value })

    snackbarText.value = response?.message

    if (!response.success) snackbarColor.value = 'error'
    else {
        snackbarColor.value = 'success'
        setTimeout(() => {
            navigateTo('/login')
        }, 1500)
    }

    snackbar.value = true

    loading.value = false
})
</script>