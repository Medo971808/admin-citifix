interface CreateManagerInput {
  nationalId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
}

export const useAdminManager = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    maxAge: 59 * 60,
    secure: true,
    // sameSite: 'lax',
  });

  const { apiAdminManager } = useRuntimeConfig().public;

  const createManager = async (payload: CreateManagerInput) => {
    const { data, error } = await useFetch(
      `${apiAdminManager}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: {
          ...payload,
          frontendBaseUrl: "https://citifix.netlify.app",
        },
      },
    );

    if (error.value) {
      return {
        success: false,
        message: error.value.data?.errors?.[0] || "Failed to create manager.",
      };
    }

    return { success: true, data: data.value };
  };

  return {
    createManager,
  }
};
