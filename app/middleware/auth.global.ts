export default defineNuxtRouteMiddleware(async () => {
  const { refreshUserToken, getProfile } = useAuth()

  const accessToken = useCookie<string | null>("accessToken")
  const refreshToken = useCookie<string | null>("refreshToken")

  if (!refreshToken.value) return

  if (!accessToken.value) {
    refreshToken.value = null
    return
}

  if (accessToken.value) {
    const profile = await getProfile()
    if (profile.success) return
  }

  const refreshed = await refreshUserToken()

  if (!refreshed.success) {
    return navigateTo("/login")
  }

  const profile = await getProfile()

  if (!profile.success) {
    return navigateTo("/login")
  }
})
