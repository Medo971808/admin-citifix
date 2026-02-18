export default defineNuxtRouteMiddleware(() => {
  const accessToken = useCookie('accessToken')
  const user = useState<any>("user", () => null);

  if (!accessToken.value || !user.value) {
    return navigateTo('/login')
  }
})
