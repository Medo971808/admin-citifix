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
      apiAdminNotifications: process.env.API_ADMIN_NOTIFICATIONS_URL,
      apiAdminDashboard: process.env.API_ADMIN_DASHBOARD_URL,
      apiAdminAchivements: process.env.API_ADMIN_ACHIVEMENTS_URL,
      apiUrl: process.env.API_URL,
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
    "@nuxtjs/color-mode",
  ],
  colorMode: {
    classSuffix: "",
    preference: "system",
    fallback: "dark",
  },

  i18n: {
    baseUrl: process.env.BASE_URL,
    locales: [
      {
        code: "en",
        iso: "en-US",
        file: "en.json",
        dir: "ltr",
        name: "English",
      },
      { code: "ar", iso: "ar", file: "ar.json", dir: "rtl", name: "العربية" },
    ],
    lazy: true,
    langDir: "locales",
    defaultLocale: "ar",
    fallbackLocale: "ar",
    strategy: "no_prefix",

    detectBrowserLanguage: {
      alwaysRedirect: true,
      fallbackLocale: "ar",
    },
  },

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

  googleFonts: {
    families: {
      Poppins: [400, 500, 600, 700],
      Cairo: [400, 500, 600, 700],
    },
    display: "swap",
  },
});
