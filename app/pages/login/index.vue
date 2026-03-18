<template>
    <form @submit.prevent="onSubmit" class="w-full max-w-md md:px-10">

        <div class="flex justify-center mb-8">
            <h1 class="text-4xl font-bold text-[#16A34A]">
                {{ $t('auth.login.title') }}
            </h1>
        </div>

        <v-text-field v-model="email" :error-messages="emailError" hide-details="auto"
            :label="$t('auth.login.emailLabel')" type="email" prepend-inner-icon="mdi-email" variant="outlined"
            density="comfortable" color="#16A34A" class="mb-5" />

        <v-text-field v-model="password" :type="showPassword ? 'text' : 'password'" hide-details="auto"
            :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showPassword = !showPassword" :error="!!passwordError" :error-messages="passwordError"
            :label="$t('auth.login.passwordLabel')" prepend-inner-icon="mdi-lock-reset" variant="outlined"
            density="comfortable" color="#16A34A" class="mb-5" />

        <v-btn block size="large" color="#16A34A" height="50" :loading="loading" type="submit"
            class="text-white font-bold">
            {{ $t('auth.login.loginBtn') }}
        </v-btn>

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

const { t } = useI18n()
const { login } = useAuth()
const { getLoginSchema } = useValidation()

const showPassword = ref(false)
const loading = ref(false)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

// FIX: Wrap the schema in a computed property so it reacts to language toggles
const loginSchema = computed(() => getLoginSchema())

const { handleSubmit } = useForm({
    validationSchema: loginSchema
})

const { value: email, errorMessage: emailError } = useField<string>('email')
const { value: password, errorMessage: passwordError } = useField<string>('password')

const onSubmit = handleSubmit(async () => {
    loading.value = true

    const response = await login({
        email: email.value,
        password: password.value
    })

    if (!response?.success) {
        // Dynamic error message handling
        const unconfirmedMsg = 'Email not confirmed. Please check your email to confirm your account.'

        snackbarText.value = response.message === unconfirmedMsg
            ? t('auth.login.errors.unconfirmed')
            : response.message

        snackbarColor.value = 'error'
        snackbar.value = true
        loading.value = false

        if (response.message.includes('Email not confirmed')) {
            setTimeout(() => navigateTo('/confirm-email'), 1500)
        }
        return
    }

    snackbarText.value = t('auth.login.success')
    snackbarColor.value = 'success'
    snackbar.value = true

    setTimeout(() => navigateTo('/'), 1500)
})
</script>