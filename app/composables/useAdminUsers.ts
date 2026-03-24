export const useAdminUsers = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
  });

  // جلب كوكي اللغة
  const langCookie = useCookie<string>("i18n_redirected");

  const { apiAdminUsers } = useRuntimeConfig().public;

  // دالة لجلب الهيدرز بشكل ديناميكي
  const getHeaders = () => ({
    Authorization: `Bearer ${accessToken.value}`,
    "Accept-Language": langCookie.value || "en",
  });

  const getUsers = async (params: {
    role?: string;
    searchQuery?: string;
    verified?: boolean;
    page?: number;
    pageSize?: number;
    status?: string;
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
          status: params.status,
        },
        headers: getHeaders(),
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
        headers: getHeaders(),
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
        headers: getHeaders(),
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
        headers: getHeaders(),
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
        headers: getHeaders(),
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
