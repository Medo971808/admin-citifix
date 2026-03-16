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
      apiAdminAreas: process.env.API_ADMIN_AREAS_URL,
      apiAdminDepartments: process.env.API_ADMIN_DEPARTMENTS_URL,
      apiAdminCategories: process.env.API_ADMIN_CATEGORIES_URL,
      apiAdminUsers: process.env.API_ADMIN_USERS_URL,
      apiAdminManager: process.env.API_ADMIN_MANAGERS_URL,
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