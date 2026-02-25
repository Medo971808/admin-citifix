interface SignupInput {
  fullName: string;
  email: string;
  password: string;
  nationalId: string;
  phoneNumber: string;
  dateOfBirth: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface ForgottenPasswordInputs {
  email: string;
}

interface ResetPasswordInputs {
  email: string;
  token: string;
  newPassword: string;
}

interface RefreshAndAccessToken {
  accessToken: string;
  refreshToken: string;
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

interface EditUserProfile {
  nationalId: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  dateOfBirth: string;
}

interface ChangePassword {
  currentPassword: string;
  newPassword: string;
}

export const useAuth = () => {
  const user = useState<any>("user", () => null);
  const accessToken = useCookie<string | undefined | null>("accessToken");
  const refreshToken = useCookie<string | undefined | null>("refreshToken");
  const verificationEmail = useCookie<string | null>("varifyEmail");

  const { apiAuthUrl } = useRuntimeConfig().public;

  //signup
  const signup = async (inputs: SignupInput) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/signup`, {
      method: "POST",
      body: {
        ...inputs,
        role: "worker",
        address: "Damietta",
      },
    });

    if (error.value) {
      return {
        success: false,
        message: error.value.data.errors[0] || "Signup failed",
      };
    }

    verificationEmail.value = inputs.email;

    return {
      success: true,
    };
  };

  //varify
  const confirmOTP = async (otp: string) => {
    const { data, error } = await useFetch<RefreshAndAccessToken>(
      `${apiAuthUrl}/confirm-email-login`,
      {
        method: "POST",
        body: {
          email: verificationEmail.value,
          code: otp,
        },
      },
    );

    if (error.value) {
      return {
        success: false,
        message:
          error.value.data.errors[0] ||
          error.value.message ||
          "Verification failed",
      };
    }

    accessToken.value = data.value?.accessToken;
    refreshToken.value = data.value?.refreshToken;

    verificationEmail.value = null;

    return {
      success: true,
    };
  };

  // Resend OTP
  const resendOTP = async () => {
    const { data, error } = useFetch(`${apiAuthUrl}/send-otp`, {
      method: "POST",
      body: {
        email: verificationEmail.value,
        purpose: "Confirm Your Email",
      },
    });

    if (error.value) {
      return {
        success: false,
        message: error.value.data.errors[0],
      };
    }

    return { success: true, message: data.value };
  };

  //login
  const login = async (inputs: LoginInput) => {
    const { data, error } = await useFetch<RefreshAndAccessToken>(
      `${apiAuthUrl}/login`,
      {
        method: "POST",
        body: inputs,
      },
    );

    if (error.value) {
      if (
        error.value.data.errors[0] ===
        "Email not confirmed. Please check your email to confirm your account."
      )
        verificationEmail.value = inputs.email;

      return {
        success: false,
        message: error.value.data.errors[0],
      };
    }
    accessToken.value = data.value?.accessToken;
    refreshToken.value = data.value?.refreshToken;

    return {
      success: true,
    };
  };

  //forgot password
  const forgotPassword = async (inputs: ForgottenPasswordInputs) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/forgot-password`, {
      method: "POST",
      body: {
        ...inputs,
        clientUrl: "https://citifix.netlify.app/reset-password",
      },
    });

    if (error.value) {
      return {
        success: false,
        message: error.value.data.errors[0],
      };
    }

    return { success: true, message: data.value };
  };

  //reset password
  const resetPassword = async (inputs: ResetPasswordInputs) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/reset-password`, {
      method: "POST",
      body: inputs,
    });

    if (error.value) {
      return {
        success: false,
        message: error.value.data.errors[0],
      };
    }

    return { success: true, message: data.value };
  };

  //logout
  const logout = async () => {
    const { data, error } = await useFetch(`${apiAuthUrl}/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: {
        refreshToken: refreshToken.value,
      },
    });

    accessToken.value = null;
    refreshToken.value = null;
    user.value = null;

    if (error.value) {
      return {
        success: false,
        message: error.value.data.errors[0],
      };
    }

    return { success: true, message: data.value };
  };

  const logoutAll = async () => {
    const { data, error } = await useFetch(`${apiAuthUrl}/logout-all`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: {
        refreshToken: refreshToken.value,
      },
    });

    accessToken.value = null;
    refreshToken.value = null;
    user.value = null;

    if (error.value) {
      return {
        success: false,
        message: error.value.data.errors[0],
      };
    }

    return { success: true, message: data.value };
  };

  const refreshUserToken = async () => {
    const { data, error } = await useFetch<RefreshAndAccessToken>(
      `${apiAuthUrl}/refresh-token`,
      {
        method: "POST",
        body: {
          refreshToken: refreshToken.value,
        },
      },
    );

    if (error.value) {
      return {
        success: false,
        message: error.value.data.errors[0],
      };
    }

    refreshToken.value = data.value?.refreshToken;

    return { success: true };
  };

  const getProfile = async () => {
    const { data, error } = await useFetch<User>(`${apiAuthUrl}/profile`, {
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      key: `profile-${accessToken.value}`,
      cache: "no-store",
    });

    if (error.value || !data.value) {
      return { success: false };
    }

    user.value = data.value;
    
    return { success: true, user: user.value };
  };

  const editProfile = async (inputs: EditUserProfile) => {
    const { data, error, refresh } = await useFetch(`${apiAuthUrl}/edit`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: inputs,
      cache: "no-store",
    });

    if (error.value) {
      return { success: false, message: error.value.data.errors[0] };
    }
    user.value = data.value;

    window.location.reload()
    
    return { success: true, user: user.value };
  };

  const changePassword = async (inputs: ChangePassword) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/change-password`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: inputs,
    });

    if (error.value) {
      return { success: false, message: error.value.data.errors[0] };
    }

    window.location.reload()

    return { success: true, message: data.value };
  };

  const updateImage = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const { data, error } = await useFetch(`${apiAuthUrl}/update-image`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: formData,
      cache: "no-store",
    });

    if (error.value) {
      return {
        success: false,
        message: error.value?.data?.errors?.[0] || "Something went wrong",
      };
    }

    window.location.reload()

    return { success: true };
  };

  return {
    accessToken,
    refreshToken,
    user,
    signup,
    confirmOTP,
    resendOTP,
    login,
    forgotPassword,
    resetPassword,
    logout,
    logoutAll,
    refreshUserToken,
    getProfile,
    editProfile,
    changePassword,
    updateImage,
  };
};
