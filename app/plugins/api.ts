export default defineNuxtPlugin(() => {
  const langCookie = useCookie("i18n_redirected");
  const customFetch = $fetch.create({
    onRequest({ options }) {
      options.headers = new Headers(options.headers || {});
      const currentLocale = (langCookie.value as string) || "en";
      options.headers.set("Accept-Language", currentLocale);
    },
  });
  return {
    provide: {
      api: customFetch,
    },
  };
});
