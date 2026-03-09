export default defineNuxtRouteMiddleware(async (to) => {
  const { accessToken } = useAuth(); // your auth composable
  const { getDepartmentById } = useAdminDepartment(); // direct fetch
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
    // ✅ Fetch the department directly
    const department = await getDepartmentById(id);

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
