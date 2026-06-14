export const useAchievements = () => {
  const { apiAdminAchivements } = useRuntimeConfig().public;
  const baseUrl = apiAdminAchivements as any
  const langCookie = useCookie<string>("i18n_redirected");
  const { accessToken } = useAuth()

  const headers = computed(() => ({
    "Accept-Language": langCookie.value || "en",
    ...(accessToken.value ? { Authorization: `Bearer ${accessToken.value}` } : {}),
  }));

  const getAllAchievements = (options = {}) => {
    const data = ref<any>(null);
    const error = ref<any>(null);
    const pending = ref(false);

    const refresh = async () => {
      pending.value = true;
      error.value = null;
      try {
        const res = await $fetch<any>(baseUrl, {
          method: "GET",
          headers: headers.value,
          ...options,
        });
        data.value = res;
      } catch (err: any) {
        error.value =
          err.data?.errors?.[0] ||
          err.message ||
          "Failed to fetch achievements";
      } finally {
        pending.value = false;
      }
    };

    refresh();
    return { data, error, pending, refresh };
  };

  const getAchievementById = (reportId: number | string, options = {}) => {
    const data = ref<any | null>(null);
    const error = ref<any>(null);
    const pending = ref(true);

    const refresh = async () => {
      pending.value = true;
      error.value = null;
      try {
        const res = await $fetch<any>(`${baseUrl}/${reportId}`, {
          method: "GET",
          headers: headers.value,
          ...options,
        });
        data.value = res;
      } catch (err: any) {
        error.value =
          err.data?.errors?.[0] ||
          err.message ||
          "Failed to fetch achievement details";
      } finally {
        pending.value = false;
      }
    };

    if (reportId) refresh();
    return { data, error, pending, refresh };
  };

  const addToTopAchievements = async (reportId: number | string) => {
    try {
      await $fetch(`${baseUrl}/${reportId}/top`, {
        method: "POST",
        headers: headers.value,
      });
      return {
        success: true,
        message: "Added to top achievements successfully.",
      };
    } catch (err: any) {
      return {
        success: false,
        message:
          err.data?.errors?.[0] ||
          err.message ||
          "Failed to add to top achievements.",
      };
    }
  };

  const removeFromTopAchievements = async (reportId: number | string) => {
    try {
      await $fetch(`${baseUrl}/${reportId}/top`, {
        method: "DELETE",
        headers: headers.value,
      });
      return {
        success: true,
        message: "Removed from top achievements successfully.",
      };
    } catch (err: any) {
      return {
        success: false,
        message:
          err.data?.errors?.[0] ||
          err.message ||
          "Failed to remove from top achievements.",
      };
    }
  };

  return {
    getAllAchievements,
    getAchievementById,
    addToTopAchievements,
    removeFromTopAchievements,
  };
};
