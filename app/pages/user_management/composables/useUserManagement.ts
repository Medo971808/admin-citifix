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

  const exportToPDF = async (mode: "all" | "filtered") => {
    isExportDropdownOpen.value = false;
    isExporting.value = true;

    try {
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
            : selectedVerification.value !== null
              ? selectedVerification.value
              : undefined,
        status:
          mode === "all"
            ? undefined
            : selectedStatus.value !== null
              ? selectedStatus.value
              : undefined,
        page: 1,
        pageSize: limit,
      });

      if (!res.success || !res.users) {
        alert("Failed to fetch the complete user list for export.");
        isExporting.value = false;
        return;
      }

      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.setTextColor(5, 150, 105);
      doc.setFont("helvetica", "bold");
      doc.text(t("CitiFix User Directory"), 14, 22);

      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.setFont("helvetica", "normal");
      doc.text(
        `${t("Generated on:")} ${new Date().toLocaleDateString()}`,
        14,
        30,
      );

      doc.setFontSize(10);
      doc.setTextColor(5, 150, 105);
      let filterText =
        mode === "all"
          ? t("Filter: All Users")
          : t(`Filter: ${selectedFilters.value}`);
      if (searchQuery.value && mode !== "all") {
        filterText += ` | Search: "${searchQuery.value}"`;
      }
      doc.text(filterText, 14, 35);

      const tableColumns = [
        "Name",
        "Email",
        "Area",
        "Verification",
        "Status",
        "Role",
      ];
      const tableRows = res.users.map((u: any) => [
        u.fullName,
        u.email,
        u.address || "-",
        u.verified ? "Verified" : "Unverified",
        u.isActive !== false ? "Active" : "Inactive",
        u.role,
      ]);

      autoTable(doc, {
        head: [tableColumns],
        body: tableRows,
        startY: 42,
        theme: "grid",
        columnStyles: {
          0: { cellWidth: 40 },
          1: { cellWidth: 50 },
          2: { cellWidth: 30 },
          3: { cellWidth: 25 },
          4: { cellWidth: 22 },
          5: { cellWidth: 23 },
        },
        headStyles: {
          fillColor: [5, 150, 105],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        styles: {
          fontSize: 7.5,
          cellPadding: 4,
          textColor: [50, 50, 50],
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        didDrawPage: function (data) {
          const pageStr = "Page " + (doc.internal as any).getNumberOfPages();
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text(
            pageStr,
            (data.settings.margin as any).left,
            doc.internal.pageSize.getHeight() - 10,
          );
        },
      });

      let finalY = (doc as any).lastAutoTable.finalY + 15;
      if (finalY > doc.internal.pageSize.getHeight() - 40) doc.addPage();

      const filename =
        mode === "all"
          ? "citifix_all_users.pdf"
          : `citifix_${selectedFilters.value.toLowerCase()}.pdf`;
      doc.save(filename);
    } catch (error) {
      console.error("Failed to generate PDF", error);
      alert("There was an error generating the PDF.");
    } finally {
      isExporting.value = false;
    }
  };

  const toArabicDigits = (str: string) => {
    return String(str).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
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
    exportToPDF,
    formatRelativeTime,
    toArabicDigits,
  };
};
