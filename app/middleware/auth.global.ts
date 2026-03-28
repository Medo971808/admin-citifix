export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) {
    return;
  }

  const { refreshUserToken, accessToken, refreshToken } = useAuth();

  const publicRoutes = ["/login"];
  const isPublic = publicRoutes.includes(to.path);

  if (!refreshToken.value) {
    accessToken.value = null;
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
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
        accessToken.value = null;
        refreshToken.value = null;
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        if (!isPublic) return navigateTo("/login");
        return;
      }
    } else {
      accessToken.value = null;
      localStorage.removeItem("accessToken");

      if (!isPublic) return navigateTo("/login");
      return;
    }
  }
  if (
    to.path === "/login" &&
    accessToken.value &&
    !isTokenExpired(accessToken.value)
  ) {
    return navigateTo("/");
  }
});
