import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const useUserManagement = () => {
  const { t, locale } = useI18n();
  const { getUsers } = useAdminUsers();
  const { createManager } = useAdminManager();
  const { getCreateManagerSchema } = useValidation();

  // --- Form & Validation State ---
  const schema = computed(() => getCreateManagerSchema());
  const { handleSubmit, resetForm } = useForm({
    validationSchema: schema,
  });

  const { value: fullName, errorMessage: fullNameError } =
    useField<string>("fullName");
  const { value: email, errorMessage: emailError } = useField<string>("email");
  const { value: nationalId, errorMessage: nationalIdError } =
    useField<string>("nationalId");
  const { value: phoneNumber, errorMessage: phoneNumberError } =
    useField<string>("phoneNumber");
  const { value: address, errorMessage: addressError } =
    useField<string>("address");

  const isLoading = ref(false);
  const generalError = ref("");
  const isAddManagerOpen = ref(false);

  // --- Table & Filter State ---
  const users = ref<any[]>([]);
  const loading = ref(false);
  const selectedFilters = ref("");
  const selectedVerification = ref<boolean | null>(null);
  const selectedStatus = ref<any>(null);
  const isSidebarOpen = ref(false);

  const filterSections = computed(() => [
    {
      title: t("users.filterSections.role"),
      options: [
        { label: t("users.filterOptions.citizens"), value: "Citizen" },
        { label: t("users.filterOptions.workers"), value: "Worker" },
        { label: t("users.filterOptions.managers"), value: "Manager" },
      ],
    },
  ]);

  const hasActiveFilters = computed(() => {
    return (
      selectedFilters.value !== "" ||
      selectedVerification.value !== null ||
      selectedStatus.value !== null ||
      searchQuery.value !== ""
    );
  });

  // --- Search State ---
  const searchQuery = ref("");
  const isSearchDropdownOpen = ref(false);
  const allUsersList = ref<any[]>([]);

  const searchSuggestions = computed(() => {
    if (!searchQuery.value) {
      return allUsersList.value.slice(0, 5).map((u: any) => ({
        ...u,
        name: u.fullName,
      }));
    }
    const query = searchQuery.value.toLowerCase();
    return allUsersList.value
      .filter((user: any) => {
        const matchName = user.fullName?.toLowerCase().includes(query);
        const matchEmail = user.email?.toLowerCase().includes(query);
        return matchName || matchEmail;
      })
      .map((u: any) => ({
        ...u,
        name: u.fullName,
      }))
      .slice(0, 10);
  });

  // --- Pagination State ---
  const currentPage = ref(1);
  const pageSize = ref(5);
  const totalPages = ref(0);
  const totalCount = ref(0);

  // --- Export State ---
  const isExportDropdownOpen = ref(false);
  const isExporting = ref(false);

  // --- Methods ---
  const fetchSearchSuggestions = async () => {
    const response = await getUsers({ page: 1, pageSize: 1000 });
    if (response.success && response.users) {
      allUsersList.value = response.users;
    }
  };

  const handleSearchInput = () => {
    isSearchDropdownOpen.value = true;
  };

  const selectSearch = (query: string) => {
    searchQuery.value = query;
    isSearchDropdownOpen.value = false;
    currentPage.value = 1;
    fetchUsers();
  };

  const clearSearch = () => {
    searchQuery.value = "";
    isSearchDropdownOpen.value = false;
    currentPage.value = 1;
    fetchUsers();
  };

  const triggerSearch = () => {
    isSearchDropdownOpen.value = false;
    currentPage.value = 1;
    fetchUsers();
  };

  const clearAllFilters = () => {
    selectedFilters.value = "";
    selectedVerification.value = null;
    selectedStatus.value = null;
    searchQuery.value = "";
    currentPage.value = 1;
    fetchUsers();
  };

  const formatRelativeTime = (dateString: string | null) => {
    if (!dateString) return t("users.noActivity") || "No activity";
    const utcDateString = dateString.endsWith("Z")
      ? dateString
      : `${dateString}Z`;
    const date = new Date(utcDateString);
    const now = new Date();
    const diffInSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(locale.value, { numeric: "auto" });
    const absDiff = Math.abs(diffInSeconds);

    if (absDiff < 60) return rtf.format(diffInSeconds, "second");
    if (absDiff < 3600)
      return rtf.format(Math.round(diffInSeconds / 60), "minute");
    if (absDiff < 86400)
      return rtf.format(Math.round(diffInSeconds / 3600), "hour");
    if (absDiff < 2592000)
      return rtf.format(Math.round(diffInSeconds / 86400), "day");
    if (absDiff < 31536000)
      return rtf.format(Math.round(diffInSeconds / 2592000), "month");
    return rtf.format(Math.round(diffInSeconds / 31536000), "year");
  };

  const fetchUsers = async () => {
    loading.value = true;
    const res = await getUsers({
      role: selectedFilters.value.toLowerCase(),
      searchQuery: searchQuery.value,
      page: currentPage.value,
      verified:
        selectedVerification.value !== null
          ? selectedVerification.value
          : undefined,
      status: selectedStatus.value !== null ? selectedStatus.value : undefined,
      pageSize: pageSize.value,
    });

    if (res.success) {
      totalPages.value = res.totalPages || 0;
      totalCount.value = res.totalCount || 0;
      users.value = res.users?.map((u: any) => ({
        id: u.id,
        name: u.fullName,
        email: u.email,
        avatar: u.profileImage || `/images/users.png`,
        role: u.role,
        roleColor: "bg-gray-100 text-gray-700",
        roleIcon: false,
        Area: u.address || "-",
        dept: "-",
        isVerified: u.verified,
        isActive: u.isActive,
        statusColor: u.verified
          ? "border-emerald-200 text-emerald-700 bg-emerald-50"
          : "border-yellow-200 text-yellow-700 bg-yellow-50",
        lastActiveDate: formatRelativeTime(u.lastLogin),
      }));
    }
    loading.value = false;
  };

  const submitForm = handleSubmit(async (values) => {
    if (isLoading.value) return;
    isLoading.value = true;
    generalError.value = "";

    const payload = {
      fullName: values.fullName,
      email: values.email,
      nationalId: values.nationalId,
      phoneNumber: values.phoneNumber,
      address: values.address,
    };

    const res = await createManager(payload);

    if (res.success) {
      isAddManagerOpen.value = false;
      resetForm();
      selectedFilters.value = "Manager";
      currentPage.value = 1;
      await fetchUsers();
    } else {
      generalError.value = res.message || t("users.modal.failError");
    }
    isLoading.value = false;
  });

  const exportToExcel = async (mode: "all" | "filtered") => {
    isExportDropdownOpen.value = false;
    isExporting.value = true;

    try {
      // 1. Fetching logic
      const roleToFetch =
        mode === "all" ? "" : selectedFilters.value.toLowerCase();
      const limit =
        mode === "all"
          ? 100000
          : totalCount.value > 0
            ? totalCount.value
            : 1000;

      const res = await getUsers({
        role: roleToFetch,
        searchQuery: mode === "all" ? "" : searchQuery.value,
        verified:
          mode === "all"
            ? undefined
            : (selectedVerification.value ?? undefined),
        status:
          mode === "all" ? undefined : (selectedStatus.value ?? undefined),
        page: 1,
        pageSize: limit,
      });

      if (!res.success || !res.users) {
        alert("Failed to fetch the user list for export.");
        return;
      }

      const rows = res.users
        .map(
          (u: any) => `
      <tr>
        <td>${u.fullName || ""}</td>
        <td>${u.email || ""}</td>
        <td>${u.address || "-"}</td>
        <td>${u.verified ? "Verified" : "Unverified"}</td>
        <td>${u.isActive !== false ? "Active" : "Inactive"}</td>
        <td>${u.role || ""}</td>
      </tr>`,
        )
        .join("");

      const isRtl = locale.value === "ar";
      const tableHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8">
        <style>
          table { border-collapse: collapse; width: 100%; direction: ${isRtl ? "rtl" : "ltr"}; }
          th { background-color: #059669; color: #ffffff; font-weight: bold; padding: 10px; text-align: center; }
          td { border: 1px solid #e2e8f0; padding: 8px; text-align: ${isRtl ? "right" : "left"}; }
        </style>
      </head>
      <body>
        <table>
          <thead>
            <tr>
              <th style="width: 250px;">Name</th>
              <th style="width: 300px;">Email</th>
              <th style="width: 200px;">Area</th>
              <th style="width: 150px;">Verification</th>
              <th style="width: 150px;">Status</th>
              <th style="width: 150px;">Role</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
      </html>`;

      const blob = new Blob(["\uFEFF" + tableHtml], {
        type: "application/vnd.ms-excel",
      });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;

      const filename =
        mode === "all"
          ? "citifix_all_users.xls"
          : `citifix_${selectedFilters.value.toLowerCase()}.xls`;

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();

      // 5. Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate Excel", error);
      alert("There was an error generating the Excel file.");
    } finally {
      isExporting.value = false;
    }
  };

  // --- Watchers & Lifecycle Hooks ---
  watch([selectedFilters, selectedVerification, selectedStatus], () => {
    currentPage.value = 1;
    fetchUsers();
  });

  onMounted(() => {
    fetchUsers();
    fetchSearchSuggestions();

    const checkScreenSize = () => {
      isSidebarOpen.value = window.innerWidth >= 768;
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    // Attach the unmount cleanup directly in the composable's mounted phase
    onUnmounted(() => {
      window.removeEventListener("resize", checkScreenSize);
    });
  });

  // Return EVERYTHING that the template needs access to
  return {
    // Form & validation
    schema,
    fullName,
    fullNameError,
    email,
    emailError,
    nationalId,
    nationalIdError,
    phoneNumber,
    phoneNumberError,
    address,
    addressError,
    submitForm,
    isLoading,
    generalError,
    isAddManagerOpen,

    // Table & filters
    users,
    loading,
    selectedFilters,
    selectedVerification,
    selectedStatus,
    isSidebarOpen,
    filterSections,
    hasActiveFilters,
    clearAllFilters,
    fetchUsers,

    // Search
    searchQuery,
    isSearchDropdownOpen,
    searchSuggestions,
    handleSearchInput,
    selectSearch,
    clearSearch,
    triggerSearch,

    // Pagination
    currentPage,
    pageSize,
    totalPages,
    totalCount,

    // Export & Helpers
    isExportDropdownOpen,
    isExporting,
    exportToExcel,
    formatRelativeTime,
  };
};
