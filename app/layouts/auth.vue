<template>
    <section class="min-h-screen flex bg-[#0a0f1c]">

        <!-- Left Branding Section -->
        <div class="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">

            <!-- Soft radial lighting -->
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(16,185,129,0.15),transparent_40%)]">
            </div>
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(34,197,94,0.15),transparent_40%)]">
            </div>

            <!-- Subtle gradient overlay -->
            <div class="absolute inset-0 bg-gradient-to-br from-emerald-600/10 via-transparent to-green-600/10"></div>

            <div class="relative z-10 px-16 max-w-xl">

                <div class="mb-6">
                    <span class="text-emerald-400 text-sm tracking-widest uppercase font-semibold">
                        CitiFix Administration
                    </span>
                </div>

                <h1 class="text-5xl font-bold text-white leading-tight">
                    Secure & Intelligent <br />
                    <span class="text-emerald-400">City Management</span>
                </h1>

                <p class="mt-6 text-gray-400 text-lg leading-relaxed">
                    Access the centralized dashboard to monitor operations,
                    manage reports, and maintain full control over system workflows.
                </p>

                <div class="mt-10 h-px w-24 bg-emerald-500/40"></div>

            </div>
        </div>

        <!-- Right Section -->
        <div class="w-full lg:w-1/2 flex flex-col min-h-screen bg-white">

            <!-- Logo -->
            <div class="flex justify-center pt-10 cursor-pointer" @click="navigateTo('/admin')">
                <nuxt-img src="/citiFix.svg" alt="Admin Logo"
                    class="w-16 h-auto opacity-90 hover:opacity-100 transition" />
            </div>

            <!-- Auth Form Slot -->
            <div class="flex flex-1 items-center justify-center px-8 py-12">
                <div class="w-full max-w-md">
                    <slot />
                </div>
            </div>

            <!-- Footer -->
            <div class="pb-6 text-center text-sm text-gray-400">
                © {{ new Date().getFullYear() }} CitiFix Admin System
            </div>

        </div>

    </section>
</template>