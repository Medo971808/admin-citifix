interface PaginatedReportsResponse {
  items: any[];
  totalCount: number;
  totalPages: number;
}

export const useAdminReports = () => {
  const { accessToken } = useAuth();

  const langCookie = useCookie<string>("i18n_redirected");

  const { apiAdminReports } = useRuntimeConfig().public;

  const { apiUrl } = useRuntimeConfig().public;
  const baseUrl = apiUrl;

  const getAllReports = async (
    params: {
      page?: number;
      pageSize?: number;
      status?: string;
      searchQuery?: string;
      departmentName?: string;
      categoryName?: string;
      areaName?: string;
    } = {},
  ) => {
    const Page = params.page || 1;
    const PageSize = params.pageSize || 50;

    try {
      const data = await $fetch<PaginatedReportsResponse>(
        apiAdminReports as string,
        {
          method: "GET",
          query: {
            Page,
            PageSize,
            status: params.status,
            searchQuery: params.searchQuery,
            departmentName: params.departmentName,
            categoryName: params.categoryName,
            areaName: params.areaName,
          },
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return {
        success: true,
        reports: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const getReportById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminReports}/${id}`, {
        method: "GET",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const getReportsByArea = async (
    areaId: number,
    pageNumber: number = 1,
    pageSize: number = 50,
  ) => {
    try {
      const data = await $fetch<PaginatedReportsResponse>(
        `${apiAdminReports}/area/${areaId}`,
        {
          method: "GET",
          query: {
            pageNumber,
            pageSize,
          },
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return {
        success: true,
        reports: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const getReportsByDepartment = async (
    departmentId: number,
    pageNumber: number = 1,
    pageSize: number = 50,
  ) => {
    try {
      const data = await $fetch<PaginatedReportsResponse>(
        `${apiAdminReports}/department/${departmentId}`,
        {
          method: "GET",
          query: {
            pageNumber,
            pageSize,
          },
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return {
        success: true,
        reports: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const getReportsByCitizen = async (
    citizenId: number,
    pageNumber: number = 1,
    pageSize: number = 50,
  ) => {
    try {
      const data = await $fetch<PaginatedReportsResponse>(
        `${apiAdminReports}/citizen/${citizenId}`,
        {
          method: "GET",
          query: {
            pageNumber,
            pageSize,
          },
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return {
        success: true,
        reports: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const getReportsByAreaAndDepartment = async (
    areaId: number,
    departmentId: number,
    pageNumber: number = 1,
    pageSize: number = 50,
  ) => {
    try {
      const data = await $fetch<PaginatedReportsResponse>(
        `${apiAdminReports}/area/${areaId}/department/${departmentId}`,
        {
          method: "GET",
          query: {
            pageNumber,
            pageSize,
          },
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return {
        success: true,
        reports: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const getReportsByCategory = async (
    categoryId: number,
    pageNumber: number = 1,
    pageSize: number = 50,
  ) => {
    try {
      const data = await $fetch<PaginatedReportsResponse>(
        `${apiAdminReports}/category/${categoryId}`,
        {
          method: "GET",
          query: {
            pageNumber,
            pageSize,
          },
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return {
        success: true,
        reports: data.items,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
      };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  const deleteReport = async (reportId: number | string) => {
    try {
      const data = await $fetch(`${baseUrl}/Reports/${reportId}`, {
        method: "DELETE",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        message:
          error.data?.errors?.[0] || error.message || "Failed to delete report",
      };
    }
  };

  return {
    getAllReports,
    getReportById,
    getReportsByArea,
    getReportsByDepartment,
    getReportsByCitizen,
    getReportsByAreaAndDepartment,
    getReportsByCategory,
    deleteReport,
  };
};
