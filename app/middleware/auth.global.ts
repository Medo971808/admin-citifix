export default defineNuxtRouteMiddleware(async (to) => {
  const { user, getProfile, refreshUserToken, accessToken, refreshToken } =
    useAuth();

  const guestRoutes = ["/login"];

  const isGuestRoute = guestRoutes.includes(to.path);

  if (!user.value) {
    if (!accessToken.value && refreshToken.value) {
      await refreshUserToken();
    }

    if (accessToken.value) {
      let profile = await getProfile();

      if (!profile.success && profile.status === 401) {
        const refreshResult = await refreshUserToken();
        if (refreshResult) {
          profile = await getProfile();
          if (profile.success) user.value = profile.user;
        }
      } else if (profile.success) {
        user.value = profile.user;
      }
    }
  }

  if (!user.value) {
    if (!isGuestRoute) {
      return navigateTo("/login");
    }
    return;
  }

  const role = user.value?.role?.toLowerCase();

  if (isGuestRoute && role) {
    return navigateTo(`/`);
  }
});
