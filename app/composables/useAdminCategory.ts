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

export const useAdminCategory = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken");
  const { apiAdminCategories } = useRuntimeConfig().public;

  const createCategory = async (payload: CreateCategory) => {
    const { data, error } = await useFetch(apiAdminCategories, {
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

    if (error.value) throw error.value;

    return data.value;
  };

  const getAllCategories = async () => {
    const { data, error } = await useFetch(apiAdminCategories, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (error.value) {
      return { success: false, err: error.value };
    }

    return {
      success: true,
      categories: data.value,
    };
  };

  const getCategoryById = async (id: string | number) => {
    const { data, error } = await useFetch(`${apiAdminCategories}/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (error.value) throw error.value;

    return data.value;
  };

  const deleteCategoryById = async (id: string | number) => {
    const { data, error } = await useFetch(`${apiAdminCategories}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (error.value) throw error.value;

    return data.value;
  };

  const editCategoryById = async (inputs: EditCategoryById) => {
    const { data, error } = await useFetch(
      `${apiAdminCategories}/${inputs.id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: {
          name: inputs.name,
          description: inputs.description,
          departmentId: inputs.departmentId,
        },
      },
    );

    if (error.value) throw error.value;

    return data.value;
  };

  return {
    createCategory,
    getAllCategories,
    getCategoryById,
    deleteCategoryById,
    editCategoryById,
  };
};
