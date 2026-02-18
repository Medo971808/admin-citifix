export default defineNuxtRouteMiddleware(() => {
  const user = useState<any>("user", () => null);

  if (user.value) {
    return navigateTo("/")
  }
})