<template>
    <div class="w-full max-w-md md:px-10">

        <div class="text-center mb-8">
            <h1 class="text-3xl font-bold text-[#FF7A00] mb-3">
                Verification Code
            </h1>
            <p class="text-slate-600 text-sm">
                we have sent a 6-digit code to {{ verificationEmail }}.
            </p>
        </div>

        <form @submit.prevent="handleVerify">
            <div class="mb-8 flex justify-center">
                <v-otp-input v-model="otp" length="6" class="font-bold text-2xl"></v-otp-input>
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
                        <button @click="resendCode" class="text-[#FF7A00] font-bold hover:underline">
                            Resend Now
                        </button>
                    </p>
                </template>
            </div>

            <v-btn block size="large" color="#FF7A00" height="50" type="submit" :loading="loading"
                :disabled="otp.length < 6">
                Verify
            </v-btn>
        </form>

        <p class="text-center mt-8 text-sm text-[#FF7A00]">
            <NuxtLink to="/login" class="hover:text-[#a75304] transition-colors">
                &larr; Back to Login
            </NuxtLink>
        </p>

        <v-snackbar v-model="snackbar" :color="snackbarColor" location="top" timeout="4000" rounded="lg" elevation="6">
            {{ snackbarText }}

            <template #actions>
                <v-btn icon="mdi-close" variant="text" @click="snackbar = false" />
            </template>
        </v-snackbar>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
    layout: 'auth',
    middleware: 'guest'
})

useSeoMeta({
    title: 'OTP'
})

const otp = ref('')
const loading = ref(false)
const timer = ref(120)
let intervalId: any = null

const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const { confirmOTP, resendOTP } = useAuth()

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

const resendCode = async () => {
  if (timer.value > 0) return

  const result = await resendOTP()

  if (!result?.success) {
    console.log("Resend failed")
    return
  }

  startTimer()
}

// Lifecycle hooks
onMounted(() => {
    startTimer()
})

onUnmounted(() => {
    if (intervalId) clearInterval(intervalId)
})

watch(otp, (newVal) => {
  if (newVal.length === 6) {
    handleVerify()
  }
})

const handleVerify = async () => {
    if (otp.value.length < 6) return

    loading.value = true

    const response = await confirmOTP(otp.value)

    loading.value = false

    if (!response?.success) {
        snackbarText.value = response?.message || 'Invalid verification code'
        snackbarColor.value = 'error'
        snackbar.value = true
        return
    }

    snackbarText.value = 'Account verified successfully!'
    snackbarColor.value = 'success'
    snackbar.value = true

    setTimeout(() => {
        navigateTo('/')
    }, 1500)
}

const user = useState<any>("user", () => null);
const verificationEmail = useCookie<string | null>("varifyEmail");
if (!verificationEmail.value && !user.value) navigateTo('/login')
</script>