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
            <div class="max-w-3xl mx-auto space-y-6 animate-fade-in">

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
                            locale === 'en' ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500' : 'border-gray-200 hover:border-emerald-200 hover:bg-gray-50'
                        ]">
                            <div class="flex items-center gap-3">
                                <div
                                    :class="['w-10 h-10 rounded-full flex items-center justify-center text-sm font-black shadow-sm transition-colors', locale === 'en' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200']">
                                    EN
                                </div>
                                <div>
                                    <div
                                        :class="['font-bold', locale === 'en' ? 'text-emerald-900' : 'text-slate-700']">
                                        English</div>
                                    <div class="text-xs font-medium text-slate-500">US / Global</div>
                                </div>
                            </div>
                            <svg v-if="locale === 'en'" class="w-5 h-5 text-emerald-600" fill="none"
                                stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                    d="M5 13l4 4L19 7" />
                            </svg>
                        </button>

                        <button @click="changeLanguage('ar')" :class="[
                            'flex items-center justify-between p-4 border rounded-xl text-start transition-all duration-200 group',
                            locale === 'ar' ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500' : 'border-gray-200 hover:border-emerald-200 hover:bg-gray-50'
                        ]">
                            <div class="flex items-center gap-3">
                                <div
                                    :class="['w-10 h-10 rounded-full flex items-center justify-center text-sm font-black shadow-sm transition-colors', locale === 'ar' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200']">
                                    ع
                                </div>
                                <div>
                                    <div
                                        :class="['font-bold', locale === 'ar' ? 'text-emerald-900' : 'text-slate-700']">
                                        العربية</div>
                                    <div class="text-xs font-medium text-slate-500">Middle East</div>
                                </div>
                            </div>
                            <svg v-if="locale === 'ar'" class="w-5 h-5 text-emerald-600" fill="none"
                                stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                    d="M5 13l4 4L19 7" />
                            </svg>
                        </button>
                    </div>
                </section>

                <section class="bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
                    <div class="flex items-center justify-between mb-6">
                        <div class="flex items-center gap-3">
                            <div class="p-2 bg-indigo-50 rounded-lg text-indigo-500">
                                <v-icon size="small">mdi-palette-outline</v-icon>
                            </div>
                            <div>
                                <h2 class="text-lg font-bold text-slate-900">{{ $t('settings.appearance.title') }}</h2>
                                <p class="text-sm font-medium text-slate-500">{{ $t('settings.appearance.description')
                                }}</p>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wide">{{
                            $t('settings.appearance.theme') }}</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <button @click="colorMode.preference = 'light'" :class="[
                                'relative flex flex-col items-center p-4 border rounded-xl transition-all duration-200',
                                colorMode.preference === 'light' ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50'
                            ]">
                                <div
                                    class="w-full h-16 bg-gray-100 rounded-lg mb-3 border border-gray-200 flex items-center justify-center">
                                    <v-icon class="text-yellow-500" size="large">mdi-white-balance-sunny</v-icon>
                                </div>
                                <span
                                    :class="['font-bold', colorMode.preference === 'light' ? 'text-indigo-900' : 'text-slate-700']">
                                    {{ $t('settings.appearance.light') }}
                                </span>
                            </button>

                            <button @click="colorMode.preference = 'dark'" :class="[
                                'relative flex flex-col items-center p-4 border rounded-xl transition-all duration-200',
                                colorMode.preference === 'dark' ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50'
                            ]">
                                <div
                                    class="w-full h-16 bg-slate-800 rounded-lg mb-3 border border-slate-700 flex items-center justify-center">
                                    <v-icon class="text-indigo-300" size="large">mdi-moon-waning-crescent</v-icon>
                                </div>
                                <span
                                    :class="['font-bold', colorMode.preference === 'dark' ? 'text-indigo-900' : 'text-slate-700']">
                                    {{ $t('settings.appearance.dark') }}
                                </span>
                            </button>

                            <button @click="colorMode.preference = 'system'" :class="[
                                'relative flex flex-col items-center p-4 border rounded-xl transition-all duration-200',
                                colorMode.preference === 'system' ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50'
                            ]">
                                <div
                                    class="w-full h-16 bg-gradient-to-r from-gray-100 to-slate-800 rounded-lg mb-3 border border-gray-300 flex items-center justify-center">
                                    <v-icon class="text-gray-400" size="large">mdi-monitor</v-icon>
                                </div>
                                <span
                                    :class="['font-bold', colorMode.preference === 'system' ? 'text-indigo-900' : 'text-slate-700']">
                                    {{ $t('settings.appearance.system') }}
                                </span>
                            </button>
                        </div>
                    </div>

                    <hr class="border-gray-100 my-6">

                    <div>
                        <div class="flex justify-between items-end mb-4">
                            <div>
                                <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wide">{{
                                    $t('settings.appearance.fontSize') }}</h3>
                                <p class="text-sm text-gray-500 mt-1">{{ $t('settings.appearance.fontSizeDesc') }}</p>
                            </div>
                            <div class="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                                <span :class="[
                                    'text-slate-800 transition-all duration-300',
                                    fontSize === 'small' ? 'text-xs' : '',
                                    fontSize === 'medium' ? 'text-sm' : '',
                                    fontSize === 'large' ? 'text-lg' : ''
                                ]">Aa</span>
                            </div>
                        </div>

                        <div
                            class="flex items-center justify-between gap-4 bg-gray-50 p-2 rounded-xl border border-gray-200">
                            <button @click="fontSize = 'small'"
                                :class="['flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200', fontSize === 'small' ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100']">
                                {{ $t('settings.appearance.small') }}
                            </button>
                            <button @click="fontSize = 'medium'"
                                :class="['flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200', fontSize === 'medium' ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100']">
                                {{ $t('settings.appearance.medium') }}
                            </button>
                            <button @click="fontSize = 'large'"
                                :class="['flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200', fontSize === 'large' ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100']">
                                {{ $t('settings.appearance.large') }}
                            </button>
                        </div>
                    </div>
                </section>

            </div>
        </main>
    </div>
</template>

<script setup>
const { locale, setLocale } = useI18n()
const colorMode = useColorMode()
const { fontSize } = useAppearance()

const changeLanguage = (lang) => {
    if (locale.value === lang) return
    setLocale(lang)
}
</script>

<style scoped>
.animate-fade-in {
    animation: fadeIn 0.4s ease-out forwards;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>