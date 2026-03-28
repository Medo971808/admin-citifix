export default defineNuxtRouteMiddleware(async (to) => {
  const { refreshUserToken, accessToken, refreshToken } = useAuth();

  const publicRoutes = ["/login"];
  const isPublic = publicRoutes.includes(to.path);

  if (import.meta.server) {
    if (!accessToken.value && !isPublic) {
      return navigateTo("/login");
    }
    return;
  }

  if (!refreshToken.value) {
    accessToken.value = null;
    if (!isPublic) {
      return navigateTo("/login");
    }
    return;
  }

  const decodeToken = (token: string) => {
    try {
      const payloadBase64 = token.split(".")[1] as string;
      const jsonPayload = atob(payloadBase64);
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  const isTokenExpired = (token: string | null | undefined) => {
    if (!token) return true;
    const decoded = decodeToken(token);
    if (!decoded) return true;

    const expirationTime = decoded.exp * 1000 - 10000;
    return Date.now() >= expirationTime;
  };

  if (isTokenExpired(accessToken.value)) {
    if (refreshToken.value) {
      const refreshed = await refreshUserToken();

      if (!refreshed.success) {
        if (!isPublic) return navigateTo("/login");
        return;
      }
    } else {
      if (!isPublic) return navigateTo("/login");
      return;
    }
  }

  if (to.path === "/login" && accessToken.value) {
    return navigateTo("/");
  }
});
