// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['./app/assets/css/main.css'],

  elementPlus: {
    importStyle: "scss",
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "~/assets/scss/index.scss" as element;`,
        },
      },
    },
  },

  modules: ['@nuxtjs/tailwindcss', '@element-plus/nuxt', "@nuxt/image"],

  hooks: {
    "pages:extend": function (pages) {
      const pagesToRemove: NuxtPage[] = [];
      pages.forEach((page) => {
        if (
          page.path.includes("component") ||
          page.path.includes("/api") ||
          page.path.includes("composable") ||
          page.path.includes("type")
        ) {
          pagesToRemove.push(page);
        }
      });

      pagesToRemove.forEach((page: NuxtPage) => {
        pages.splice(pages.indexOf(page), 1);
      });
    },
  },
  
})