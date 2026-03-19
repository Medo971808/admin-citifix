interface CreateCategory {
  name: string;
  description: string;
  departmentId: number;
}

interface EditCategoryById {
  id: string | number;
  name: string;
  description: string;
  departmentId: number;
}

// Added interface for status update
interface UpdateCategoryStatus {
  id: string | number;
  status: "Active" | "Inactive" | string; // Adjust the literal types if you have other statuses
}

interface GetAllCategories {
  items: object;
  totalCount: number;
  totalPages: number;
}

export const useAdminCategory = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
    // sameSite: 'lax',
  });
  const { apiAdminCategories } = useRuntimeConfig().public;

  const createCategory = async (payload: CreateCategory) => {
    try {
      const data = await $fetch(apiAdminCategories, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: {
          name: payload.name,
          description: payload.description,
          departmentId: payload.departmentId,
        },
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  const getAllCategories = async (
    params: {
      page?: number;
      pageSize?: number;
      status?: string;
      searchQuery?: string;
    } = {},
  ) => {
    // Set default pagination values if not provided
    const Page = params.page || 1;
    const PageSize = params.pageSize || 50;

    try {
      const data = await $fetch<GetAllCategories>(apiAdminCategories, {
        method: "GET",
        query: {
          status: params.status,
          searchQuery: params.searchQuery,
          Page,
          PageSize,
        },
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return {
        success: true,
        categories: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (err) {
      return { success: false, err };
    }
  };

  const getCategoryById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminCategories}/${id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, category: data };
    } catch (err) {
      return { success: false, err };
    }
  };

  const deleteCategoryById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminCategories}/${id}`, {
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

  const editCategoryById = async (inputs: EditCategoryById) => {
    try {
      const data = await $fetch(`${apiAdminCategories}/${inputs.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: {
          name: inputs.name,
          description: inputs.description,
          departmentId: inputs.departmentId,
        },
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // --- NEW METHOD: Update Status ---
  const updateCategoryStatus = async (inputs: UpdateCategoryStatus) => {
    try {
      const data = await $fetch(`${apiAdminCategories}/${inputs.id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: {
          status: inputs.status,
        },
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  return {
    createCategory,
    getAllCategories,
    getCategoryById,
    deleteCategoryById,
    editCategoryById,
    updateCategoryStatus,
  };
};
