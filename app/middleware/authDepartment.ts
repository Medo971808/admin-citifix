export default defineNuxtRouteMiddleware(async (to) => {
  const { accessToken } = useAuth(); // your auth composable
  const { getAllDepartments } = useAdminDepartment();
  const id = to.params.id as string;

  // ❌ Check if user is logged in
  if (!accessToken.value) {
    return navigateTo("/login");
  }

  // ❌ Check if ID exists in URL
  if (!id) {
    return navigateTo("/departments");
  }

  try {
    // ✅ Fetch departments
    const res = (await getAllDepartments()) as any;
    const department = res.departments.items.find(
      (d: any) => String(d.id) === String(id),
    );

    // ❌ Department not found
    if (!department) {
      return navigateTo("/departments");
    }

    // ✅ Save department to state for page use
    const departmentStore = useState<any>("currentDepartment", () => null);
    departmentStore.value = department;
  } catch (err) {
    console.error("Department middleware failed", err);
    return navigateTo("/departments");
  }
});
