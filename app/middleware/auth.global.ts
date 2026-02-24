export default defineNuxtRouteMiddleware(async (to) => {
  const { refreshUserToken, getProfile } = useAuth()
  const { accessToken, refreshToken } = useAuth()

  // لو مفيش refresh token
  if (!refreshToken.value) {
    if (to.path !== "/login" && to.path !== "/") {
      return navigateTo("/login")
    }
    return
  }

  // لو مفيش access token
  if (!accessToken.value) {
    refreshToken.value = null
    if (to.path !== "/login" && to.path !== "/") {
      return navigateTo("/login")
    }
    return
  }

  // حاول تجيب البروفايل
  const profile = await getProfile()
  if (profile.success) return

  // لو فشل، جرب refresh token
  const refreshed = await refreshUserToken()
  if (!refreshed.success) {
    if (to.path !== "/login" && to.path !== "/") {
      return navigateTo("/login")
    }
    return
  }

  const newProfile = await getProfile()
  if (!newProfile.success && to.path !== "/login" && to.path !== "/") {
    return navigateTo("/login")
  }
})