export default defineNuxtRouteMiddleware(async (to) => {
  const { refreshUserToken, getProfile, accessToken, refreshToken } = useAuth();

  // 🌐 Public routes that don't require auth
  const publicRoutes = [
    "/login",
    "/",
    "/signup",
    "/confirm-email",
    "/forgot-password",
    "/reset-password",
  ];

  // Helper: check if route is public
  const isPublic = publicRoutes.includes(to.path);

  // ❌ No refresh token
  if (!refreshToken.value) {
    if (!isPublic) return navigateTo("/login");
    return;
  }

  // ❌ No access token
  if (!accessToken.value) {
    refreshToken.value = null;
    if (!isPublic) return navigateTo("/login");
    return;
  }

  // Try to get profile
  const profile = await getProfile();
  if (profile.success) return;

  // If failed, try refresh token
  const refreshed = await refreshUserToken();
  if (!refreshed.success) {
    if (!isPublic) return navigateTo("/login");
    return;
  }

  const newProfile = await getProfile();
  if (!newProfile.success && !isPublic) {
    return navigateTo("/login");
  }
});
