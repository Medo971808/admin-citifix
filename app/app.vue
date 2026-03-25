<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup>
const { locale } = useI18n()
const { fontSize } = useAppearance()

const htmlDirection = computed(() => locale.value === 'ar' ? 'rtl' : 'ltr')

useHead({
  htmlAttrs: {
    lang: locale,
    dir: htmlDirection,
    class: computed(() => `font-size-${fontSize.value}`)
  }
})
</script>

<style>
html.font-size-small {
  font-size: 14px !important;
}

html.font-size-medium {
  font-size: 16px !important;
}

html.font-size-large {
  font-size: 18px !important;
}

html {
  transition: direction 0.3s ease, font-size 0.3s ease;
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