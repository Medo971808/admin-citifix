export interface CreateArea {
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

export interface EditAreaById {
  id: string | number;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

interface UpdateAreaBoundaries {
  areaId: string | number;
  boundaries: any;
}

interface UpdateStatus {
  status: boolean | string | number; // Adjust type based on your backend
}

interface GetAllAreas {
  items: object;
  totalCount: number;
  totalPages: number;
}

export const useAdminAreas = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
    // sameSite: 'lax',
  });

  const { apiAdminAreas } = useRuntimeConfig().public;

  // POST /api/admin/areas
  const createArea = async (payload: CreateArea) => {
    try {
      const data = await $fetch(apiAdminAreas, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: payload,
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // GET /api/admin/areas
  const getAllAreas = async (
    page: number,
    pageSize: number,
    status: string = "",
    searchQuery?: string,
  ) => {
    try {
      const data = await $fetch<GetAllAreas>(apiAdminAreas, {
        method: "GET",
        query: {
          page,
          pageSize,
          status,
          searchQuery,
        },
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return {
        success: true,
        areas: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (err) {
      return { success: false, err };
    }
  };

  // GET /api/admin/areas/{areaId}
  const getAreaById = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, area: data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // PUT /api/admin/areas/{areaId}
  const editAreaById = async (inputs: EditAreaById) => {
    try {
      const { id, ...bodyData } = inputs;
      const data = await $fetch(`${apiAdminAreas}/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: bodyData,
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // DELETE /api/admin/areas/{areaId}
  const deleteAreaById = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}`, {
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

  // GET /api/admin/areas/{areaId}/departments
  const getAreaDepartments = async (
    areaId: string | number,
    page: number,
    pageSize: number,
  ) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}/departments`, {
        method: "GET",
        query: {
          page,
          pageSize,
        },
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return {
        success: true,
        departments: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (err) {
      return { success: false, err };
    }
  };

  const getAreaDepartment = async (
    areaId: string | number,
    departmentId: string | number,
  ) => {
    try {
      const data = await $fetch(
        `${apiAdminAreas}/${areaId}/departments/${departmentId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );

      return {
        success: true,
        department: data,
      };
    } catch (err) {
      return { success: false, err };
    }
  };

  // PUT /api/admin/areas/{areaId}/boundaries
  const editAreaBoundaries = async (inputs: UpdateAreaBoundaries) => {
    try {
      const data = await $fetch(
        `${apiAdminAreas}/${inputs.areaId}/boundaries`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessToken.value}`,
          },
          body: {
            boundaries: inputs.boundaries,
          },
        },
      );

      return { success: true, data };
    } catch (err: any) {
    // السطر ده بيجيب رسالة الباك-اند، ولو مش موجودة بيحط رسالة بديلة
    const backendMessage = err.data?.error || err.data?.message || err;
    
    return { success: false, err: backendMessage };
  }
  };

  // GET /api/admin/areas/{areaId}/reports/count
  const getAreaReportsCount = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}/reports/count`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, count: data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // GET /api/admin/areas/{areaId}/managers/count
  const getAreaManagersCount = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}/managers/count`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, count: data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // GET /api/admin/areas/{areaId}/departments/count
  const getAreaDepartmentsCount = async (areaId: string | number) => {
    try {
      const data = await $fetch(
        `${apiAdminAreas}/${areaId}/departments/count`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );

      return { success: true, count: data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // PATCH /api/admin/areas/{areaId}/status
  const updateAreaStatus = async (
    areaId: string | number,
    payload: UpdateStatus,
  ) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: payload,
      });

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // PATCH /api/admin/areas/{areaId}/departments/{departmentId}/status
  const updateDepartmentStatus = async (
    areaId: string | number,
    departmentId: string | number,
    payload: UpdateStatus,
  ) => {
    try {
      const data = await $fetch(
        `${apiAdminAreas}/${areaId}/departments/${departmentId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken.value}`,
          },
          body: payload,
        },
      );

      return { success: true, data };
    } catch (err) {
      return { success: false, err };
    }
  };

  // GET /api/admin/areas/list
  const getAreasList = async () => {
    try {
      const data = await $fetch(`${apiAdminAreas}/list`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      });

      return { success: true, areas: data };
    } catch (err: any) {
      const errorMessage =
        err.data?.message ||
        err.data?.title ||
        err.message ||
        "Failed to fetch areas list.";

      return {
        success: false,
        message: errorMessage,
        err,
      };
    }
  };

  return {
    createArea,
    getAllAreas,
    getAreasList,
    getAreaById,
    editAreaById,
    deleteAreaById,
    getAreaDepartments,
    getAreaDepartment,
    editAreaBoundaries,
    getAreaReportsCount,
    getAreaManagersCount,
    getAreaDepartmentsCount,
    updateAreaStatus,
    updateDepartmentStatus,
  };
};
