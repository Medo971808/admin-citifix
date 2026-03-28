interface LoginInput {
  email: string;
  password: string;
}

interface RefreshAndAccessToken {
  accessToken: string;
  refreshToken: string;
  role: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  fullName: string;
  nationalId: string;
  dateOfBirth: string;
  age: 0;
  phoneNumber: string;
  address: string;
  verified: true;
  profileImage: string;
}

export const useAuth = () => {
  const user = useState<any>("user", () => null);

  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
  });

  const refreshToken = useState<string | null>("refreshToken", () => null);

  if (import.meta.client) {
    refreshToken.value = localStorage.getItem("refreshToken");
  }

  const langCookie = useCookie<string>("i18n_redirected");
  const { apiAuthUrl } = useRuntimeConfig().public;

  // login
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

      if (import.meta.client) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Login failed",
      };
    }
  };

  // logout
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

      accessToken.value = null;
      refreshToken.value = null;
      user.value = null;

      if (import.meta.client) {
        localStorage.removeItem("refreshToken");
      }

      return { success: true, message: "Logged out successfully" };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Logout failed",
      };
    }
  };

  const refreshUserToken = async () => {
    try {
      const data = await $fetch<RefreshAndAccessToken>(
        `${apiAuthUrl}/refresh-token`,
        {
          method: "POST",
          body: {
            refreshToken: refreshToken.value,
          },
        },
      );

      if (!data) return { success: false };

      accessToken.value = data.accessToken;
      refreshToken.value = data.refreshToken;

      if (import.meta.client) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }

      return { success: true, user: user.value };
    } catch (error) {
      return { success: false };
    }
  };

  // getProfile
  const getProfile = async () => {
    const { data, error, pending } = await useFetch<User>(
      `${apiAuthUrl}/profile`,
      {
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
        key: `profile-${Date.now()}`,
        cache: "no-store",
      },
    );

    if (error.value || !data.value) {
      return { success: false };
    }

    user.value = data.value;

    return { success: true, user: user.value, pending: pending.value };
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
