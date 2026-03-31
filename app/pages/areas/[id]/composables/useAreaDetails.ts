export const useAreaDetails = () => {
  const route = useRoute();
  const router = useRouter();
  const areaId = route.params.id as string;
  const { t } = useI18n();

  // Extract ALL necessary functions from the other composables
  const {
    getAreaById,
    getAreaDepartments,
    getAreaReportsCount,
    getAreaManagersCount,
    getAreaDepartmentsCount,
    editAreaById,
    deleteAreaById,
    updateAreaStatus,
    updateDepartmentStatus,
  } = useAdminAreas();

  const { assignAreaToManager, unassignAreaFromManager } = useAdminManager();
  const {
    getDepartmentsList,
    assignDepartmentToArea,
    unassignDepartmentFromArea,
  } = useAdminDepartment();
  const { getUsers } = useAdminUsers();

  // --- Shared State ---
  const isLoading = ref(true);
  const errorMessage = ref<string | null>(null);
  const snackbar = ref({
    show: false,
    message: "",
    color: "success",
  });

  const area = ref<any>(null);
  const departments = ref<any[]>([]);
  const stats = ref({
    reports: 0,
    managers: 0,
    departments: 0,
  });

  // --- Helpers ---
  const showMessage = (msg: string, color: "success" | "error" = "success") => {
    snackbar.value.message = msg;
    snackbar.value.color = color;
    snackbar.value.show = true;
  };

  // --- Status Logic ---
  const statusColorMap: Record<string, string> = {
    ACTIVE: "bg-emerald-100 text-emerald-700 border-emerald-200",
    INACTIVE: "bg-red-100 text-red-700 border-red-200",
    PLANNED: "bg-sky-100 text-sky-700 border-sky-200",
    MAINTENANCE: "bg-amber-100 text-amber-700 border-amber-200",
  };

  const availableAreaStatuses = [
    "Active",
    "Inactive",
    "Planned",
    "Maintenance",
  ];

  const statusOptions = computed(() =>
    availableAreaStatuses.map((status) => ({
      title: t(`areas.index.filters.${status.toLowerCase()}`),
      value: status,
    })),
  );

  const currentStatusClass = computed(() => {
    const status = area.value?.status?.toUpperCase() || "PLANNED";
    return (
      statusColorMap[status] || "bg-gray-100 text-gray-700 border-gray-200"
    );
  });

  const changeAreaStatus = async (newStatus: string) => {
    const res = await updateAreaStatus(areaId, { status: newStatus });
    if (res.success) {
      area.value.status = newStatus;
      showMessage(res.data.value, "success");
    } else {
      showMessage(res.err, "error");
    }
  };

  // --- Fetch Data ---
  const fetchAllData = async () => {
    isLoading.value = true;
    errorMessage.value = null;

    const areaRes = await getAreaById(areaId);
    if (!areaRes.success || !areaRes.area) {
      errorMessage.value =
        "We couldn't load the details for this area. It might not exist.";
      isLoading.value = false;
      return;
    }
    area.value = areaRes.area;

    const [deptRes, reportsRes, managersRes, deptCountRes] = await Promise.all([
      getAreaDepartments(areaId, 1, 100),
      getAreaReportsCount(areaId),
      getAreaManagersCount(areaId),
      getAreaDepartmentsCount(areaId),
    ]);

    if (deptRes.success) departments.value = deptRes.departments || [];
    if (reportsRes.success) stats.value.reports = reportsRes.count || 0;
    if (managersRes.success) stats.value.managers = managersRes.count || 0;
    if (deptCountRes.success) stats.value.departments = deptCountRes.count || 0;

    isLoading.value = false;
  };

  // --- Area Actions ---
  const handleSaveEdit = async (formData: any) => {
    if (formData.id) {
      const updatePayload = {
        id: formData.id,
        nameEn: formData.name.en,
        nameAr: formData.name.ar,
        descriptionEn: formData.description.en,
        descriptionAr: formData.description.ar,
      };
      const response = await editAreaById(updatePayload);
      if (response.success) {
        await fetchAllData();
      }
    }
  };

  const isEditModalOpen = ref(false);
  const isDeleteModalOpen = ref(false);
  const isDeleting = ref(false);

  const promptDeleteArea = () => {
    isDeleteModalOpen.value = true;
  };

  const executeDeleteArea = async () => {
    isDeleting.value = true;
    const res = await deleteAreaById(areaId);

    if (res.success) {
      router.push("/areas");
    } else {
      showMessage(res.err, "error");
      isDeleting.value = false;
      isDeleteModalOpen.value = false;
    }
  };

  const toggleDepartmentStatus = async (dept: any) => {
    const newStatus = dept.status === "Active" ? "Inactive" : "Active";
    const res = await updateDepartmentStatus(areaId, dept.departmentId, {
      status: newStatus,
    });

    if (res.success) {
      dept.status = newStatus;
      showMessage(res.data.value, "success");
    } else {
      showMessage(res.err, "error");
    }
  };

  // --- Manager Assignment Logic ---
  const isManagerModalOpen = ref(false);
  const isAssigningManager = ref(false);
  const isUnassigningManager = ref(false);
  const managerSearchQuery = ref("");
  const availableManagers = ref<any[]>([]);
  const isFetchingManagers = ref(false);

  const filteredManagers = computed(() => {
    if (!managerSearchQuery.value) return availableManagers.value;
    return availableManagers.value.filter(
      (m) =>
        m.fullName
          ?.toLowerCase()
          .includes(managerSearchQuery.value.toLowerCase()) ||
        m.email?.toLowerCase().includes(managerSearchQuery.value.toLowerCase()),
    );
  });

  const openManagerModal = async () => {
    isManagerModalOpen.value = true;
    managerSearchQuery.value = "";
    isFetchingManagers.value = true;

    try {
      const res = await getUsers({ role: "manager" });
      if (res.success && res.users) {
        availableManagers.value = res.users.map((u: any) => ({
          id: u.userId,
          fullName: u.fullName,
          email: u.email,
        }));
      } else {
        availableManagers.value = [];
      }
    } catch (error) {
      availableManagers.value = [];
    } finally {
      isFetchingManagers.value = false;
    }
  };

  const executeAssignManager = async (manager: any) => {
    isAssigningManager.value = true;
    const res = await assignAreaToManager(manager.id, areaId);

    if (res.success) {
      area.value.managerId = manager.id;
      area.value.managerName = manager.fullName;
      isManagerModalOpen.value = false;
      showMessage(res.data, "success");
    } else {
      showMessage(res.err, "error");
    }
    isAssigningManager.value = false;
  };

  const executeUnassignManager = async () => {
    if (!area.value.managerId) return;
    isUnassigningManager.value = true;
    const res = await unassignAreaFromManager(area.value.managerId, areaId);

    if (res.success) {
      area.value.managerId = null;
      area.value.managerName = null;
      showMessage(res.data, "success");
    } else {
      showMessage(res.err, "error");
    }
    isUnassigningManager.value = false;
  };

  // --- Department Assignment Logic ---
  const isDeptModalOpen = ref(false);
  const isAssigningDept = ref(false);
  const unassigningDeptId = ref<string | number | null>(null);
  const deptSearchQuery = ref("");
  const availableDepartments = ref<any[]>([]);
  const isFetchingDepts = ref(false);

  const filteredDepartments = computed(() => {
    const currentDeptIds = departments.value.map((d) => d.departmentId);
    let filtered = availableDepartments.value.filter(
      (d) => !currentDeptIds.includes(d.id),
    );

    if (deptSearchQuery.value) {
      filtered = filtered.filter((d) =>
        d.name?.toLowerCase().includes(deptSearchQuery.value.toLowerCase()),
      );
    }
    return filtered;
  });

  const openAssignDeptModal = async () => {
    isDeptModalOpen.value = true;
    deptSearchQuery.value = "";
    isFetchingDepts.value = true;

    try {
      const res: any = await getDepartmentsList();
      if (res) {
        availableDepartments.value = res.data;
      }
    } catch (error) {
      console.error("Error fetching departments:", error);
    } finally {
      isFetchingDepts.value = false;
    }
  };

  const executeAssignDepartment = async (dept: any) => {
    isAssigningDept.value = true;
    const res = await assignDepartmentToArea({
      departmentId: dept.id,
      areaId: Number(areaId),
    });

    if (res.success) {
      isDeptModalOpen.value = false;
      await fetchAllData();
    } else {
      showMessage(res.err as any, "error");
    }
    isAssigningDept.value = false;
  };

  const executeUnassignDepartment = async (deptId: string | number) => {
    unassigningDeptId.value = deptId;
    const res = await unassignDepartmentFromArea({
      departmentId: deptId,
      areaId,
    });

    if (res.success) {
      await fetchAllData();
      showMessage(res.data as any, "success");
    } else {
      showMessage(res.err as any, "error");
    }
    unassigningDeptId.value = null;
  };

  // --- Lifecycle Hooks ---
  onMounted(() => {
    fetchAllData();
  });

  // Return everything to the component
  return {
    areaId,
    isLoading,
    errorMessage,
    snackbar,
    showMessage,
    area,
    departments,
    stats,

    // Status
    statusOptions,
    currentStatusClass,
    changeAreaStatus,

    // Area Actions
    handleSaveEdit,
    isEditModalOpen,
    isDeleteModalOpen,
    isDeleting,
    promptDeleteArea,
    executeDeleteArea,
    toggleDepartmentStatus,

    // Managers
    isManagerModalOpen,
    isAssigningManager,
    isUnassigningManager,
    managerSearchQuery,
    availableManagers,
    isFetchingManagers,
    filteredManagers,
    openManagerModal,
    executeAssignManager,
    executeUnassignManager,

    // Departments
    isDeptModalOpen,
    isAssigningDept,
    unassigningDeptId,
    deptSearchQuery,
    availableDepartments,
    isFetchingDepts,
    filteredDepartments,
    openAssignDeptModal,
    executeAssignDepartment,
    executeUnassignDepartment,
  };
};
