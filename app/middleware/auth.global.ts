export default defineNuxtRouteMiddleware(async (to) => {
  const { refreshUserToken, accessToken, refreshToken } = useAuth();

  const publicRoutes = ["/login"];
  const isPublic = publicRoutes.includes(to.path);

  // 1. لو مفيش ريفريش توكن من الأساس
  if (!refreshToken.value) {
    accessToken.value = null;
    if (!isPublic) {
      return navigateTo("/login");
    }
    return;
  }

  // دالة آمنة لفك التشفير تدعم السيرفر والمتصفح
  const decodeToken = (token: string) => {
    try {
      const payloadBase64 = token.split(".")[1] as string;
      const jsonPayload = process.server
        ? Buffer.from(payloadBase64, "base64").toString()
        : atob(payloadBase64);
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
    const refreshed = await refreshUserToken();

    if (!refreshed.success) {
      refreshToken.value = null;
      accessToken.value = null;

      if (!isPublic) {
        return navigateTo("/login");
      }
      return;
    }
  }

  if (to.path === "/login") {
    return navigateTo("/");
  }
});
