export const useAreaMap = () => {
  const route = useRoute();
  const areaId = route.params.id as string;
  const { t } = useI18n();
  const { editAreaBoundaries, getAreaById, getAreasList } = useAdminAreas();

  // --- Map & Area State ---
  const currentAreaName = ref("");
  const zoom = ref(13);
  const center = ref<[number, number]>([31.455, 31.69]);
  const polygonPoints = ref<[number, number][]>([]);
  const otherAreas = ref<any[]>([]);

  const isLoadingData = ref(true);
  const isSaving = ref(false);

  // --- Search State ---
  const searchQuery = ref("");
  const searchResults = ref<any[]>([]);
  const isSearching = ref(false);
  let searchTimeout: any = null;

  // --- Snackbar State ---
  const snackbar = ref(false);
  const snackbarText = ref("");
  const snackbarColor = ref<"success" | "error">("success");

  // --- Initialization Logic ---
  const fetchMapData = async () => {
    isLoadingData.value = true;

    // Fetch both the current area AND the full list concurrently for speed
    const [currentAreaRes, allAreasRes] = await Promise.all([
      getAreaById(areaId),
      getAreasList(),
    ]);

    if (currentAreaRes.success && currentAreaRes.area) {
      currentAreaName.value = currentAreaRes.area.name;

      // Setup Current Editable Area
      if (currentAreaRes.area.coordinates?.length > 0) {
        const sortedCoords = [...currentAreaRes.area.coordinates].sort(
          (a: any, b: any) => a.order - b.order,
        );
        polygonPoints.value = sortedCoords.map((coord: any) => [
          coord.latitude,
          coord.longitude,
        ]);

        if (polygonPoints.value.length > 0) {
          const totalPoints = polygonPoints.value.length;
          const sumLat = polygonPoints.value.reduce(
            (sum, point) => sum + point[0],
            0,
          );
          const sumLng = polygonPoints.value.reduce(
            (sum, point) => sum + point[1],
            0,
          );
          center.value = [sumLat / totalPoints, sumLng / totalPoints];
        }
      }
    }

    // Setup Background/Context Areas for collision
    if (allAreasRes.success && allAreasRes.areas) {
      const areasArray = allAreasRes.areas as any[];

      otherAreas.value = areasArray
        .filter(
          (a: any) =>
            String(a.id) !== String(areaId) && a.coordinates?.length >= 3,
        )
        .map((a: any) => {
          const sorted = [...a.coordinates].sort(
            (c1: any, c2: any) => c1.order - c2.order,
          );
          return {
            id: a.id,
            name: a.name || `Area ${a.id}`,
            points: sorted.map((c: any) => [c.latitude, c.longitude]),
          };
        });
    }

    isLoadingData.value = false;
  };

  // --- Search Logic ---
  const handleSearch = () => {
    clearTimeout(searchTimeout);

    if (!searchQuery.value.trim()) {
      searchResults.value = [];
      return;
    }

    // Debounce the API call to avoid spamming the geocoder
    searchTimeout = setTimeout(async () => {
      isSearching.value = true;
      try {
        // Using OpenStreetMap's free Nominatim API
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.value)}&limit=5`,
        );
        const data = await response.json();
        searchResults.value = data;
        zoom.value = 18;
      } catch (error) {
        console.error("Search failed:", error);
      } finally {
        isSearching.value = false;
      }
    }, 500);
  };

  const selectLocation = (result: any) => {
    center.value = [parseFloat(result.lat), parseFloat(result.lon)];
    zoom.value = 18;
    searchQuery.value = result.display_name;
    searchResults.value = [];
  };

  const clearSearch = () => {
    searchQuery.value = "";
    searchResults.value = [];
  };

  // --- Map Interaction Logic ---
  const onMapClick = (event: any) => {
    const newPoint: [number, number] = [event.latlng.lat, event.latlng.lng];
    polygonPoints.value = [...polygonPoints.value, newPoint];
  };

  const removePoint = (index: number) => {
    polygonPoints.value = polygonPoints.value.filter((_, i) => i !== index);
  };

  const flyToPoint = (point: [number, number]) => {
    center.value = [point[0], point[1]];
  };

  const handleRestrictedClick = (areaName: string) => {
    snackbar.value = true;
    snackbarColor.value = "error";
    snackbarText.value = t("areas.map.instructions.conflictMessage", {
      areaName,
    });
  };

  // --- Collision Math ---
  const isPointInPolygon = (point: [number, number], polyPoints: any) => {
    const x = point[0]; // latitude
    const y = point[1]; // longitude
    let inside = false;

    for (let i = 0, j = polyPoints.length - 1; i < polyPoints.length; j = i++) {
      const xi = polyPoints[i][0],
        yi = polyPoints[i][1];
      const xj = polyPoints[j][0],
        yj = polyPoints[j][1];

      const intersect =
        yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  };

  const updatePoint = (index: number, event: any) => {
    const marker = event.target;
    const latlng = marker.getLatLng();
    const newCoords: [number, number] = [latlng.lat, latlng.lng];

    // 1. Check if the newly dragged location is inside any restricted area
    for (const area of otherAreas.value) {
      if (isPointInPolygon(newCoords, area.points)) {
        // 🚨 Trigger error snackbar
        snackbar.value = true;
        snackbarColor.value = "error";
        snackbarText.value = t("areas.map.instructions.conflictMessage", {
          areaName: area.name,
        });

        // ↩️ Visually snap the marker back to its original safe coordinates
        marker.setLatLng(polygonPoints.value[index]);

        return; // 🛑 Stop the function so we don't save the bad coordinates
      }
    }

    // 2. If it is safe, update the array as normal
    const newPointsArray = [...polygonPoints.value];
    newPointsArray[index] = newCoords;
    polygonPoints.value = newPointsArray;
  };

  // --- Save Logic ---
  const saveBoundaries = async () => {
    if (polygonPoints.value.length < 3) return;

    isSaving.value = true;

    const payload = polygonPoints.value.map((point, index) => ({
      order: index,
      latitude: point[0],
      longitude: point[1],
    }));

    const response = await editAreaBoundaries({
      areaId: areaId,
      boundaries: payload,
    });

    if (response.success) {
      snackbar.value = true;
      snackbarColor.value = "success";
      snackbarText.value = response.data || "Saved successfully";
    } else {
      snackbar.value = true;
      snackbarColor.value = "error";
      snackbarText.value = response.err;
    }

    isSaving.value = false;
  };

  // --- Lifecycle Hooks ---
  onMounted(() => {
    fetchMapData();
  });

  // Return everything required by the template
  return {
    // State
    areaId,
    currentAreaName,
    zoom,
    center,
    polygonPoints,
    otherAreas,
    isLoadingData,
    isSaving,

    // Search State
    searchQuery,
    searchResults,
    isSearching,

    // Snackbar State
    snackbar,
    snackbarText,
    snackbarColor,

    // Methods
    onMapClick,
    removePoint,
    updatePoint,
    flyToPoint,
    handleSearch,
    selectLocation,
    clearSearch,
    saveBoundaries,
    handleRestrictedClick,
    fetchMapData,
  };
};
