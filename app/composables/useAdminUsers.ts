export interface CreateManagerInput {
  nationalId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
}

export const useAdminUsers = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    maxAge: 59 * 60,
    secure: true
    // sameSite: 'lax',
  });
  const { apiAdminUsers } = useRuntimeConfig().public;

  const getUsers = async (role: string, page: number, pageSize: number) => {
    try {
      const data = await $fetch(`${apiAdminUsers}/${role}`, {
        method: "GET",
        query: {
          page,
          pageSize,
        },
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, users: data.items, totalCount: data.totalCount, totalPages: data.totalPages };
    } catch (err) {
      return { success: false, err };
    }
  };

  const deactivateUser = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminUsers}/${id}/deactivate`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  const reactivateUser = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminUsers}/${id}/reactivate`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  const deleteUserById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminUsers}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  return {
    getUsers,
    deactivateUser,
    reactivateUser,
    deleteUserById,
  };
};
