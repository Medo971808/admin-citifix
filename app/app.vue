<script setup>
const { setLocale } = useI18n()

// Simplified language sync
const currentLang = useCookie('citifix_admin_lang', { default: () => 'en' })

// Correcting the logic: if currentLang is 'en', direction should be 'ltr'
const htmlDirection = computed(() => currentLang.value === 'ar' ? 'rtl' : 'ltr')

useHead({
  htmlAttrs: {
    lang: currentLang,
    dir: htmlDirection
  }
})

const toggleLanguage = () => {
  const newLang = currentLang.value === 'en' ? 'ar' : 'en'
  currentLang.value = newLang
  setLocale(newLang)
}
</script>

<template>
  <div class="antialiased text-slate-900">
    <div class="fixed top-4 end-6 z-[100]">
      <button @click="toggleLanguage"
        class="group flex items-center gap-3 px-3 py-1.5 bg-white/80 backdrop-blur-md border border-slate-200 rounded-full shadow-lg shadow-emerald-900/5 hover:border-emerald-300 hover:bg-white transition-all duration-300 active:scale-95">

        <div
          class="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-black shadow-sm group-hover:bg-emerald-600 transition-colors">
          {{ currentLang === 'en' ? 'EN' : 'ع' }}
        </div>

        <span class="text-xs font-bold text-slate-600 group-hover:text-emerald-700 pe-2 uppercase tracking-widest">
          {{ currentLang === 'en' ? 'Arabic' : 'English' }}
        </span>

        <div class="w-1 h-1 rounded-full bg-slate-300 group-hover:bg-emerald-400 mr-1"></div>
      </button>
    </div>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style>
/* Global smooth transitions for language switching */
html {
  transition: direction 0.3s ease;
}

.page-enter-active,
.page-leave-active {
  transition: all 0.2s ease-in-out;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(5px);
}
</style>