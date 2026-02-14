<template>
    <form @submit.prevent="handleSubmit" class="w-full max-w-md mx-auto md:px-8">

        <div class="flex justify-center mb-5">
            <h1 class="text-4xl font-bold text-[#FF7A00]">
                Sign up
            </h1>
        </div>

        <v-text-field v-model="fullName" hide-details="auto" label="Full Name" prepend-inner-icon="mdi-account"
            variant="outlined" rounded="xl" density="comfortable" color="#FF7A00" class="mb-4" />

        <v-text-field v-model="email" hide-details="auto" label="Email" type="email" prepend-inner-icon="mdi-email"
            variant="outlined" rounded="xl" density="comfortable" color="#FF7A00" class="mb-4" />

        <v-text-field v-model="password" hide-details="auto" label="Password" :type="showPassword ? 'text' : 'password'"
            prepend-inner-icon="mdi-lock" :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="showPassword = !showPassword" variant="outlined" rounded="xl" density="comfortable"
            color="#FF7A00" class="mb-4" required />

        <v-text-field v-model="nationalId" hide-details="auto" label="National Number"
            prepend-inner-icon="mdi-card-account-details" variant="outlined" rounded="xl" density="comfortable"
            color="#FF7A00" class="mb-4" />

        <v-text-field v-model="phoneNumber" hide-details="auto" label="Phone Number" prepend-inner-icon="mdi-phone"
            variant="outlined" rounded="xl" density="comfortable" color="#FF7A00" class="mb-4" />

        <!-- <v-select hide-details="auto" label="Select Category" :items="['Plumber', 'Electrician', 'Technician']"
            prepend-inner-icon="mdi-format-list-bulleted" variant="outlined" rounded="xl" density="comfortable"
            color="#FF7A00" class="mb-6" /> -->

        <v-btn block size="large" color="#FF7A00" rounded="xl" class="text-wite font-semibold" height="50"
            type="submit">
            Sign Up
        </v-btn>

        <p class="text-center mt-6 text-sm">Already have account?
            <NuxtLink to="/login" class="text-[#FF7A00] font-semibold">Log in</NuxtLink>
        </p>
    </form>
</template>

<script setup lang="ts">
definePageMeta({
    layout: 'auth',
})

useSeoMeta({
    title: 'Sign up'
})

const fullName = ref('adham')
const email = ref('m@a.com')
const password = ref('Medoadpodw@11')
const nationalId = ref('30403291100173')
const phoneNumber = ref('010694199647')
const showPassword = ref(false)

const { signup } = useAuth()

const handleSubmit = async () => {
    await signup({
        fullName: fullName.value,
        email: email.value,
        password: password.value,
        nationalId: nationalId.value,
        phoneNumber: phoneNumber.value
    })
    navigateTo('/confirm-email')
}
</script>
