import { useState, useCookie, useRuntimeConfig } from "#app";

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

  // 1. Both tokens are now reactive states instead of cookies
  const accessToken = useState<string | null>("accessToken", () => null);
  const refreshToken = useState<string | null>("refreshToken", () => null);

  // 2. Safely load from localStorage ONLY on the client
  if (import.meta.client) {
    accessToken.value = localStorage.getItem("accessToken");
    refreshToken.value = localStorage.getItem("refreshToken");
  }

  // Helper function to keep State and LocalStorage perfectly synced
  const syncTokens = (access: string | null, refresh: string | null) => {
    accessToken.value = access;
    refreshToken.value = refresh;

    if (import.meta.client) {
      if (access) localStorage.setItem("accessToken", access);
      else localStorage.removeItem("accessToken");

      if (refresh) localStorage.setItem("refreshToken", refresh);
      else localStorage.removeItem("refreshToken");
    }
  };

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

      // Use helper to update state & localStorage together
      syncTokens(data.accessToken, data.refreshToken);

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

      // Wipe tokens and user data
      syncTokens(null, null);
      user.value = null;

      return { success: true, message: "Logged out successfully" };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Logout failed",
      };
    }
  };

  // refreshUserToken
  const refreshUserToken = async () => {
    try {
      // Switched to $fetch for cleaner pure-CSR token management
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

      syncTokens(data.accessToken, data.refreshToken);

      return { success: true, user: user.value };
    } catch (error) {
      return { success: false };
    }
  };

  // getProfile
  const getProfile = async () => {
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
      user.value = null;
      return { success: false };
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
