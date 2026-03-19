export interface CreateManagerInput {
  nationalId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
}

export const useAdminUsers = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
    // sameSite: 'lax',
  });
  const { apiAdminUsers } = useRuntimeConfig().public;

  const getUsers = async (params: {
    role?: string;
    searchQuery?: string;
    verified?: boolean;
    page?: number;
    pageSize?: number;
  }) => {
    try {
      const data = await $fetch<any>(`${apiAdminUsers}`, {
        method: "GET",
        query: {
          role: params.role,
          searchQuery: params.searchQuery,
          verified: params.verified,
          Page: params.page,
          PageSize: params.pageSize,
        },
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return {
        success: true,
        users: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (err) {
      return { success: false, err };
    }
  };

  // --- NEW: Get user details by ID ---
  const getUserById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminUsers}/${id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, data };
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
    getUserById,
    deactivateUser,
    reactivateUser,
    deleteUserById,
  };
};
