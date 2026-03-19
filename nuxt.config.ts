export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  css: ["/assets/css/main.css"],

  app: {
    head: {
      htmlAttrs: {
        lang: "en",
        dir: "ltr", 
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
      apiAdminReports: process.env.API_ADMIN_REPORTS_URL,
    },
  },

  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxt/image",
    "@vee-validate/nuxt",
    "vuetify-nuxt-module",
    "@nuxtjs/leaflet",
    "@nuxtjs/google-fonts",
    "@nuxtjs/i18n",
  ],

  i18n: {
    baseUrl: process.env.BASE_URL,
    locales: [
      // The 'iso' codes are crucial here! This is what Nuxt matches against the browser.
      { code: "en", iso: "en-US", file: "en.json", dir: "ltr", name: "English" },
      { code: "ar", iso: "ar-EG", file: "ar.json", dir: "rtl", name: "العربية" }
    ],
    lazy: true,
    langDir: "locales",
    defaultLocale: "en", // The fallback if their device is in French, Spanish, etc.
    strategy: "no_prefix",
    
    // --- The Magic Happens Here ---
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "citifix_admin_lang",
      redirectOn: "root", 
      alwaysRedirect: true, // Forces the check every time they hit the site without a cookie
      fallbackLocale: "en" 
    }
  },

  googleFonts: {
    families: {
      Poppins: [400, 500, 600, 700],
      Cairo: [400, 500, 600, 700],
    },
    display: "swap", 
  },
});