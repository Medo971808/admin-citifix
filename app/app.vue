<script setup>
import { useI18n } from 'vue-i18n'

// Let the i18n module tell YOU what language was detected
const { locale } = useI18n()

// Reactively compute the direction based on the detected locale
const htmlDirection = computed(() => locale.value === 'ar' ? 'rtl' : 'ltr')

useHead({
  htmlAttrs: {
    lang: locale,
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
/* Your existing styles remain exactly the same */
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