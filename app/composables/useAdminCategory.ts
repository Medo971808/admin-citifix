export interface CreateCategory {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  departmentId: number;
}

export interface EditCategoryById {
  id: string | number;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  departmentId: number;
}

// Added interface for status update
interface UpdateCategoryStatus {
  id: string | number;
  status: "Active" | "Inactive" | string;
}

interface GetAllCategories {
  items: object;
  totalCount: number;
  totalPages: number;
}

export const useAdminCategory = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", { secure: true });
  const langCookie = useCookie<string>("i18n_redirected");
  
  const { apiAdminCategories } = useRuntimeConfig().public;
  const getHeaders = () => {
    return {
      "Authorization": `Bearer ${accessToken.value}`,
      "Accept-Language": langCookie.value || "en",
    };
  };

  const createCategory = async (payload: CreateCategory) => {
    try {
      const data = await $fetch(apiAdminCategories, {
        method: "POST",
        headers: getHeaders(),
        body: payload,
      });
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error
      return { success: false, err: backendMessage };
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
    try {
      const data = await $fetch<GetAllCategories>(apiAdminCategories, {
        method: "GET",
        query: {
          status: params.status,
          searchQuery: params.searchQuery,
          Page: params.page || 1,
          PageSize: params.pageSize || 50,
        },
        headers: getHeaders(),
      });

      return {
        success: true,
        categories: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (err: any) {
      const backendMessage = err.data?.error
      return { success: false, err: backendMessage };
    }
  };

  const getCategoryById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminCategories}/${id}`, {
        method: "GET",
        headers: getHeaders(),
      });

      return { success: true, category: data };
    } catch (err: any) {
      const backendMessage = err.data?.error
      return { success: false, err: backendMessage };
    }
  };

  const deleteCategoryById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminCategories}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error
      return { success: false, err: backendMessage };
    }
  };

  const editCategoryById = async (inputs: EditCategoryById) => {
    try {
      const { id, ...body } = inputs;
      const data = await $fetch(`${apiAdminCategories}/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: body,
      });

      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error
      return { success: false, err: backendMessage };
    }
  };

  const updateCategoryStatus = async (inputs: UpdateCategoryStatus) => {
    try {
      const data = await $fetch(`${apiAdminCategories}/${inputs.id}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: {
          status: inputs.status,
        },
      });

      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error
      return { success: false, err: backendMessage };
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