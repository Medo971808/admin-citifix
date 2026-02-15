// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["./app/assets/css/main.css"],

  elementPlus: {
    importStyle: "scss",
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ],
      title: "CitiFix",
      titleTemplate: "%s | CitiFix",
      link: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/citiFixIco.svg",
        },
      ],
    },
    // pageTransition: {
    //   name: 'page',
    //   mode: 'out-in',
    // }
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

  runtimeConfig: {
    public: {
      apiAuthUrl: process.env.API_AUTH_URL,
      apiUrl: process.env.API_BASE_URL,
    },
  },

  modules: [
    "@nuxtjs/tailwindcss",
    "@element-plus/nuxt",
    "@nuxt/image",
    "@vee-validate/nuxt",
    "vuetify-nuxt-module",
  ],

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
});
