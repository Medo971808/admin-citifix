<template>
    <form @submit.prevent="onSubmit" class="w-full max-w-md mx-auto md:px-8">

        <div class="flex justify-center mb-5">
            <h1 class="text-4xl font-bold text-[#FF7A00]">
                Sign up
            </h1>
        </div>

        <v-text-field v-model="fullName" hide-details="auto" label="Full Name" prepend-inner-icon="mdi-account"
            :error="fullNameError ? true : false" :error-messages="fullNameError" variant="outlined"
            density="comfortable" color="#FF7A00" class="mb-4" />

        <v-text-field v-model="email" hide-details="auto" label="Email" type="email" prepend-inner-icon="mdi-email"
            :error="emailError ? true : false" :error-messages="emailError" variant="outlined" density="comfortable"
            color="#FF7A00" class="mb-4" />

        <v-text-field v-model="password" hide-details="auto" label="Password" :type="showPassword ? 'text' : 'password'"
            :error="passwordError ? true : false" :error-messages="passwordError" prepend-inner-icon="mdi-lock"
            :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showPassword = !showPassword" variant="outlined" density="comfortable" color="#FF7A00"
            class="mb-4" />

        <v-text-field v-model="nationalNumber" hide-details="auto" label="National Number"
            :error="nationalNumberError ? true : false" :error-messages="nationalNumberError"
            prepend-inner-icon="mdi-card-account-details" variant="outlined" density="comfortable" color="#FF7A00"
            class="mb-4" />

        <v-text-field v-model="phoneNumber" hide-details="auto" label="Phone Number" prepend-inner-icon="mdi-phone"
            :error="phoneNumberError ? true : false" :error-messages="phoneNumberError" variant="outlined"
            density="comfortable" color="#FF7A00" class="mb-4" />

        <v-date-input v-model="dateOfBirth"  label="Date of Birth" prepend-icon="" prepend-inner-icon="mdi-calendar" variant="outlined"
            density="comfortable" color="#FF7A00" class="mb-4" :error="dateError ? true : false"
            :error-messages="dateError" :max="new Date('2018-12-31').toISOString().split('T')[0]" />

        <!-- <v-select hide-details="auto" label="Select Category" :items="['Plumber', 'Electrician', 'Technician']"
            prepend-inner-icon="mdi-format-list-bulleted" variant="outlined" density="comfortable"
            color="#FF7A00" class="mb-6" /> -->

        <v-btn block size="large" color="#FF7A00" height="50" type="submit" :loading="loading">
            Sign Up
        </v-btn>

        <p class="text-center mt-6 text-sm">Already have account?
            <NuxtLink to="/login"
                class="text-[#FF7A00] font-semibold duration-300 hover:bg-orange-500 hover:text-white hover:scale-105 px-2 py-2 rounded-full">
                Log in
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
    middleware: 'guest',
})

useSeoMeta({
    title: 'Sign up'
})

const showPassword = ref(false)
const loading = ref(false)
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const { signup } = useAuth()
const { signUpSchema } = useValidation()

const { handleSubmit } = useForm({
    validationSchema: signUpSchema
})

const { value: fullName, errorMessage: fullNameError } = useField<string>('fullName')
const { value: email, errorMessage: emailError } = useField<string>('email')
const { value: password, errorMessage: passwordError } = useField<string>('password')
const { value: nationalNumber, errorMessage: nationalNumberError } = useField<string>('nationalNumber')
const { value: phoneNumber, errorMessage: phoneNumberError } = useField<string>('phoneNumber')
const { value: dateOfBirth, errorMessage: dateError } = useField<string>('dateOfBirth')

const onSubmit = handleSubmit(async () => {
    loading.value = true
    const response = await signup({
        fullName: fullName.value,
        email: email.value,
        password: password.value,
        nationalId: nationalNumber.value,
        phoneNumber: phoneNumber.value,
        dateOfBirth: dateOfBirth.value
    })
    if (!response?.success) {

        snackbarText.value = response?.message
        snackbarColor.value = 'error'
        snackbar.value = true

        loading.value = false

        return
    }

    snackbarText.value = 'Signed Up successfully. Please check your email to confirm your account.'
    snackbarColor.value = 'success'
    snackbar.value = true

    setTimeout(() => {
        navigateTo('/confirm-email')
    }, 1500)
})
</script>
