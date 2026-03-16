export default defineNuxtRouteMiddleware(async (to) => {
  const { refreshUserToken, getProfile, accessToken, refreshToken } = useAuth();

  const publicRoutes = ["/login"];
  const isPublic = publicRoutes.includes(to.path);

  if (!refreshToken.value) {
    if (!isPublic) return navigateTo("/login");
    return;
  }

  if (!accessToken.value) {
    const refreshed = await refreshUserToken();
    if (!refreshed.success) {
      refreshToken.value = null;
      if (!isPublic) return navigateTo("/login");
      return;
    }
  }

  const profile = await getProfile();

  if (profile.success) {
    if (to.path === "/login") return navigateTo("/");
    return;
  }

  const retryRefresh = await refreshUserToken();
  if (!retryRefresh.success) {
    refreshToken.value = null;
    accessToken.value = null;
    if (!isPublic) return navigateTo("/login");
    return;
  }

  const newProfile = await getProfile();
  if (!newProfile.success) {
    refreshToken.value = null;
    accessToken.value = null;
    if (!isPublic) return navigateTo("/login");
    return;
  }

  if (to.path === "/login") return navigateTo("/");
});
