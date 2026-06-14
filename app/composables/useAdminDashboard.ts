export interface AdminDashboardStats {
  totalUsers: number;
  totalUsersChangePercent: number;
  activeReports: number;
  newReportsToday: number;
  pendingReports: number;
}

export interface RecentReport {
  id: number;
  title: string;
  areaName: string;
  categoryName: string;
  departmentName: string;
  status: string;
  citizenName: string;
  workerName: string | null;
  createdAt: string;
  imagesUrls: string[];
  videosUrls: string[];
  latitude: number;
  longitude: number;
}

export interface AdminDashboardData {
  totalManagers: number;
  totalAreas: number;
  totalReports: number;
  todayResolvedReports: number;
  recentReports: RecentReport[];
}

export interface AdminAchievement {
  reportId: number;
  title: string;
  areaName: string;
  categoryName: string;
  departmentName: string;
  workerId: number;
  workerName: string;
  resolvedAt: string;
  completedAt: string;
  completionNote: string;
  completionImageUrls: string[];
}

export const useAdminDashboard = () => {
  const { apiAdminDashboard } = useRuntimeConfig().public;
  const langCookie = useCookie<string>("i18n_redirected");
  const token = useCookie<string>("citifix-access");

  const headers = computed(() => ({
    "Accept-Language": langCookie.value || "en",
    ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
  }));

  const baseUrl = apiAdminDashboard;

  const getDashboardStats = (options = {}) => {
    const data = ref<AdminDashboardStats | null>(null);
    const error = ref<any>(null);
    const pending = ref(true);

    const refresh = async () => {
      pending.value = true;
      error.value = null;
      try {
        const res = await $fetch<AdminDashboardStats>(`${baseUrl}/stats`, {
          method: "GET",
          headers: headers.value,
          ...options,
        });
        data.value = res;
      } catch (err: any) {
        error.value =
          err.data?.errors?.[0] ||
          err.data?.error ||
          err.message ||
          "Failed to fetch dashboard statistics";
      } finally {
        pending.value = false;
      }
    };

    refresh();
    return { data, error, pending, refresh };
  };

  const getDashboardData = (options = {}) => {
    const data = ref<AdminDashboardData | null>(null);
    const error = ref<any>(null);
    const pending = ref(true);

    const refresh = async () => {
      pending.value = true;
      error.value = null;
      try {
        const res = await $fetch<AdminDashboardData>(`${baseUrl}/data`, {
          method: "GET",
          headers: headers.value,
          ...options,
        });
        data.value = res;
      } catch (err: any) {
        error.value =
          err.data?.errors?.[0] ||
          err.data?.error ||
          err.message ||
          "Failed to fetch dashboard data";
      } finally {
        pending.value = false;
      }
    };

    refresh();
    return { data, error, pending, refresh };
  };

  const getTopAchievements = (options = {}) => {
    const data = ref<AdminAchievement[] | null>(null);
    const error = ref<any>(null);
    const pending = ref(true);

    const refresh = async () => {
      pending.value = true;
      error.value = null;
      try {
        const res = await $fetch<AdminAchievement[]>(
          `${baseUrl}/achievements`,
          {
            method: "GET",
            headers: headers.value,
            ...options,
          },
        );
        data.value = res;
      } catch (err: any) {
        error.value =
          err.data?.errors?.[0] ||
          err.data?.error ||
          err.message ||
          "Failed to fetch top achievements";
      } finally {
        pending.value = false;
      }
    };

    refresh();
    return { data, error, pending, refresh };
  };

  return {
    getDashboardStats,
    getDashboardData,
    getTopAchievements,
  };
};
