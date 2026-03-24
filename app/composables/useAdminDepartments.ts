interface CreateDepartment {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

interface EditDepartmentById {
  id: string | number;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

interface getAllDepartments {
  items: object;
  totalCount: number;
  totalPages: number;
}

interface UpdateDepartmentStatus {
  id: string | number;
  status: "Active" | "Inactive" | string;
}

interface DepartmentAreaPayload {
  departmentId: string | number;
  areaId: string | number;
}

export const useAdminDepartment = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
  });

  // جلب كوكي اللغة
  const langCookie = useCookie<string>("i18n_redirected");

  const { apiAdminDepartments } = useRuntimeConfig().public;

  // جعل الهيدرز ديناميكية لجلب أحدث قيم من الكوكيز عند كل طلب
  const getHeaders = () => ({
    Authorization: `Bearer ${accessToken.value}`,
    "Accept-Language": langCookie.value || "en",
  });

  const createDepartment = async (payload: CreateDepartment) => {
    try {
      return await $fetch(apiAdminDepartments, {
        method: "POST",
        headers: getHeaders(),
        body: payload,
      });
    } catch (error) {
      throw error;
    }
  };

  const getAllDepartments = async (
    params: {
      status?: string;
      searchQuery?: string;
      page?: number;
      pageSize?: number;
    } = {},
  ) => {
    const Page = params.page || 1;
    const PageSize = params.pageSize || 50;

    try {
      const data = await $fetch<getAllDepartments>(apiAdminDepartments, {
        method: "GET",
        query: {
          status: params.status,
          searchQuery: params.searchQuery,
          Page,
          PageSize,
        },
        headers: getHeaders(),
      });

      return {
        success: true,
        departments: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const getDepartmentById = async (id: string | number) => {
    return await $fetch(`${apiAdminDepartments}/${id}`, {
      method: "GET",
      headers: getHeaders(),
    });
  };

  const deleteDepartmentById = async (id: string | number) => {
    return await $fetch(`${apiAdminDepartments}/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
  };

  const editDepartmentById = async (inputs: EditDepartmentById) => {
    const data = await $fetch(`${apiAdminDepartments}/${inputs.id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: {
        NameEn: inputs.nameEn,
        NameAr: inputs.nameAr,
        DescriptionEn: inputs.descriptionEn,
        DescriptionAr: inputs.descriptionAr,
      },
    });

    return data;
  };

  const getDepartmentsList = async () => {
    const data = await $fetch(`${apiAdminDepartments}/list`, {
      method: "GET",
      headers: getHeaders(),
    });

    return { success: true, data };
  };

  const updateDepartmentStatus = async (inputs: UpdateDepartmentStatus) => {
    try {
      const data = await $fetch(`${apiAdminDepartments}/${inputs.id}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: {
          status: inputs.status,
        },
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  const assignDepartmentToArea = async (payload: DepartmentAreaPayload) => {
    try {
      const data = await $fetch(
        `${apiAdminDepartments}/${payload.departmentId}/assign-area/${payload.areaId}`,
        {
          method: "POST",
          headers: getHeaders(),
          body: {
            departmentId: payload.departmentId,
            areaId: payload.areaId,
          },
        },
      );

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  const unassignDepartmentFromArea = async (payload: DepartmentAreaPayload) => {
    try {
      const data = await $fetch(
        `${apiAdminDepartments}/${payload.departmentId}/unassign-area/${payload.areaId}`,
        {
          method: "POST",
          headers: getHeaders(),
        },
      );

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  return {
    createDepartment,
    getAllDepartments,
    getDepartmentById,
    deleteDepartmentById,
    editDepartmentById,
    getDepartmentsList,
    updateDepartmentStatus,
    assignDepartmentToArea,
    unassignDepartmentFromArea,
  };
};
