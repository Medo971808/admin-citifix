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
  });

  // جلب كوكي اللغة
  const langCookie = useCookie<string>("i18n_redirected");

  const { apiAdminAreas } = useRuntimeConfig().public;

  // دالة لتوليد الهيدرز بشكل ديناميكي عند كل طلب
  const getHeaders = () => ({
    Authorization: `Bearer ${accessToken.value}`,
    "Accept-Language": langCookie.value || "en",
  });

  // POST /api/admin/areas
  const createArea = async (payload: CreateArea) => {
    try {
      const data = await $fetch(apiAdminAreas, {
        method: "POST",
        headers: getHeaders(),
        body: payload,
      });
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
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
        headers: getHeaders(),
      });

      return {
        success: true,
        areas: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // GET /api/admin/areas/{areaId}
  const getAreaById = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}`, {
        method: "GET",
        headers: getHeaders(),
      });
      return { success: true, area: data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // PUT /api/admin/areas/{areaId}
  const editAreaById = async (inputs: EditAreaById) => {
    try {
      const { id, ...bodyData } = inputs;
      const data = await $fetch(`${apiAdminAreas}/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: bodyData,
      });
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // DELETE /api/admin/areas/{areaId}
  const deleteAreaById = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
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
        query: { page, pageSize },
        headers: getHeaders(),
      });

      return {
        success: true,
        departments: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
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
          headers: getHeaders(),
        },
      );
      return { success: true, department: data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // PUT /api/admin/areas/{areaId}/boundaries
  const editAreaBoundaries = async (inputs: UpdateAreaBoundaries) => {
    try {
      const data = await $fetch(
        `${apiAdminAreas}/${inputs.areaId}/boundaries`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: {
            boundaries: inputs.boundaries,
          },
        },
      );
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error || err.data?.message || err;
      return { success: false, err: backendMessage };
    }
  };

  // GET Counts
  const getAreaReportsCount = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}/reports/count`, {
        method: "GET",
        headers: getHeaders(),
      });
      return { success: true, count: data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  const getAreaManagersCount = async (areaId: string | number) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}/managers/count`, {
        method: "GET",
        headers: getHeaders(),
      });
      return { success: true, count: data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  const getAreaDepartmentsCount = async (areaId: string | number) => {
    try {
      const data = await $fetch(
        `${apiAdminAreas}/${areaId}/departments/count`,
        {
          method: "GET",
          headers: getHeaders(),
        },
      );
      return { success: true, count: data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // PATCH Status Updates
  const updateAreaStatus = async (
    areaId: string | number,
    payload: UpdateStatus,
  ) => {
    try {
      const data = await $fetch(`${apiAdminAreas}/${areaId}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: payload,
      });
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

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
          headers: getHeaders(),
          body: payload,
        },
      );
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // GET /api/admin/areas/list
  const getAreasList = async () => {
    try {
      const data = await $fetch(`${apiAdminAreas}/list`, {
        method: "GET",
        headers: getHeaders(),
      });
      return { success: true, areas: data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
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
