export interface CreateManagerInput {
  nationalId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
}

export const useAdminManager = () => {
  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
  });

  const langCookie = useCookie<string>("i18n_redirected");

  const { apiAdminManager } = useRuntimeConfig().public;

  const getHeaders = () => ({
    Authorization: `Bearer ${accessToken.value}`,
    "Accept-Language": langCookie.value || "en",
  });

  // 1. Create a new Manager
  const createManager = async (payload: CreateManagerInput) => {
    try {
      const data = await $fetch(`${apiAdminManager}`, {
        method: "POST",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: {
          ...payload,
          frontendBaseUrl: "https://citifix.netlify.app",
        },
      });
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Failed to create manager.",
      };
    }
  };

  // 2. Get Manager by ID
  const getManagerById = async (id: string | number) => {
    try {
      const data = await $fetch(`${apiAdminManager}/${id}`, {
        method: "GET",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, manager: data };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Failed to fetch manager details.",
      };
    }
  };

  // 3. Assign Area to Manager
  const assignAreaToManager = async (
    managerId: string | number,
    areaId: string | number,
  ) => {
    try {
      const data = await $fetch(
        `${apiAdminManager}/${managerId}/assign-area/${areaId}`,
        {
          method: "POST",
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // 4. Unassign Area from Manager
  const unassignAreaFromManager = async (
    managerId: string | number,
    areaId: string | number,
  ) => {
    try {
      const data = await $fetch(
        `${apiAdminManager}/${managerId}/unassign-area/${areaId}`,
        {
          method: "POST",
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return { success: true, data };
    } catch (err: any) {
      const backendMessage = err.data?.error;
      return { success: false, err: backendMessage };
    }
  };

  // 5. Assign Department to Manager (within an Area)
  const assignDepartmentToManager = async (
    areaId: string | number,
    managerId: string | number,
    departmentId: string | number,
  ) => {
    try {
      const data = await $fetch(
        `${apiAdminManager}/areas/${areaId}/managers/${managerId}/departments/${departmentId}`,
        {
          method: "POST",
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Failed to assign department.",
      };
    }
  };

  // 6. Unassign Department from Manager (within an Area)
  const unassignDepartmentFromManager = async (
    areaId: string | number,
    managerId: string | number,
    departmentId: string | number,
  ) => {
    try {
      const data = await $fetch(
        `${apiAdminManager}/areas/${areaId}/managers/${managerId}/departments/${departmentId}/unassign`,
        {
          method: "POST",
          headers: {
            "Accept-Language": langCookie.value || "en",
            Authorization: `Bearer ${accessToken.value}`,
          },
        },
      );
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.errors?.[0] || "Failed to unassign department.",
      };
    }
  };

  return {
    createManager,
    getManagerById,
    assignAreaToManager,
    unassignAreaFromManager,
    assignDepartmentToManager,
    unassignDepartmentFromManager,
  };
};
