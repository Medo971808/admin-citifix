<script setup>
const currentLang = useCookie('citifix_admin_lang', { default: () => 'en' })
const htmlDirection = computed(() => currentLang.value === 'ar' ? 'rtl' : 'ltr')

useHead({
  htmlAttrs: {
    lang: currentLang,
    dir: htmlDirection
  }
})
</script>

<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style>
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