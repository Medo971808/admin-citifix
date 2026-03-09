// middleware/auth-category.ts
export default defineNuxtRouteMiddleware(async (to) => {
  const { accessToken } = useAuth(); // your auth composable
  const { getCategoryById } = useAdminCategory(); // use direct fetch
  const { getAllDepartments } = useAdminDepartment();
  const id = to.params.id as string;

  if (!accessToken.value) {
    return navigateTo("/login");
  }

  if (!id) {
    return navigateTo("/categories");
  }

  try {
    // ✅ Fetch category directly by ID
    const category = await getCategoryById(id);

    if (!category) {
      return navigateTo("/categories");
    }

    const categoryStore = useState<any>("currentCategory", () => null);
    const departmentsStore = useState<any>("departmentsItems", () => []);
    const departmentStore = useState<any>("currentDepartment", () => null);

    categoryStore.value = category;

    // Fetch department (still using getAllDepartments here)
    const deptRes = (await getAllDepartments()) as any;

    const department = deptRes.departments.items.find(
      (d: any) => String(d.id) === String(id),
    );

    if (!department) {
      return navigateTo("/departments");
    }

    departmentsStore.value = deptRes.departments.items;

    departmentStore.value = department;
  } catch (err) {
    console.error("Category middleware failed", err);
    return navigateTo("/categories");
  }
});
