export interface LoginInput {
  email: string;
  password: string;
}

export interface RefreshAndAccessToken {
  accessToken: string;
  refreshToken: string;
  role: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  fullName: string;
  nationalId: string;
  dateOfBirth: string;
  age: number;
  phoneNumber: string;
  address: string;
  verified: boolean;
  profileImage: string;
}

export const useAuth = () => {
  const user = useState<User | undefined>("user", () => undefined);

  const accessToken = useCookie<string | undefined>("citifix-access", {
    maxAge: 60 * 58,
    path: "/",
  });
  
  const refreshToken = useCookie<string | undefined>("citifix-refresh", {
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  const langCookie = useCookie<string>("i18n_redirected");
  const { apiAuthUrl } = useRuntimeConfig().public;

  const login = async (inputs: LoginInput) => {
    try {
      const data = await $fetch<RefreshAndAccessToken>(`${apiAuthUrl}/login`, {
        method: "POST",
        body: inputs,
        headers: {
          "Accept-Language": langCookie.value || "en",
        },
      });

      if (data?.role !== "Admin") {
        return {
          success: false,
          message:
            langCookie.value === "ar"
              ? "بريد إلكتروني أو كلمة مرور غير صالحة"
              : "Invalid email or password",
        };
      }

      accessToken.value = data.accessToken;
      refreshToken.value = data.refreshToken;

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Login failed",
      };
    }
  };

  const logout = async () => {
    try {
      await $fetch(`${apiAuthUrl}/logout`, {
        method: "POST",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: {
          refreshToken: refreshToken.value,
        },
      });
    } catch (error: any) {
      console.warn("Logout API failed, but clearing local state anyway.");
    } finally {
      accessToken.value = undefined;
      refreshToken.value = undefined;
      user.value = undefined;

      return { success: true, message: "Logged out successfully" };
    }
  };

  const refreshUserToken = async () => {
    if (!refreshToken.value) return { success: false };

    const nuxtApp = useNuxtApp() as any;

    if (nuxtApp._refreshPromise) {
      return nuxtApp._refreshPromise;
    }

    nuxtApp._refreshPromise = (async () => {
      try {
        const data = await $fetch<RefreshAndAccessToken>(
          `${apiAuthUrl}/refresh-token`,
          {
            method: "POST",
            body: {
              refreshToken: refreshToken.value,
            },
            retry: 0,
          },
        );

        if (!data) return { success: false };

        accessToken.value = data.accessToken;
        refreshToken.value = data.refreshToken;

        return { success: true, user: user.value };
      } catch (error) {
        user.value = undefined;
        accessToken.value = undefined;
        refreshToken.value = undefined;
        return { success: false };
      } finally {
        nuxtApp._refreshPromise = null;
      }
    })();

    return nuxtApp._refreshPromise;
  };

  const getProfile = async (force: boolean = false) => {
    try {
      const data = await $fetch<User>(`${apiAuthUrl}/profile`, {
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      user.value = data;

      return { success: true, user: user.value };
    } catch (error: any) {
      user.value = undefined;
      return { success: false, status: error.status };
    }
  };

  return {
    accessToken,
    refreshToken,
    user,
    login,
    logout,
    refreshUserToken,
    getProfile,
  };
};