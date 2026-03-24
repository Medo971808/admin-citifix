export default defineNuxtPlugin(() => {
  const langCookie = useCookie("i18n_redirected");

  globalThis.$fetch = $fetch.create({
    onRequest({ options }) {
      const headers = new Headers(options.headers);
      const currentLocale = (langCookie.value as string) || "en";
      headers.set("Accept-Language", currentLocale);
      options.headers = headers;
    },
  });

  console.log("API plugin initialized");
});
