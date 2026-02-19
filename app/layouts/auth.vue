<template>
    <section class="min-h-screen lg:flex">

        <div
            class="hidden lg:flex lg:w-1/2 fixed left-0 top-0 h-screen items-center justify-center overflow-hidden bg-[#0f172a]">

            <!-- Animated Gradient Background -->
            <div ref="bg"
                class="absolute inset-0 bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 opacity-30 blur-3xl">
            </div>

            <!-- Content -->
            <div class="relative z-10 text-center px-12">
                <h1 ref="title" class="text-6xl font-extrabold text-white leading-tight tracking-tight">
                    Welcome to <span class="text-orange-400">CitiFix</span>
                </h1>

                <p ref="subtitle" class="mt-6 text-lg text-gray-300 max-w-xl mx-auto">
                    Smart solutions for modern cities. We fix problems before they happen.
                </p>
            </div>

        </div>

        <!-- Right Section -->
        <div class="w-full lg:w-1/2 lg:ml-[50%] flex flex-col min-h-screen">

            <div class="flex justify-center pt-8">
                <NuxtImg src="/citiFix.svg" alt="Logo" class="w-20 h-auto" />
            </div>

            <div class="flex md:flex-1 items-center justify-center px-6 py-10">
                <slot />
            </div>

        </div>

    </section>
</template>

<script setup>
import { gsap } from "gsap"
import { SplitText } from "gsap/SplitText"

gsap.registerPlugin(SplitText)

const title = ref(null)
const subtitle = ref(null)
const bg = ref(null)

onMounted(() => {

    // ✨ Split Text Animation
    const split = new SplitText(title.value, { type: "chars" })

    gsap.from(split.chars, {
        opacity: 0,
        y: 80,
        rotationX: 90,
        stagger: 0.04,
        duration: 1,
        ease: "back.out(1.7)"
    })

    // Subtitle fade
    gsap.from(subtitle.value, {
        opacity: 0,
        y: 40,
        delay: 0.6,
        duration: 1
    })

    // 🌈 Floating Gradient Movement
    gsap.to(bg.value, {
        x: 200,
        y: 150,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    })

})
</script>