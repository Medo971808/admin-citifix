interface PaginatedReportsResponse {
  items: any[]; // Replace 'any' with your actual Report interface if you have one
  totalCount: number;
  totalPages: number;
}

export const useAdminReports = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
  });

  // Make sure to add apiAdminReports to your nuxt.config.ts runtimeConfig
  const { apiAdminReports } = useRuntimeConfig().public;

  const headers = {
    Authorization: `Bearer ${accessToken.value}`,
  };

  /**
   * GET /api/Reports
   * Retrieves a general list of reports (assuming paginated based on your other endpoints)
   */
  const getAllReports = async (
    pageNumber: number = 1,
    pageSize: number = 50,
  ) => {
    try {
      const data = await $fetch<PaginatedReportsResponse>(
        apiAdminReports as string,
        {
          method: "GET",
          query: {
            pageNumber,
            pageSize,
          },
          headers,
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

  /**
   * GET /api/Reports/{id}
   */
  const getReportById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminReports}/${id}`, {
        method: "GET",
        headers,
      });
      return { success: true, data };
    } catch (error) {
      return { success: false, err: error };
    }
  };

  /**
   * GET /api/Reports/area/{areaId}
   */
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
          headers,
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

  /**
   * GET /api/Reports/department/{departmentId}
   */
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
          headers,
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

  /**
   * GET /api/Reports/citizen/{citizenId}
   */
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
          headers,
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

  /**
   * GET /api/Reports/area/{areaId}/department/{departmentId}
   */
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
          headers,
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

  /**
   * GET /api/Reports/category/{categoryId}
   */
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
          headers,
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

  return {
    getAllReports,
    getReportById,
    getReportsByArea,
    getReportsByDepartment,
    getReportsByCitizen,
    getReportsByAreaAndDepartment,
    getReportsByCategory,
  };
};
