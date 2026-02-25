<template>
    <div class="min-h-screen bg-gray-100 py-12 px-4">

        <div class="max-w-4xl mx-auto">

            <div class="mb-6">
                <NuxtLink to="/"
                    class="inline-flex items-center gap-2 text-[#FF7A00] font-semibold transition duration-300 hover:underline hover:underline-offset-8 hover:scale-105">
                    <v-icon size="18">mdi-arrow-left</v-icon>
                    Back to Home
                </NuxtLink>
            </div>

            <div class="bg-white shadow-2xl rounded-3xl overflow-hidden">

                <div class="bg-gradient-to-r from-[#FF7A00] to-orange-400 h-40 relative">

                    <div class="absolute -bottom-16 left-8">
                        <v-hover>
                            <template v-slot:default="{ isHovering, props }">
                                <v-avatar size="128" class="cursor-pointer"
                                    :class="isHovering ? 'scale-105 transition duration-1000' : ''"
                                    @click="triggerFile">
                                    <v-img v-if="croppedImage || user?.profileImage"
                                        :src="croppedImage || user?.profileImage" cover />
                                    <div v-else
                                        class="w-full h-full flex items-center justify-center text-5xl font-bold text-white bg-teal-700">
                                        {{ user?.fullName?.charAt(0).toUpperCase() }}
                                    </div>

                                    <!-- Overlay -->
                                    <div class="absolute inset-0 bg-black rounded-full flex items-center justify-center transition-opacity"
                                        v-bind="props" :class="isHovering ? 'opacity-50' : 'opacity-0'">
                                        <v-icon size="28" color="white">mdi-camera</v-icon>
                                    </div>
                                </v-avatar>
                            </template>
                        </v-hover>

                        <!-- Hidden File Input -->
                        <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="handleFileChange" />

                        <!-- Cropper Dialog -->
                        <v-dialog v-model="cropDialog" width="500">
                            <v-card class="rounded-xl p-4">
                                <v-card-title class="text-lg font-bold text-[#FF7A00]">Crop Your Avatar</v-card-title>
                                <v-card-text>
                                    <Cropper v-if="image" ref="cropperRef" :src="image"
                                        :stencil-props="{ aspectRatio: 1 }" class="w-full h-80" />
                                </v-card-text>
                                <v-card-actions class="justify-end">
                                    <v-btn text color="#FF7A00" @click="cropDialog = false">Cancel</v-btn>
                                    <v-btn color="primary" @click="saveCroppedImage">Save</v-btn>
                                </v-card-actions>
                            </v-card>
                        </v-dialog>
                    </div>

                </div>

                <div class="pt-20 pb-10 px-8">

                    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-8">

                        <div>
                            <h2 class="text-3xl font-bold text-gray-800">
                                {{ user?.fullName }}
                            </h2>
                            <p class="text-gray-500 mt-1">
                                {{ user?.email }}
                            </p>
                        </div>

                        <div class="flex gap-3 mt-4 md:mt-0">

                            <v-chip color="#FF7A00" variant="flat" class="text-white font-medium">
                                {{ user?.role }}
                            </v-chip>

                            <v-chip :color="user?.verified ? 'success' : 'error'" variant="flat" class="font-medium">
                                <v-icon start size="16">
                                    {{ user?.verified ? 'mdi-check-circle' : 'mdi-close-circle' }}
                                </v-icon>
                                {{ user?.verified ? 'Verified' : 'Not Verified' }}
                            </v-chip>

                        </div>

                    </div>

                    <v-divider class="mb-8" />

                    <div class="grid md:grid-cols-2 gap-8">

                        <div class="space-y-6">

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-card-account-details</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">National ID</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.nationalId }}
                                    </p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-phone</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">Phone Number</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.phoneNumber }}
                                    </p>
                                </div>
                            </div>

                        </div>

                        <div class="space-y-6">

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-cake-variant</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">Age</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.age || 'Not Provided' }}
                                    </p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <v-icon color="#FF7A00">mdi-map-marker</v-icon>
                                <div>
                                    <p class="text-sm text-gray-500">Address</p>
                                    <p class="font-semibold text-gray-800">
                                        {{ user?.address }}
                                    </p>
                                </div>
                            </div>

                        </div>

                    </div>

                    <div class="mt-12">
                        <v-divider class="mb-6" />

                        <h3 class="text-lg font-semibold text-gray-700 mb-6">
                            Account Eddition
                        </h3>

                        <div class="md:flex justify-end w-full">

                            <div class="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                                <v-btn color="primary" @click="editDialog = true" variant="elevated" size="large"
                                    prepend-icon="mdi-account-edit"
                                    class="w-full md:w-auto px-6 font-semibold tracking-wide">
                                    Edit Profile
                                </v-btn>

                                <v-btn color="primary" variant="outlined" size="large" prepend-icon="mdi-lock-reset"
                                    class="w-full md:w-auto" @click="passwordDialog = true">
                                    Change Password
                                </v-btn>

                            </div>

                        </div>

                    </div>

                    <!-- Edit Profile -->
                    <v-dialog v-model="editDialog" width="600">
                        <v-card>

                            <v-card-title class="text-h5 font-bold text-[#FF7A00] ">
                                Edit Profile
                            </v-card-title>

                            <v-card-text class="space-y-4">

                                <v-text-field v-model="editProfileForm.fullName" hide-details="auto" label="Full Name"
                                    prepend-inner-icon="mdi-account" variant="outlined" density="comfortable"
                                    color="#FF7A00" class="mb-4" />

                                <v-text-field v-model="editProfileForm.nationalId" hide-details="auto"
                                    label="National Number" prepend-inner-icon="mdi-card-account-details"
                                    variant="outlined" density="comfortable" color="#FF7A00" class="mb-4" />

                                <v-text-field v-model="editProfileForm.phoneNumber" hide-details="auto"
                                    label="Phone Number" prepend-inner-icon="mdi-phone" variant="outlined"
                                    density="comfortable" color="#FF7A00" class="mb-4" />

                                <v-text-field v-model="editProfileForm.address" hide-details="auto" label="Address"
                                    prepend-inner-icon="mdi-map-marker" variant="outlined" density="comfortable"
                                    color="#FF7A00" class="mb-4" />

                                <v-date-input v-model="editProfileForm.dateOfBirth" label="Date of Birth"
                                    prepend-icon="" prepend-inner-icon="mdi-calendar" variant="outlined"
                                    density="comfortable" color="#FF7A00" class="mb-4"
                                    :max="new Date('2018-12-31').toISOString().split('T')[0]" />

                                <div v-if="fieldsRequired" class="mb-4">
                                    <v-alert type="error" variant="tonal" border="start" color="red lighten-3" prominent
                                        rounded>
                                        {{ fieldsRequired }}
                                    </v-alert>
                                </div>

                            </v-card-text>

                            <v-card-actions class="justify-end">
                                <v-btn variant="text" color="#FF7A00" @click="editDialog = false">Cancel</v-btn>
                                <v-btn color="primary" @click="handleEditSubmit()">Save</v-btn>
                            </v-card-actions>

                        </v-card>
                    </v-dialog>

                    <!-- Change Password -->
                    <v-dialog v-model="passwordDialog" width="600">
                        <form @submit.prevent="handleChangePassword">
                            <v-card>

                                <v-card-title class="text-h5 font-bold text-[#FF7A00]">
                                    Change Password
                                </v-card-title>

                                <v-card-text class="space-y-4">

                                    <v-text-field v-model="currentPassword" label="Current Password"
                                        :type="showCurrent ? 'text' : 'password'" variant="outlined" hide-details="auto"
                                        density="comfortable" color="#FF7A00"
                                        :append-inner-icon="showCurrent ? 'mdi-eye' : 'mdi-eye-off'"
                                        :error="currentPasswordError ? true : false"
                                        :error-messages="currentPasswordError"
                                        @click:append-inner="showCurrent = !showCurrent" />

                                    <v-text-field v-model="newPassword" label="New Password"
                                        :type="showNew ? 'text' : 'password'" variant="outlined" hide-details="auto"
                                        density="comfortable" color="#FF7A00"
                                        :append-inner-icon="showNew ? 'mdi-eye' : 'mdi-eye-off'"
                                        :error="newPasswordError ? true : false" :error-messages="newPasswordError"
                                        @click:append-inner="showNew = !showNew" />

                                    <v-text-field v-model="confirmPassword" label="Confirm New Password"
                                        :type="showConfirm ? 'text' : 'password'" variant="outlined" hide-details="auto"
                                        density="comfortable" color="#FF7A00"
                                        :append-inner-icon="showConfirm ? 'mdi-eye' : 'mdi-eye-off'"
                                        @click:append-inner="showConfirm = !showConfirm" class="mb-6 "
                                        :rules="[passwordMatchRule]" />

                                    <div v-if="changePasswordError" class="mb-4">
                                        <v-alert type="error" variant="tonal" border="start" color="red lighten-3"
                                            prominent rounded>
                                            {{ changePasswordError }}
                                        </v-alert>
                                    </div>

                                </v-card-text>

                                <v-card-actions class="justify-end">
                                    <v-btn variant="text" @click="passwordDialog = false">Cancel</v-btn>
                                    <v-btn color="primary" type="submit">Save</v-btn>
                                </v-card-actions>

                            </v-card>
                        </form>
                    </v-dialog>

                    <!-- Change Password Snackbar -->

                    <v-snackbar v-model="snackbar" color="success" location="top" timeout="3000">
                        {{ snackbarText }}
                        <template #actions>
                            <v-btn variant="text" icon="mdi-close" @click="snackbar = false" />
                        </template>
                    </v-snackbar>

                    <!-- Account Security -->
                    <div class="mt-12">
                        <v-divider class="mb-6" />

                        <h3 class="text-lg font-semibold text-gray-700 mb-6">
                            Account Security
                        </h3>

                        <div class="md:flex justify-end w-full">

                            <div class="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                                <v-btn @click="handleLogout" color="error" variant="flat" size="large"
                                    prepend-icon="mdi-logout" class="w-full md:w-auto">
                                    Logout
                                </v-btn>

                                <v-btn @click="handleLogoutAll" color="error" variant="outlined" size="large"
                                    prepend-icon="mdi-logout-variant" class="w-full md:w-auto">
                                    Logout All Devices
                                </v-btn>

                            </div>

                        </div>

                    </div>

                </div>
            </div>

        </div>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
    layout: 'default',
    middleware: 'auth'
})

useSeoMeta({
    title: 'Profile'
})

const { logout, logoutAll, editProfile, changePassword, updateImage } = useAuth()

const { user } = useAuth()

const handleLogout = async () => {
    await logout()
    user.value = null
    navigateTo('/login')
}

const handleLogoutAll = async () => {
    await logoutAll()
    user.value = null
    navigateTo('/login')
}


// Edit Profile 
const fieldsRequired = ref("")
const editDialog = ref(false)

const editProfileForm = reactive({
    nationalId: user.value.nationalId || '',
    fullName: user.value.fullName || '',
    phoneNumber: user.value.phoneNumber || '',
    address: user.value.address || '',
    dateOfBirth: user.value.dateOfBirth
})

const handleEditSubmit = async () => {
    const nationalId = editProfileForm.nationalId?.trim() ?? "";
    const fullName = editProfileForm.fullName?.trim() ?? "";
    const phoneNumber = editProfileForm.phoneNumber?.trim() ?? "";
    const address = editProfileForm.address?.trim() ?? "";
    const dateOfBirth = editProfileForm.dateOfBirth ?? "";

    if (!nationalId || !fullName || !phoneNumber || !address || !dateOfBirth) {
        fieldsRequired.value = "Please fill in all required fields before saving.";
        return;
    }

    if (!/^\d{14}$/.test(nationalId)) {
        fieldsRequired.value = "National ID must be exactly 14 digits.";
        return;
    }

    if (!/^\d{11}$/.test(phoneNumber)) {
        fieldsRequired.value = "Phone number must be exactly 11 digits.";
        return;
    }

    if (fullName.length < 5) {
        fieldsRequired.value = "Full name must be at least 5 characters.";
        return;
    }

    if (fullName.split(" ").filter((w: string[]) => w.length > 0).length < 2) {
        fieldsRequired.value = "Full name must contain at least 2 words.";
        return;
    }

    if (address.length < 5) {
        fieldsRequired.value = "Address must be at least 5 characters.";
        return;
    }

    const response = await editProfile({
        nationalId,
        fullName,
        phoneNumber,
        address,
        dateOfBirth,
    });

    if (response?.success) {
        fieldsRequired.value = "";
        editDialog.value = false;
        snackbarText.value = "Details updated successfully!"
        snackbar.value = true

    } else {
        fieldsRequired.value = "Failed to update profile.";
    }

};


// Change Password Dialog
const snackbar = ref(false)
const snackbarText = ref('')

const changePasswordError = ref("")
const passwordDialog = ref(false)

const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

const confirmPassword = ref("")

const { changePasswordSchema } = useValidation()

const { handleSubmit } = useForm({
    validationSchema: changePasswordSchema
})
const { value: currentPassword, errorMessage: currentPasswordError } = useField<string>('currentPassword')
const { value: newPassword, errorMessage: newPasswordError } = useField<string>('newPassword')

const passwordMatchRule = computed(() => {
    return () => (newPassword.value === confirmPassword.value) || 'Passwords do not match'
})

const handleChangePassword = handleSubmit(async () => {
    if (newPassword.value !== confirmPassword.value) return

    const response = await changePassword({
        currentPassword: currentPassword.value,
        newPassword: newPassword.value
    })

    if (!response.success) {
        changePasswordError.value = response.message
        return
    }

    snackbarText.value = response?.message
    snackbar.value = true

    currentPassword.value = ""
    newPassword.value = ""
    confirmPassword.value = ""
    changePasswordError.value = ""

    passwordDialog.value = false
})



// Upload Image
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'

// avatar image
const image = ref<string | null>(null)
const croppedImage = ref<string | null>(null)
const cropperRef = ref<any>(null)

// dialog
const cropDialog = ref(false)

// file input
const fileInput = ref<HTMLInputElement | null>(null)

const triggerFile = () => fileInput.value?.click()

const handleFileChange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
        image.value = reader.result as string
        cropDialog.value = true
    }
    reader.readAsDataURL(file)
}

function dataURLtoFile(base64: string, filename: string) {
    const arr: string[] = base64.split(",")
    const mimeMatch: any = arr[0]?.match(/:(.*?);/)
    if (!mimeMatch) throw new Error("Invalid base64 string: cannot extract MIME type.")
    const mime: string = mimeMatch[1]
    const bstr: string = atob(arr[1] || '')
    let n: number = bstr.length
    const u8arr = new Uint8Array(n)

    while (n--) {
        u8arr[n] = bstr.charCodeAt(n)
    }
    return new File([u8arr], filename, { type: mime })
}

// crop and save
const saveCroppedImage = async () => {
    if (!cropperRef.value) return

    const result = cropperRef.value.getResult()
    if (result?.canvas) {
        croppedImage.value = result.canvas.toDataURL("image/jpeg")

        const file = dataURLtoFile(croppedImage.value as string, 'avatar.png')

        console.log(file)
        await updateImage(file)
        cropDialog.value = false
    }
}
</script>