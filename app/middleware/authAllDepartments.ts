export default defineNuxtRouteMiddleware(async () => {
  const { accessToken } = useAuth();
  const { getAllDepartments } = useAdminDepartment();

  if (!accessToken.value) {
    return navigateTo("/login");
  }

  try {
    const res = (await getAllDepartments()) as any;

    const departmentsStore = useState<any>("departmentsItems", () => []);
    departmentsStore.value = res.departments.items;
  } catch (err) {
    console.error("Failed to fetch departments in middleware", err);
    return navigateTo("/login");
  }
});
