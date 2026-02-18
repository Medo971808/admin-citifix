export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  css: ["./app/assets/css/main.css"],

  app: {
    head: {
      htmlAttrs: {
        lang: "en",
      },

      title: "CitiFix",
      titleTemplate: "%s | CitiFix",

      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },

        {
          name: "description",
          content:
            "CitiFix is a smart city service platform that helps users report and manage urban issues efficiently.",
        },

        {
          name: "robots",
          content: "index, follow",
        },

        {
          property: "og:type",
          content: "website",
        },
        {
          property: "og:site_name",
          content: "CitiFix",
        },
        {
          property: "og:title",
          content: "CitiFix - Smart City Services",
        },
        {
          property: "og:description",
          content: "Manage and report city service issues easily with CitiFix.",
        },
        {
          property: "og:image",
          content: "/preview.png",
        },

        {
          name: "twitter:card",
          content: "summary_large_image",
        },
        {
          name: "twitter:title",
          content: "CitiFix - Smart City Services",
        },
        {
          name: "twitter:description",
          content: "Smart platform for reporting and managing city services.",
        },
      ],

      link: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/citiFixIco.svg",
        },

        {
          rel: "canonical",
          href: "https://citifix.netlify.app",
        },
        
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/Poppins-Regular.woff2",
          crossorigin: "anonymous",
        },
      ],
    },
  },

  runtimeConfig: {
    public: {
      apiAuthUrl: process.env.API_AUTH_URL,
      apiUrl: process.env.API_BASE_URL,
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL, // add this in .env
    },
  },

  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxt/image",
    "@vee-validate/nuxt",
    "vuetify-nuxt-module",
  ],
});
