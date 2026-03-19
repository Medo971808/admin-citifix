<template>
    <div class="min-h-screen bg-[#fcfbfa] font-sans flex flex-col w-full">
        <header class="bg-white border-b border-gray-200 px-8 py-6">
            <div class="flex justify-between items-start md:items-center gap-4">
                <div>
                    <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                        <NuxtLink to="/">{{ $t('common.home') }}</NuxtLink>
                        <span class="mx-1">></span>
                        <span class="text-emerald-600 pointer-events-none">{{ $t('nav.users') }}</span>
                    </div>
                    <h1 class="text-3xl font-black tracking-tight text-gray-900">{{ $t('users.title') }}</h1>
                </div>

                <div class="flex items-center gap-4 w-full md:w-auto">
                    <div class="relative flex-1 md:w-80">
                        <svg class="w-5 h-5 absolute left-3 top-2.5 text-gray-400 rtl:right-3 rtl:left-auto" fill="none"
                            stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" :placeholder="$t('users.search')"
                            class="w-full pl-10 pr-4 rtl:pr-10 rtl:pl-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <button class="p-2 text-gray-400 hover:text-emerald-600 relative">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <span
                            class="absolute top-2 right-2 rtl:left-2 rtl:right-auto w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                    </button>
                </div>
            </div>
        </header>

        <div class="flex flex-1 overflow-hidden">
            <aside :class="[
                'bg-white border-r rtl:border-l rtl:border-r-0 border-gray-200 transition-all duration-300 flex flex-col overflow-y-auto overflow-x-hidden',
                isSidebarOpen ? 'w-64 p-6' : 'w-16 p-4 items-center'
            ]">

                <div
                    :class="['flex items-center mb-8', isSidebarOpen ? 'justify-between w-full' : 'justify-center mt-2']">
                    <h2 v-if="isSidebarOpen" class="font-bold text-gray-900 whitespace-nowrap">{{ $t('users.filters') }}
                    </h2>
                    <button @click="isSidebarOpen = !isSidebarOpen"
                        class="hover:bg-gray-100 p-1 rounded-lg transition-colors">
                        <v-icon color="green-darken-2"
                            :icon="(isSidebarOpen && $i18n.locale === 'en') || (!isSidebarOpen && $i18n.locale === 'ar') ? 'mdi-chevron-left' : 'mdi-chevron-right'"
                            size="large"></v-icon>
                    </button>
                </div>

                <div v-show="isSidebarOpen" class="w-full transition-opacity duration-300"
                    :class="{ 'opacity-0': !isSidebarOpen }">

                    <div v-for="section in filterSections" :key="section.title" class="mb-8">
                        <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">
                            {{ section.title }}
                        </h3>
                        <div class="space-y-3">
                            <label v-for="option in section.options" :key="option.value"
                                class="flex items-center gap-3 cursor-pointer group">
                                <input type="radio" v-model="selectedFilters" :value="option.value"
                                    class="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500">
                                <span class="text-sm font-medium text-gray-600 group-hover:text-gray-900">
                                    {{ option.label }}
                                </span>
                            </label>
                        </div>
                    </div>

                    <div class="mb-8">
                        <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{{
                            $t('users.status') }}</h3>
                        <select
                            class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none">
                            <option>{{ $t('users.allStatuses') }}</option>
                            <option class="text-emerald-700 font-bold">{{ $t('users.active') }}</option>
                            <option class="text-red-700 font-bold">{{ $t('users.suspended') }}</option>
                        </select>
                    </div>

                </div>
            </aside>

            <main class="flex-1 p-8 overflow-y-auto">
                <div class="flex justify-between items-start md:items-center mb-6 gap-4">
                    <div class="flex items-center gap-3">
                        <h2 class="text-xl font-bold text-gray-900">{{ $t('users.allUsers') }}</h2>
                        <div style="background-color: rgb(50, 50, 50)"
                            class="text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md inline-flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                            {{ $t('users.count', { count: totalCount }, totalCount) }}
                        </div>
                    </div>
                    <div class="flex gap-3">

                        <div class="relative">
                            <div v-if="isExportDropdownOpen" @click="isExportDropdownOpen = false"
                                class="fixed inset-0 z-10"></div>

                            <button @click="isExportDropdownOpen = !isExportDropdownOpen" :disabled="isExporting"
                                class="relative z-20 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">

                                <svg v-if="isExporting" class="animate-spin w-4 h-4 text-emerald-600"
                                    xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                        stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                    </path>
                                </svg>

                                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>

                                {{ isExporting ? $t('users.exporting') : $t('users.export') }}

                                <svg class="w-4 h-4 transition-transform"
                                    :class="{ 'rotate-180': isExportDropdownOpen }" fill="none" stroke="currentColor"
                                    viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            <div v-if="isExportDropdownOpen"
                                class="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-lg shadow-xl z-30 overflow-hidden">
                                <button @click="exportToPDF('filtered')"
                                    class="w-full text-start px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition-colors border-b border-gray-100">
                                    {{ $t('users.exportFiltered') || 'Export Filtered Users' }}
                                </button>
                                <button @click="exportToPDF('all')"
                                    class="w-full text-start px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition-colors">
                                    {{ $t('users.exportAll') || 'Export All Users' }}
                                </button>
                            </div>
                        </div>

                        <button @click="isAddManagerOpen = true"
                            class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 flex items-center gap-2 shadow-sm shadow-emerald-200">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 4v16m8-8H4" />
                            </svg>
                            {{ $t('users.addManager') }}
                        </button>

                    </div>
                </div>

                <div
                    class="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col">

                    <div class="overflow-x-auto">
                        <table class="w-full text-start border-collapse whitespace-nowrap">
                            <thead>
                                <tr class="bg-slate-50/80 border-b border-gray-200">
                                    <th
                                        class="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.user') }}
                                    </th>
                                    <th
                                        class="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.role') }}
                                    </th>
                                    <th
                                        class="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.address') }}
                                    </th>
                                    <th
                                        class="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.status') }}
                                    </th>
                                    <th
                                        class="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.lastActive') }}
                                    </th>
                                </tr>
                            </thead>

                            <tbody class="divide-y divide-gray-100/80">
                                <template v-if="loading">
                                    <tr v-for="_ in 5" :key="`skeleton-${_}`">
                                        <td colspan="5" class="px-6 py-2">
                                            <v-skeleton-loader type="list-item-avatar"
                                                style="background: transparent;"></v-skeleton-loader>
                                        </td>
                                    </tr>
                                </template>

                                <template v-else>
                                    <tr v-for="user in users" :key="user.id"
                                        @click="navigateTo(`/user_management/${user.id}`)"
                                        class="hover:bg-slate-50/60 transition-all duration-200 group cursor-pointer">
                                        <td class="px-6 py-4">
                                            <div class="flex items-center gap-3.5">
                                                <div class="relative">
                                                    <img :src="user.avatar"
                                                        class="w-10 h-10 rounded-full border border-gray-200 object-cover group-hover:border-emerald-300 group-hover:ring-2 group-hover:ring-emerald-50 transition-all duration-300" />
                                                </div>
                                                <div>
                                                    <div
                                                        class="text-sm font-bold text-slate-900 leading-none mb-1.5 group-hover:text-emerald-600 transition-colors">
                                                        {{ user.name }}
                                                    </div>
                                                    <div class="text-xs text-slate-500 font-medium">{{ user.email }}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td class="px-6 py-4">
                                            <span
                                                :class="['px-3 py-1 rounded-full text-[10px] font-bold flex items-center w-max gap-1.5 border', user.roleColor]">
                                                <span v-if="user.roleIcon"
                                                    class="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                {{ $t('users.filterOptions.' + user.role.toLowerCase()) }}
                                            </span>
                                        </td>

                                        <td class="px-6 py-4">
                                            <div class="text-sm font-bold text-slate-900 leading-none mb-1.5">{{
                                                user.Area
                                            }}</div>
                                        </td>

                                        <td class="px-6 py-4">
                                            <span
                                                :class="['px-3 py-1 rounded-full text-[10px] font-bold border', user.statusColor]">
                                                {{ user.isVerified ? $t('users.verified') : $t('users.unverified') }}
                                            </span>
                                        </td>

                                        <td class="px-6 py-4 text-xs font-bold text-slate-500">
                                            {{ user.lastActiveDate ? user.lastActiveDate : $t('users.noActivity') }}
                                        </td>
                                    </tr>
                                </template>
                            </tbody>
                        </table>
                    </div>

                    <div class="px-6 py-3 border-t border-gray-100 bg-slate-50/50 mt-auto">
                        <v-pagination v-model="currentPage" :length="totalPages" @update:modelValue="fetchUsers"
                            active-color="primary" density="comfortable"></v-pagination>
                    </div>

                </div>
            </main>
        </div>

        <Teleport to="body">
            <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition duration-150 ease-in"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="isAddManagerOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" @click="isAddManagerOpen = false">
                    </div>

                    <div
                        class="relative bg-white w-full max-w-2xl rounded-[24px] shadow-2xl shadow-emerald-900/10 overflow-hidden animate-in zoom-in-95 duration-200">
                        <button @click="isAddManagerOpen = false"
                            class="absolute right-6 rtl:left-6 rtl:right-auto top-6 text-gray-400 hover:text-gray-600 transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        <div class="p-10">
                            <h2 class="text-2xl font-black text-gray-900 mb-1">{{ $t('users.modal.title') }}</h2>
                            <p class="text-sm font-medium text-gray-500 mb-8">{{ $t('users.modal.subtitle') }}</p>

                            <form @submit.prevent="submitForm" class="space-y-6">

                                <div v-if="generalError"
                                    class="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                                    {{ generalError }}
                                </div>

                                <div class="grid grid-cols-2 gap-6">
                                    <div class="space-y-2">
                                        <label class="text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.fullName') }}</label>
                                        <input v-model="fullName" type="text"
                                            :placeholder="$t('users.modal.fullNamePlaceholder')" :class="[
                                                'w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                fullNameError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="fullNameError"
                                            class="text-xs font-semibold text-red-500 block mt-1">{{
                                                fullNameError
                                            }}</span>
                                    </div>
                                    <div class="space-y-2">
                                        <label class="text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.email') }}</label>
                                        <input v-model="email" type="email"
                                            :placeholder="$t('users.modal.emailPlaceholder')" :class="[
                                                'w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                emailError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="emailError" class="text-xs font-semibold text-red-500 block mt-1">{{
                                            emailError }}</span>
                                    </div>
                                </div>

                                <div class="grid grid-cols-2 gap-6">
                                    <div class="space-y-2">
                                        <label class="text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.nationalId') }}</label>
                                        <input v-model="nationalId" type="text"
                                            :placeholder="$t('users.modal.nationalIdPlaceholder')" :class="[
                                                'w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                nationalIdError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="nationalIdError"
                                            class="text-xs font-semibold text-red-500 block mt-1">{{
                                                nationalIdError
                                            }}</span>
                                    </div>
                                    <div class="space-y-2">
                                        <label class="text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.phone') }}</label>
                                        <input v-model="phoneNumber" type="tel"
                                            :placeholder="$t('users.modal.phonePlaceholder')" :class="[
                                                'w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                phoneNumberError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="phoneNumberError"
                                            class="text-xs font-semibold text-red-500 block mt-1">{{
                                                phoneNumberError
                                            }}</span>
                                    </div>
                                </div>

                                <div class="space-y-2">
                                    <label class="text-sm font-black uppercase tracking-widest text-gray-700">{{
                                        $t('users.modal.address') }}</label>
                                    <input v-model="address" type="text"
                                        :placeholder="$t('users.modal.addressPlaceholder')" :class="[
                                            'w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                            addressError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                        ]" />
                                    <span v-if="addressError" class="text-xs font-semibold text-red-500 block mt-1">{{
                                        addressError }}</span>
                                </div>

                                <div class="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex gap-4 mt-6">
                                    <div class="bg-emerald-500 p-1.5 rounded-full h-fit mt-0.5">
                                        <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor"
                                            viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 class="text-xs font-black text-emerald-900 uppercase tracking-wider mb-1">
                                            {{ $t('users.modal.systemAccess') }}</h4>
                                        <p class="text-xs font-medium text-emerald-700 leading-relaxed">
                                            {{ $t('users.modal.systemAccessDesc') }}
                                        </p>
                                    </div>
                                </div>

                                <div class="pt-6 border-t border-gray-100 flex items-center justify-between gap-6">
                                    <label class="flex items-center gap-3">
                                        <v-icon icon="mdi-email" color="#059669"></v-icon>
                                        <div class="text-sm text-gray-600">
                                            <i18n-t keypath="users.modal.welcomeEmail" tag="span">
                                                <template #strong>
                                                    <span class="font-semibold text-gray-900">{{
                                                        $t('users.modal.welcomeEmailStrong') }}</span>
                                                </template>
                                            </i18n-t>
                                        </div>
                                    </label>

                                    <div class="flex gap-3 w-full md:w-auto">
                                        <button type="submit" :disabled="isLoading"
                                            class="flex-1 md:flex-none px-8 py-3 bg-emerald-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                            <span v-if="isLoading">{{ $t('users.modal.creatingBtn') }}</span>
                                            <span v-else>{{ $t('users.modal.createBtn') }}</span>
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </Transition>
        </Teleport>
    </div>
</template>

<script setup lang="ts">
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

definePageMeta({
    ssr: false
})

const { t } = useI18n()
const { getUsers } = useAdminUsers()
const { createManager } = useAdminManager()
const { getCreateManagerSchema } = useValidation()

// Reactive schema wrapper
const schema = computed(() => getCreateManagerSchema())

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema
})

const { value: fullName, errorMessage: fullNameError } = useField<string>('fullName')
const { value: email, errorMessage: emailError } = useField<string>('email')
const { value: nationalId, errorMessage: nationalIdError } = useField<string>('nationalId')
const { value: phoneNumber, errorMessage: phoneNumberError } = useField<string>('phoneNumber')
const { value: address, errorMessage: addressError } = useField<string>('address')

const isLoading = ref(false)
const generalError = ref('')

const submitForm = handleSubmit(async (values) => {
    if (isLoading.value) return
    isLoading.value = true
    generalError.value = ''

    const payload = {
        fullName: values.fullName,
        email: values.email,
        nationalId: values.nationalId,
        phoneNumber: values.phoneNumber,
        address: values.address,
    }

    const res = await createManager(payload)

    if (res.success) {
        isAddManagerOpen.value = false
        resetForm()
        selectedFilters.value = 'Manager'
        currentPage.value = 1
        await fetchUsers()
    } else {
        generalError.value = res.message || t('users.modal.failError')
    }

    isLoading.value = false
})

const isAddManagerOpen = ref(false)
const selectedFilters = ref('Citizen')
const isExportDropdownOpen = ref(false) // New ref for the export dropdown state

// Use computed and $t for reactive filter sections
const filterSections = computed(() => [
    {
        title: t('users.filterSections.role'),
        options: [
            { label: t('users.filterOptions.citizens'), value: 'Citizen' },
            { label: t('users.filterOptions.workers'), value: 'Worker' },
            { label: t('users.filterOptions.managers'), value: 'Manager' }
        ]
    },
])

const isSidebarOpen = ref(true)

const users = ref<any[]>([])
const loading = ref(false)

// Pagination
const currentPage = ref(1)
const pageSize = ref(5)
const totalPages = ref(0)
const totalCount = ref(0)

onMounted(() => {
    fetchUsers()
})

watch(selectedFilters, () => {
    currentPage.value = 1
    fetchUsers()
})

const fetchUsers = async () => {
    loading.value = true

    // UPDATED: Now passing an object to match the new getUsers parameter signature
    const res = await getUsers({
        role: selectedFilters.value.toLowerCase(),
        page: currentPage.value,
        pageSize: pageSize.value
    })

    if (res.success) {
        totalPages.value = res.totalPages || 0
        totalCount.value = res.totalCount || 0

        users.value = res.users?.map((u: any) => ({
            id: u.id,
            name: u.fullName,
            email: u.email,
            avatar: u.profileImage || `/images/users.png`,
            role: u.role,
            roleColor: "bg-gray-100 text-gray-700",
            roleIcon: false,
            Area: u.address || "-",
            dept: "-",
            isVerified: u.verified, // Raw boolean
            statusColor: u.verified
                ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                : "border-yellow-200 text-yellow-700 bg-yellow-50",
            lastActiveDate: u.reports?.length
                ? new Date(u.reports[0].createdAt).toLocaleDateString()
                : null // Raw boolean/null check
        }))
    }

    loading.value = false
}

const isExporting = ref(false)

// Updated export function to handle "all" or "filtered" modes
const exportToPDF = async (mode: 'all' | 'filtered') => {
    isExportDropdownOpen.value = false // Close the dropdown menu
    isExporting.value = true

    try {
        // If "all", pass an empty string to fetch everyone. Otherwise, pass the current filter.
        const roleToFetch = mode === 'all' ? '' : selectedFilters.value.toLowerCase()

        // If we're fetching "all", we need a high limit to get everything. 
        // If "filtered", we can just use the totalCount of the current filter.
        const limit = mode === 'all' ? 100000 : (totalCount.value > 0 ? totalCount.value : 1000)

        // UPDATED: Now passing an object to match the new getUsers parameter signature
        const res = await getUsers({
            role: roleToFetch,
            page: 1,
            pageSize: limit
        })

        if (!res.success || !res.users) {
            alert("Failed to fetch the complete user list for export.")
            isExporting.value = false
            return
        }

        const doc = new jsPDF()

        // 2. Add a Title to the document
        doc.setFontSize(22)
        doc.setTextColor(5, 150, 105)
        doc.setFont("helvetica", "bold")
        doc.text(t('CitiFix User Directory'), 14, 22)

        // Add a generation date
        doc.setFontSize(10)
        doc.setTextColor(100, 100, 100)
        doc.setFont("helvetica", "normal")
        doc.text(`${t('Generated on:')} ${new Date().toLocaleDateString()}`, 14, 30)

        // Add current filter context to PDF to make it clear what was exported
        doc.setFontSize(10)
        doc.setTextColor(5, 150, 105)
        const filterText = mode === 'all' ? t('Filter: All Users') : t(`Filter: ${selectedFilters.value}`)
        doc.text(filterText, 14, 35)

        // 3. Define your table columns
        const tableColumns = ["Name", "Email", "Area", "Status", "Role"]

        // 4. Map the FULL list of users from the fresh API response
        const tableRows = res.users.map((u: any) => [
            u.fullName,
            u.email,
            u.address || "-",
            u.verified ? "Verified" : "Unverified",
            u.role // Included role to help differentiate if they exported all
        ])

        // 5. Generate the table
        autoTable(doc, {
            head: [tableColumns],
            body: tableRows,
            startY: 42,
            theme: 'grid',

            columnStyles: {
                0: { cellWidth: 45 },
                1: { cellWidth: 55 },
                2: { cellWidth: 35 },
                3: { cellWidth: 25 },
                4: { cellWidth: 25 },
            },
            headStyles: {
                fillColor: [5, 150, 105],
                textColor: [255, 255, 255],
                fontStyle: 'bold'
            },
            styles: {
                fontSize: 9,
                cellPadding: 5,
                textColor: [50, 50, 50]
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252]
            },
            didDrawPage: function (data) {
                const pageStr = 'Page ' + (doc.internal as any).getNumberOfPages()
                doc.setFontSize(8)
                doc.setTextColor(150, 150, 150)
                doc.text(pageStr, (data.settings.margin as any).left, doc.internal.pageSize.getHeight() - 10)
            }
        })

        let finalY = (doc as any).lastAutoTable.finalY + 15

        if (finalY > doc.internal.pageSize.getHeight() - 40) {
            doc.addPage()
            finalY = 20
        }

        // Adjust filename based on export mode
        const filename = mode === 'all' ? 'citifix_all_users.pdf' : `citifix_${selectedFilters.value.toLowerCase()}.pdf`
        doc.save(filename)

    } catch (error) {
        console.error('Failed to generate PDF', error)
        alert('There was an error generating the PDF.')
    } finally {
        isExporting.value = false
    }
}
</script>