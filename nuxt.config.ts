export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  css: ["/assets/css/main.css"],

  app: {
    head: {
      htmlAttrs: {
        lang: "en",
      },

      title: "Admin CitiFix",
      titleTemplate: "Admin CitiFix",

      link: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/citiFixIco.svg",
        },
      ],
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
    "@nuxt/image",
    "@vee-validate/nuxt",
    "vuetify-nuxt-module",
    "@nuxtjs/leaflet",
  ],
});