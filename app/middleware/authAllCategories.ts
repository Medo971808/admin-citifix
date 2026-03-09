export default defineNuxtRouteMiddleware(async () => {
  const { accessToken } = useAuth();
  const { getAllCategories } = useAdminCategory();
  const { getAllDepartments } = useAdminDepartment();

  if (!accessToken.value) {
    return navigateTo("/login");
  }

  try {
    const catRes = (await getAllCategories()) as any;
    const departmentsStore = useState<any>("departmentsItems", () => []);

    // categories
    const categoriesStore = useState<any>("categoriesItems", () => []);
    categoriesStore.value = catRes.categories.items;

    // Departments
    const deptRes = (await getAllDepartments()) as any;
    departmentsStore.value = deptRes.departments.items;

  } catch (err) {
    console.error("Failed to fetch data in middleware", err);
    return navigateTo("/login");
  }
});
