<template>
    <section class="min-h-screen lg:flex">

        <div
            class="hidden lg:flex lg:w-1/2 fixed left-0 top-0 h-screen items-center justify-center overflow-hidden bg-[#0f172a]">

            <div ref="bg"
                class="absolute inset-0 bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 opacity-30 blur-3xl">
            </div>

            <div class="relative z-10 text-center px-12">
                <h1 ref="title" @mouseenter="titleHoverIn" @mouseleave="titleHoverOut"
                    class="text-6xl font-extrabold text-white leading-tight tracking-tight cursor-pointer select-none">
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
                <img ref="logo" src="/citiFix.svg" alt="Logo" class="w-20 h-auto cursor-pointer select-none"
                    @mouseenter="logoHoverIn" @mouseleave="logoHoverOut" @click="navigateTo('/')" />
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
const logo = ref(null)

let split

onMounted(() => {

    // ✨ Split Text Animation
    split = new SplitText(title.value, { type: "chars" })

    gsap.from(split.chars, {
        opacity: 0,
        y: 80,
        rotationX: 270,
        stagger: 0.04,
        duration: 3,
        ease: "back.out(1.7)"
    })

    gsap.from(subtitle.value, {
        opacity: 0,
        y: 40,
        delay: 0.6,
        duration: 3
    })

    gsap.to(bg.value, {
        x: 200,
        y: 150,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    })
})

const titleHoverIn = () => {
    gsap.to(split.chars, {
        y: -10,
        rotationY: 20,
        stagger: 0.02,
        duration: 0.4,
        ease: "power2.out"
    })

    gsap.to(title.value, {
        scale: 1.05,
        textShadow: "0px 10px 30px rgba(255,122,0,0.6)",
        duration: 0.4
    })
}

const titleHoverOut = () => {
    gsap.to(split.chars, {
        y: 0,
        rotationY: 0,
        duration: 0.4,
        ease: "power2.out"
    })

    gsap.to(title.value, {
        scale: 1,
        textShadow: "0px 0px 0px rgba(0,0,0,0)",
        duration: 0.4
    })
}

let floatingAnimation

onMounted(() => {

    const el = logo.value

    // 🌊 Continuous Floating Animation
    floatingAnimation = gsap.timeline({ repeat: -1, yoyo: true })

    floatingAnimation.to(el, {
        y: -10,
        rotation: 4,
        scale: 1.05,
        duration: 2,
        ease: "sine.inOut"
    })

    // 🌟 Soft Glow Pulse
    gsap.to(el, {
        filter: "drop-shadow(0px 0px 15px rgba(255,122,0,0.4))",
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    })
})

const logoHoverIn = () => {
    const el = logo.value

    floatingAnimation.pause()

    gsap.timeline()
        .to(el, {
            scale: 1.2,
            rotation: 20,
            y: -20,
            duration: 0.4,
            ease: "power3.out"
        })
        .to(el, {
            rotation: -15,
            duration: 0.4,
            ease: "elastic.out(1, 0.3)"
        }, "-=0.2")

    gsap.to(el, {
        filter: "drop-shadow(0px 0px 40px rgba(255,122,0,0.9))",
        duration: 0.3
    })
}

const logoHoverOut = () => {
    const el = logo.value

    gsap.to(el, {
        scale: 1.05,
        rotation: 0,
        y: 0,
        filter: "drop-shadow(0px 0px 15px rgba(255,122,0,0.4))",
        duration: 0.6,
        ease: "power3.out",
        onComplete: () => {
            floatingAnimation.resume()
        }
    })
}
</script>