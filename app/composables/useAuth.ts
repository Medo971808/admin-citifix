interface SignupInput {
  fullName: string;
  email: string;
  password: string;
  nationalId: string;
  phoneNumber: string;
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

export const useAuth = () => {
  const user = useState<any>("user", () => null);
  const accessToken = useCookie<string | null>("accessToken");
  const refreshToken = useCookie<string | null>("refreshToken");
  const verificationEmail = useState("varifyEmail", () => "");

  const { apiAuthUrl } = useRuntimeConfig().public;

  //signup
  const signup = async (inputs: SignupInput) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/signup`, {
      method: "POST",
      body: {
        ...inputs,
        role: "citizen",
        address: "5555",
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
    const { data, error } = await useFetch(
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
    user.value = data.value;

    return {
      success: true,
    };
  };

  //login
  const login = async (inputs: LoginInput) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/login`, {
      method: "POST",
      body: inputs,
    });

    if (error.value) {
      if (
        error.value.data.errors[0] ===
        "Email not confirmed. Please check your email to confirm your account."
      )
        verificationEmail.value = inputs.email;

      return {
        success: false,
        message: error.value.data.errors[0] || "Login failed",
      };
    }
    accessToken.value = data.value?.accessToken;
    refreshToken.value = data.value?.refreshToken;

    user.value = data.value;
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
        message: error.value.data.errors[0] || "Signup failed",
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
        message: error.value.data.errors[0] || "Signup failed",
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
      console.log("Logout failed:", error.value);
      return;
    }
  };

  return {
    user,
    accessToken,
    signup,
    confirmOTP,
    login,
    forgotPassword,
    resetPassword,
    logout,
  };
};
