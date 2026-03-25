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

  const refreshToken = useCookie<string | undefined | null>("refreshToken", {
    maxAge: 60 * 60 * 24 * 7, // 7 days
    secure: true,
  });

  const langCookie = useCookie<string>("i18n_redirected");
  const { apiAuthUrl } = useRuntimeConfig().public;

  // login
  const login = async (inputs: LoginInput) => {
    const { data, error } = await useFetch<RefreshAndAccessToken>(
      `${apiAuthUrl}/login`,
      {
        method: "POST",
        body: inputs,
        headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
        },
        key: `login-${Date.now()}`,
      },
    );

    if (error.value) {
      return {
        success: false,
        message: error.value.data?.errors?.[0] || "Login failed",
      };
    }

    if (data.value?.role !== "Admin") {
      return {
        success: false,
        message:
          langCookie.value === "ar"
            ? "بريد إلكتروني أو كلمة مرور غير صالحة"
            : "Invalid email or password",
      };
    }

    accessToken.value = data.value?.accessToken;
    refreshToken.value = data.value?.refreshToken;

    return { success: true };
  };

  // logout
  const logout = async () => {
    const { data, error } = await useFetch(`${apiAuthUrl}/logout`, {
      method: "POST",
      headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
        },
      body: {
        refreshToken: refreshToken.value,
      },
      key: `logout-${Date.now()}`,
    });

    accessToken.value = null;
    refreshToken.value = null;
    user.value = null;

    if (error.value) {
      return { success: false, message: error.value.data?.errors?.[0] };
    }

    return { success: true, message: data.value };
  };

  const refreshUserToken = async () => {
    console.log(refreshToken.value)
    const { data, error } = await useFetch<RefreshAndAccessToken>(`${apiAuthUrl}/refresh-token`, {
        method: "POST",
        body: {
          refreshToken: refreshToken.value,
        },
        key: "auth-refresh-token",
      },
    );

    if (error.value || !data.value) {
      return { success: false };
    }

    accessToken.value = data.value.accessToken;
    refreshToken.value = data.value.refreshToken;

    return { success: true, user: user.value };
  };

  // getProfile
  const getProfile = async () => {
    const { data, error } = await useFetch<User>(`${apiAuthUrl}/profile`, {
      headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
        },
      key: `profile-${Date.now()}`,
      cache: "no-store",
    });

    if (error.value || !data.value) {
      return { success: false };
    }

    user.value = data.value;

    return { success: true, user: user.value };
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
