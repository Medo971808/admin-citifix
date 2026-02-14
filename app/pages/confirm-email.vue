<template>
    <div class="w-full max-w-md md:px-10">

        <div class="text-center mb-8">
            <h1 class="text-3xl font-bold text-[#FF7A00] mb-3">
                Verification Code
            </h1>
            <p class="text-slate-600 text-sm">
                we have sent a 6-digit code to your registered
             email address/phone number.
            </p>
        </div>

        <form @submit.prevent="handleVerify">
            <div class="mb-8 flex justify-center">
                <v-otp-input v-model="otp" length="6" variant="outlined" rounded="xl" height="60" max-width="400"
                    class="font-bold text-2xl" base-color="#FF7A00" color="#FF7A00"></v-otp-input>
            </div>

            <div class="text-center mb-8 text-sm">
                <template v-if="timer > 0">
                    <p class="text-slate-500">
                        Resend code in
                        <span class="font-bold text-[#FF7A00]">
                            {{ formattedTime }}
                        </span>
                    </p>
                </template>
                <template v-else>
                    <p class="text-slate-500">
                        Didn't receive the code?
                        <button type="button" @click="resendCode" class="text-[#FF7A00] font-bold hover:underline">
                            Resend Now
                        </button>
                    </p>
                </template>
            </div>

            <v-btn block size="large" rounded="xl" color="#FF7A00" height="50"
                class="text-white font-bold tracking-wide shadow-lg shadow-orange-500/20" type="submit"
                :loading="loading" :disabled="otp.length < 6">
                Verify
            </v-btn>
        </form>

        <p class="text-center mt-8 text-sm text-[#FF7A00]">
            <NuxtLink to="/login" class="hover:text-[#a75304] transition-colors">
                &larr; Back to Login
            </NuxtLink>
        </p>

    </div>
</template>

<script setup lang="ts">
definePageMeta({
    layout: 'auth'
})

const otp = ref('')
const loading = ref(false)
const timer = ref(120) // 2 minutes in seconds
let intervalId: any = null

// Format seconds into MM:SS
const formattedTime = computed(() => {
    const minutes = Math.floor(timer.value / 60)
    const seconds = timer.value % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

// Start the countdown
const startTimer = () => {
    // Clear existing timer if any
    if (intervalId) clearInterval(intervalId)

    timer.value = 120
    intervalId = setInterval(() => {
        if (timer.value > 0) {
            timer.value--
        } else {
            clearInterval(intervalId)
        }
    }, 1000)
}

const resendCode = () => {
    // Mock API call for resend
    console.log("Resending OTP...")
    startTimer()
}

const handleVerify = async () => {
    if (otp.value.length < 6) return

    loading.value = true

    // Simulate API verification
    setTimeout(() => {
        console.log("Verified OTP:", otp.value)
        loading.value = false
        // Navigate to dashboard or next step
        // navigateTo('/dashboard') 
    }, 1500)
}

// Lifecycle hooks
onMounted(() => {
    startTimer()
})

onUnmounted(() => {
    if (intervalId) clearInterval(intervalId)
})
</script>