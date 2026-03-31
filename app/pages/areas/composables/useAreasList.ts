export const useAreasList = () => {
  const router = useRouter();
  const { getAllAreas, getAreasList, createArea } = useAdminAreas();

  // --- UI & Snackbar State ---
  const snackbar = ref({
    show: false,
    message: "",
    color: "success",
  });

  const showMessage = (msg: string, color: "success" | "error" = "success") => {
    snackbar.value.message = msg;
    snackbar.value.color = color;
    snackbar.value.show = true;
  };

  const viewMode = ref<"grid" | "list">("grid");
  const isAreaModalOpen = ref(false);

  // --- Filter State ---
  const filters = ["All Areas", "Active", "Inactive", "Planned", "Maintenance"];
  const filterButtons = ["all", "active", "inactive", "planned", "maintenance"];
  const currentFilter = ref("All Areas");

  // --- Pagination & Data State ---
  const areas = ref<any>([]);
  const currentPage = ref(1);
  const pageSize = ref(6);
  const totalAreas = ref<any>(0);
  const totalPages = ref<any>(0);
  const loading = ref(true);

  // --- Search State ---
  const searchQuery = ref("");
  const isSearchDropdownOpen = ref(false);
  const allAreasNames = ref<any>([]);

  const searchSuggestions = computed(() => {
    if (!searchQuery.value) return allAreasNames.value.slice(0, 5);

    return allAreasNames.value
      .filter((area: any) =>
        area.name?.toLowerCase().includes(searchQuery.value.toLowerCase()),
      )
      .slice(0, 10);
  });

  // --- API Methods ---
  const fetchSearchSuggestions = async () => {
    const response = await getAreasList();
    if (response.success) {
      allAreasNames.value = response.areas;
    }
  };

  const fetchAreas = async () => {
    loading.value = true;
    const statusParam =
      currentFilter.value === "All Areas" ? "" : currentFilter.value;

    const response = await getAllAreas(
      currentPage.value,
      pageSize.value,
      statusParam,
      searchQuery.value,
    );

    if (response.success) {
      areas.value = response.areas;
      totalAreas.value = response.totalCount;
      totalPages.value = response.totalPages;
    } else {
      showMessage(`${response.err}`, "error");
    }
    loading.value = false;
  };

  const handleSaveArea = async (formData: any) => {
    // Assuming CreateArea type is globally available or imported in the actual file
    const apiPayload = {
      nameEn: formData.name.en,
      nameAr: formData.name.ar,
      descriptionEn: formData.description.en,
      descriptionAr: formData.description.ar,
    };

    const response = await createArea(apiPayload);
    if (response.success) {
      await fetchAreas();
    } else {
      showMessage(`${response.err}`, "error");
    }
  };

  // --- Search Handlers ---
  const selectSearch = (searchValue: string) => {
    searchQuery.value = searchValue;
    isSearchDropdownOpen.value = false;

    const matchedArea = allAreasNames.value.find(
      (area: any) =>
        area.name?.toLowerCase() === searchValue.toLowerCase().trim(),
    );

    if (matchedArea) {
      router.push(`/areas/${matchedArea.id}`);
    } else {
      currentPage.value = 1;
      fetchAreas();
    }
  };

  const clearSearch = () => {
    searchQuery.value = "";
    isSearchDropdownOpen.value = false;
    currentPage.value = 1;
    fetchAreas();
  };

  const handleSearchInput = () => {
    isSearchDropdownOpen.value = true;
    if (searchQuery.value.trim() === "") {
      currentPage.value = 1;
      fetchAreas();
    }
  };

  const triggerSearch = () => {
    isSearchDropdownOpen.value = false;
    currentPage.value = 1;
    fetchAreas();
  };

  // --- Watchers & Lifecycle ---
  watch(currentFilter, () => {
    currentPage.value = 1;
    fetchAreas();
  });

  onMounted(() => {
    fetchAreas();
    fetchSearchSuggestions();
  });

  // Return everything needed by the template
  return {
    // UI State
    snackbar,
    showMessage,
    viewMode,
    isAreaModalOpen,

    // Filters
    filters,
    filterButtons,
    currentFilter,

    // Data & Pagination
    areas,
    currentPage,
    pageSize,
    totalAreas,
    totalPages,
    loading,

    // Search
    searchQuery,
    isSearchDropdownOpen,
    searchSuggestions,

    // Methods
    fetchAreas,
    handleSaveArea,
    selectSearch,
    clearSearch,
    handleSearchInput,
    triggerSearch,
  };
};
