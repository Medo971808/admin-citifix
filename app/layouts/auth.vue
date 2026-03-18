<template>
    <section class="min-h-screen flex bg-[#0a0f1c]">

        <div class="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">

            <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(16,185,129,0.15),transparent_40%)]">
            </div>
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(34,197,94,0.15),transparent_40%)]">
            </div>

            <div class="absolute inset-0 bg-gradient-to-br from-emerald-600/10 via-transparent to-green-600/10"></div>

            <div class="relative z-10 px-16 max-w-xl">

                <div class="mb-6">
                    <span class="text-emerald-400 text-sm tracking-widest uppercase font-semibold">
                        {{ $t('authLayout.badge') }}
                    </span>
                </div>

                <h1 class="text-5xl font-bold text-white leading-tight">
                    {{ $t('authLayout.heroTitle') }} <br />
                    <span class="text-emerald-400">{{ $t('authLayout.heroSubtitle') }}</span>
                </h1>

                <p class="mt-6 text-gray-400 text-lg leading-relaxed">
                    {{ $t('authLayout.heroDescription') }}
                </p>

                <div class="mt-10 h-px w-24 bg-emerald-500/40"></div>

            </div>
        </div>

        <div class="w-full lg:w-1/2 flex flex-col min-h-screen bg-white">

            <div class="flex justify-center pt-10 cursor-pointer" @click="navigateTo('/admin')">
                <nuxt-img src="/citiFix.svg" alt="Admin Logo"
                    class="w-16 h-auto opacity-90 hover:opacity-100 transition" />
            </div>

            <div class="flex flex-1 items-center justify-center px-8 py-12">
                <div class="w-full max-w-md">
                    <slot />
                </div>
            </div>

            <div class="pb-6 text-center text-sm text-gray-400">
                © {{ new Date().getFullYear() }} {{ $t('authLayout.footer') }}
            </div>

        </div>

    </section>
</template>