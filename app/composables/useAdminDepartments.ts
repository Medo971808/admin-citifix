interface CreateDepartment {
  name: string;
  description: string;
}

interface EditDepartmentById {
  id: string | number;
  name: string;
  description: string;
}

export const useAdminDepartment = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken");
  const { apiAdminDepartments } = useRuntimeConfig().public;

  const createDepartment = async (payload: CreateDepartment) => {
    const { data, error } = await useFetch(apiAdminDepartments, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: payload,
    });

    if (error.value) {
      throw error.value;
    }

    return data.value;
  };

  const getAllDepartments = async () => {
    const { data, error, refresh } = await useFetch(apiAdminDepartments, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (error.value) {
      return {
        success: false,
        err: error.value,
      };
    }

    // console.log(data.value);
    await refresh();
    return {
      success: true,
      departments: data.value,
    };
  };

  const getDepartmentById = async (id: string | number) => {
    const { data, error } = await useFetch(`${apiAdminDepartments}/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (error.value) throw error.value;

    return data.value;
  };

  const deleteDepartmentById = async (id: string | number) => {
    const { data, error } = await useFetch(`${apiAdminDepartments}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
    });

    if (error.value) throw error.value;

    return data.value;
  };

  const editDepartmentById = async ( inputs: EditDepartmentById ) => {
    const { data, error } = await useFetch(`${apiAdminDepartments}/${inputs.id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
      },
      body: {
        name: inputs.name,
        description: inputs.description,
      },
    });

    if (error.value) throw error.value;

    window.location.reload()

    return data.value;
  };

  return {
    createDepartment,
    getAllDepartments,
    getDepartmentById,
    deleteDepartmentById,
    editDepartmentById,
  };
};
