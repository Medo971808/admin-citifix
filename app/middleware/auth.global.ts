export default defineNuxtRouteMiddleware(async (to) => {
  const { refreshUserToken, accessToken, refreshToken } = useAuth();

  const publicRoutes = ["/login"];
  const isPublic = publicRoutes.includes(to.path);

  if (!refreshToken.value) {
    accessToken.value = null;
    if (!isPublic) {
      return navigateTo("/login");
    }
    return;
  }

  if (to.path === "/login") {
    return navigateTo("/");
  }

  const isTokenExpired = (token: string | null | undefined) => {
    if (!token) return true;
    try {
      const payloadBase64 = token.split(".")[1] as any;
      const decoded = JSON.parse(atob(payloadBase64));
      const expirationTime = decoded.exp * 1000 - 10000;
      return Date.now() >= expirationTime;
    } catch (e) {
      return true;
    }
  };

  if (isTokenExpired(accessToken.value)) {
    try {
      const refreshed = (await refreshUserToken()) as any;
      if (!refreshed || !refreshed.success) {
        refreshToken.value = null;
        accessToken.value = null;

        if (!isPublic) {
          return navigateTo("/login");
        }
      }
    } catch (err) {
      refreshToken.value = null;
      accessToken.value = null;
      if (!isPublic) {
        return navigateTo("/login");
      }
    }
  }
});
