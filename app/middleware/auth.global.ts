export default defineNuxtRouteMiddleware(async (to) => {
  const { refreshUserToken, accessToken, refreshToken } = useAuth();

  const publicRoutes = ["/login"];
  const isPublic = publicRoutes.includes(to.path);

  // 1. لو مفيش Refresh Token أساساً
  if (!refreshToken.value) {
    if (!isPublic) return navigateTo("/login");
    return;
  }

  // === دالة صغيرة لفك التوكن ومعرفة هل هو منتهي ولا لأ ===
  const isTokenExpired = (token: string | null | undefined) => {
    if (!token) return true;
    try {
      // الـ JWT بيتكون من 3 أجزاء، الجزء التاني هو اللي فيه البيانات
      const payloadBase64 = token.split(".")[1];
      // بنفك التشفير ونحوله لـ JSON
      const decoded = JSON.parse(atob(payloadBase64));
      // بنضرب في 1000 عشان نحول الثواني لميلي ثانية، ونطرح 10 ثواني كأمان (Buffer)
      const expirationTime = decoded.exp * 1000 - 10000;

      return Date.now() >= expirationTime;
    } catch (e) {
      return true; // لو حصل مشكلة في فك التوكن، اعتبره بايظ
    }
  };

  // 2. نختبر التوكن، لو منتهي (أو مش موجود)، نجدده!
  if (isTokenExpired(accessToken.value)) {
    const refreshed = (await refreshUserToken()) as any;

    // لو التجديد فشل (الريفريش توكن بايظ)
    if (!refreshed.success) {
      refreshToken.value = null; // نضف الكوكي
      if (!isPublic) return navigateTo("/login");
      return;
    }
  }

  // 3. لو وصلنا هنا، التوكن سليم 100% ومش محتاجين نكلم getProfile
  if (to.path === "/login") {
    return navigateTo("/");
  }
});
