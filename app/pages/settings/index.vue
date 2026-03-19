<template>
    <div class="min-h-screen bg-[#fcfbfa] font-sans flex flex-col w-full">
        <header class="bg-white border-b border-gray-200 px-8 py-6">
            <div class="flex items-center gap-4">
                <div>
                    <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                        <NuxtLink to="/" class="hover:text-emerald-600 transition-colors">{{ $t('common.home') }}
                        </NuxtLink>
                        <span class="mx-1">></span>
                        <span class="text-emerald-600 pointer-events-none">{{ $t('settings.title') }}</span>
                    </div>
                    <h1 class="text-3xl font-black tracking-tight text-gray-900">{{ $t('settings.title') }}</h1>
                </div>
            </div>
        </header>

        <main class="flex-1 p-8 overflow-y-auto">
            <div class="max-w-3xl mx-auto space-y-6">

                <section class="bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
                    <div class="flex items-center gap-3 mb-6">
                        <div class="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                            </svg>
                        </div>
                        <div>
                            <h2 class="text-lg font-bold text-slate-900">{{ $t('settings.language.title') }}</h2>
                            <p class="text-sm font-medium text-slate-500">{{ $t('settings.language.description') }}</p>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button @click="changeLanguage('en')" :class="[
                            'flex items-center justify-between p-4 border rounded-xl text-start transition-all duration-200 group',
                            currentLang === 'en'
                                ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500'
                                : 'border-gray-200 hover:border-emerald-200 hover:bg-gray-50'
                        ]">
                            <div class="flex items-center gap-3">
                                <div
                                    :class="['w-10 h-10 rounded-full flex items-center justify-center text-sm font-black shadow-sm transition-colors', currentLang === 'en' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200']">
                                    EN
                                </div>
                                <div>
                                    <div
                                        :class="['font-bold', currentLang === 'en' ? 'text-emerald-900' : 'text-slate-700']">
                                        English</div>
                                    <div class="text-xs font-medium text-slate-500">US / Global</div>
                                </div>
                            </div>
                            <svg v-if="currentLang === 'en'" class="w-5 h-5 text-emerald-600" fill="none"
                                stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                    d="M5 13l4 4L19 7" />
                            </svg>
                        </button>

                        <button @click="changeLanguage('ar')" :class="[
                            'flex items-center justify-between p-4 border rounded-xl text-start transition-all duration-200 group',
                            currentLang === 'ar'
                                ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500'
                                : 'border-gray-200 hover:border-emerald-200 hover:bg-gray-50'
                        ]">
                            <div class="flex items-center gap-3">
                                <div
                                    :class="['w-10 h-10 rounded-full flex items-center justify-center text-sm font-black shadow-sm transition-colors', currentLang === 'ar' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200']">
                                    ع
                                </div>
                                <div>
                                    <div
                                        :class="['font-bold', currentLang === 'ar' ? 'text-emerald-900' : 'text-slate-700']">
                                        العربية</div>
                                    <div class="text-xs font-medium text-slate-500">Middle East</div>
                                </div>
                            </div>
                            <svg v-if="currentLang === 'ar'" class="w-5 h-5 text-emerald-600" fill="none"
                                stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                    d="M5 13l4 4L19 7" />
                            </svg>
                        </button>
                    </div>
                </section>

                <section
                    class="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 opacity-60 grayscale cursor-not-allowed">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-3">
                            <div class="p-2 bg-gray-100 rounded-lg text-gray-500">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                            </div>
                            <div>
                                <h2 class="text-lg font-bold text-slate-900">{{ $t('settings.notifications.title') }}
                                </h2>
                                <p class="text-sm font-medium text-slate-500">{{
                                    $t('settings.notifications.description') }}</p>
                            </div>
                        </div>
                        <span class="text-xs font-bold text-gray-400 uppercase tracking-widest">{{
                            $t('settings.comingSoon') }}</span>
                    </div>
                </section>

            </div>
        </main>
    </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { setLocale } = useI18n()

// Ensure we are referencing the exact same cookie from app.vue
const currentLang = useCookie('citifix_admin_lang', { default: () => 'en' })

const changeLanguage = (lang) => {
    if (currentLang.value === lang) return; // Do nothing if already selected

    currentLang.value = lang
    setLocale(lang)
}
</script>