export const useNotifications = () => {

  const accessToken = useCookie<string | undefined | null>("accessToken", {
    secure: true,
  });
  const langCookie = useCookie<string>("i18n_redirected");
  const unreadCount = useState<number>('unread-notifications-count', () => 0)

  const { apiAdminNotifications } = useRuntimeConfig().public;

  const getNotifications = async () => {
    try {
      const response = await $fetch(`${apiAdminNotifications}`, {
        method: "GET",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error };
    }
  };

  // 2. GET: Fetch unread count
  const getUnreadCount = async () => {
    try {
      const response = await $fetch<any>(`${apiAdminNotifications}/unread-count`, {
        method: "GET",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data: response.unreadCount };
    } catch (err: any) {
      const backendMessage = err.data?.error
      return { success: false, err: backendMessage };
    }
  };

  // 3. PUT: Mark a specific notification as read
  const markAsRead = async (id: string | number) => {
    try {
      const response = await $fetch(`${apiAdminNotifications}/${id}/read`, {
        method: "PUT",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error };
    }
  };
  const markAllAsRead = async () => {
    try {
      const response = await $fetch(`${apiAdminNotifications}/mark-all-read`, {
        method: "PUT",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error };
    }
  };

  // 4. DELETE: Delete a specific notification
  const deleteNotification = async (id: string | number) => {
    try {
      const response = await $fetch(`${apiAdminNotifications}/${id}`, {
        method: "DELETE",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error };
    }
  };

  const clearAllNotifications = async () => {
    try {
      const response = await $fetch(`${apiAdminNotifications}/clear`, {
        method: "DELETE",
        headers: {
          "Accept-Language": langCookie.value || "en",
          Authorization: `Bearer ${accessToken.value}`,
        },
      });
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error };
    }
  };

  return {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    unreadCount,
  };
};
