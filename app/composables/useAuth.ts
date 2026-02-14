interface SignupInput {
  fullName: string;
  email: string;
  password: string;
  nationalId: string;
  phoneNumber: string;
}

interface LoginInput {
    email: string,
    password: string
}

interface ForgottenPasswordInputs {
    email: string,
}

interface ResetPasswordInputs {
    email: string,
    token: string,
    newPassword: string
}

export const useAuth = () => {
  const user = useState<any>("user", () => null);
  const accessToken = useState("accessToken", () => useCookie("token"));
  const verificationEmail = useState("varifyEmail", () => '')

  const { apiAuthUrl } = useRuntimeConfig().public;

  //signup
  const signup = async (inputs: SignupInput) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/signup`, {
      method: "POST",
      body: {
        ...inputs,
        role: 'citizen',
        address: '5555',
      },
    });
    console.log(data, error);
    if (error.value) return;
    verificationEmail.value = inputs.email
  };

  //varify
  const confirmOTP = async (otp: string) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/confirm-email-login`, {
        method: 'POST',
        body: {
            email: verificationEmail.value,
            code: otp
        }
    })
    console.log(data, error)
    if (error.value) return;
    accessToken.value = data.value?.accessToken
    user.value = data.value
  }

  //login
  const login = async (inputs: LoginInput) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/login`, {
        method: 'POST',
        body: inputs
    })
    console.log(data, error)
    if (error.value) return
    accessToken.value = data.value?.accessToken
    user.value = data.value
  }

  //forgot password
  const forgotPassword = async (inputs: ForgottenPasswordInputs) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/forgot-password`, {
        method: 'POST',
        body: {
            ...inputs,
            clientUrl: 'http://localhost:3000/reset-password'
        }
    })
    console.log(data, error)
    if (error.value) return
  }

  //reset password
  const resetPassword = async (inputs: ResetPasswordInputs) => {
    const { data, error } = await useFetch(`${apiAuthUrl}/reset-password`, {
        method: 'POST',
        body: inputs
    })
    console.log(data.value, error.value)
    if (error.value) return
  }

  return { user, accessToken, signup, confirmOTP, login, forgotPassword, resetPassword };
};
