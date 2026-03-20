<script setup lang="ts">
const route = useRoute()
const areaId = route.params.id as string
const currentAreaName = ref('')

const { editAreaBoundaries, getAreaById, getAreasList } = useAdminAreas()

// Map configuration
const zoom = ref(13)
const center = ref<any>([31.4550, 31.6900])
const polygonPoints = ref<[number, number][]>([])

// --- NEW: Store other areas for map context ---
const otherAreas = ref<any[]>([])

// Loading & Saving states
const isLoadingData = ref(true)
const isSaving = ref(false)

// Fetch existing coordinates when the page loads
onMounted(async () => {
    isLoadingData.value = true

    // Fetch both the current area AND the full list concurrently for speed
    const [currentAreaRes, allAreasRes] = await Promise.all([
        getAreaById(areaId),
        getAreasList()
    ])

    currentAreaName.value = currentAreaRes.area.name

    // 1. Setup Current Editable Area
    if (currentAreaRes.success && currentAreaRes.area?.coordinates?.length > 0) {
        const sortedCoords = [...currentAreaRes.area.coordinates].sort((a, b) => a.order - b.order)
        polygonPoints.value = sortedCoords.map(coord => [coord.latitude, coord.longitude])

        if (polygonPoints.value.length > 0) {
            const totalPoints = polygonPoints.value.length
            const sumLat = polygonPoints.value.reduce((sum, point) => sum + point[0], 0)
            const sumLng = polygonPoints.value.reduce((sum, point) => sum + point[1], 0)
            center.value = [sumLat / totalPoints, sumLng / totalPoints]
        }
    }

    // 2. Setup Background/Context Areas
    if (allAreasRes.success && allAreasRes.areas) {
        const areasArray = allAreasRes.areas as any[]

        otherAreas.value = areasArray
            .filter((a: any) => String(a.id) !== String(areaId) && a.coordinates?.length >= 3)
            .map((a: any) => {
                const sorted = [...a.coordinates].sort((c1, c2) => c1.order - c2.order)
                return {
                    id: a.id,
                    name: a.name || `Area ${a.id}`,
                    points: sorted.map((c: any) => [c.latitude, c.longitude])
                }
            })
    }

    isLoadingData.value = false
})

// --- New Search State ---
const searchQuery = ref('')
const searchResults = ref<any[]>([])
const isSearching = ref(false)
let searchTimeout: any = null

const onMapClick = (event: any) => {
    const newPoint: [number, number] = [event.latlng.lat, event.latlng.lng]
    polygonPoints.value = [...polygonPoints.value, newPoint]
}

const removePoint = (index: number) => {
    polygonPoints.value = polygonPoints.value.filter((_, i) => i !== index)
}

// --- New Search Logic ---
const handleSearch = () => {
    clearTimeout(searchTimeout)

    if (!searchQuery.value.trim()) {
        searchResults.value = []
        return
    }

    // Debounce the API call to avoid spamming the geocoder
    searchTimeout = setTimeout(async () => {
        isSearching.value = true
        try {
            // Using OpenStreetMap's free Nominatim API
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.value)}&limit=5`)
            const data = await response.json()
            searchResults.value = data
            zoom.value = 18
        } catch (error) {
            console.error("Search failed:", error)
        } finally {
            isSearching.value = false
        }
    }, 500)
}

const selectLocation = (result: any) => {
    // Update map center and zoom level to fly to the searched location
    center.value = [parseFloat(result.lat), parseFloat(result.lon)]
    zoom.value = 18

    // Clear search UI
    searchQuery.value = result.display_name
    searchResults.value = []
}

const clearSearch = () => {
    searchQuery.value = ''
    searchResults.value = []
}

// Format payload and send to backend
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const saveBoundaries = async () => {
    if (polygonPoints.value.length < 3) return

    isSaving.value = true

    const payload = polygonPoints.value.map((point, index) => ({
        order: index,
        latitude: point[0],
        longitude: point[1]
    }))

    const response = await editAreaBoundaries({
        areaId: areaId,
        boundaries: payload
    })

    if (response.success) {
        snackbar.value = true
        snackbarColor.value = 'success'
        snackbarText.value = response.data
    } else {
        console.error('Failed to save boundaries:', response.err)
        snackbar.value = true
        snackbarColor.value = 'error'
        snackbarText.value = t('areas.map.instructions.conflictMessage', { areaName: "" })
    }

    isSaving.value = false
}

// --- NEW: Collision Detection Math ---
const isPointInPolygon = (point: [number, number], polygonPoints: any) => {
    const x = point[0] // latitude
    const y = point[1] // longitude
    let inside = false

    for (let i = 0, j = polygonPoints.length - 1; i < polygonPoints.length; j = i++) {
        const xi = polygonPoints[i][0], yi = polygonPoints[i][1]
        const xj = polygonPoints[j][0], yj = polygonPoints[j][1]

        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)
        if (intersect) inside = !inside
    }
    return inside
}

// Drag point
const updatePoint = (index: number, event: any) => {
    const marker = event.target
    const latlng = marker.getLatLng()
    const newCoords: [number, number] = [latlng.lat, latlng.lng]

    // 1. Check if the newly dragged location is inside any restricted area
    for (const area of otherAreas.value) {
        if (isPointInPolygon(newCoords, area.points)) {

            // 🚨 Trigger error snackbar
            snackbar.value = true
            snackbarColor.value = 'error'
            snackbarText.value = snackbarText.value = t('areas.map.instructions.conflictMessage', { areaName: area.name })

            // ↩️ Visually snap the marker back to its original safe coordinates
            marker.setLatLng(polygonPoints.value[index])

            return // 🛑 Stop the function so we don't save the bad coordinates
        }
    }

    // 2. If it is safe, update the array as normal
    const newPointsArray = [...polygonPoints.value]
    newPointsArray[index] = newCoords
    polygonPoints.value = newPointsArray
}

// Fly to Point
const flyToPoint = (point: [number, number]) => {
    center.value = [point[0], point[1]]
}

const { t } = useI18n()

const handleRestrictedClick = (areaName: string) => {
    snackbar.value = true
    snackbarColor.value = 'error'

    snackbarText.value = t('areas.map.instructions.conflictMessage', { areaName: areaName })
}
</script>

<template>
    <div class="min-h-screen bg-white p-4 sm:p-6 lg:p-10 font-sans flex flex-col gap-4 sm:gap-6 pb-20 lg:pb-10">

        <div
            class="flex flex-wrap items-center gap-1 text-[10px] sm:text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
            <NuxtLink to="/" class="hover:text-gray-600 transition-colors">{{ $t('common.home') }}</NuxtLink>
            <span class="pointer-events-none">></span>
            <NuxtLink to="/areas" class="hover:text-gray-600 transition-colors">{{ $t('nav.areas') }}</NuxtLink>
            <span class="pointer-events-none">></span>
            <NuxtLink :to="`/areas/${areaId}`"
                class="hover:text-gray-600 transition-colors truncate max-w-[100px] sm:max-w-[200px]">{{ currentAreaName
                }}</NuxtLink>
            <span class="pointer-events-none">></span>
            <span class="text-emerald-600 pointer-events-none shrink-0">{{ $t('areas.map.breadcrumb') }}</span>
        </div>

        <header class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-5">
            <div class="flex items-start sm:items-center gap-3 sm:gap-4 w-full md:w-auto">
                <button @click="$router.back()"
                    class="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-slate-800 transition-all shadow-sm active:scale-95 shrink-0 mt-1 sm:mt-0"
                    :title="$t('common.back')">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2"
                        stroke="currentColor" class="w-5 h-5 rtl:rotate-180">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                    </svg>
                </button>

                <div class="min-w-0">
                    <h1 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">{{
                        $t('areas.map.title') }}</h1>
                    <p class="text-xs sm:text-sm text-gray-500 mt-1 truncate">
                        {{ $t('areas.map.subtitle') }} <span class="font-mono font-bold">{{ areaId }}</span>
                    </p>
                </div>
            </div>

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
                <button @click="polygonPoints = []" :disabled="isSaving"
                    class="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-all disabled:opacity-50 flex items-center gap-2">
                    {{ $t('areas.map.clearPolygon') }}
                </button>

                <button @click="saveBoundaries" :disabled="polygonPoints.length < 3 || isSaving"
                    :class="['w-full sm:w-auto justify-center px-6 py-2.5 rounded-xl font-bold transition-all active:scale-95 flex items-center gap-2',
                        polygonPoints.length < 3 || isSaving ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' : 'bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-500/30']">
                    <span v-if="isSaving"
                        class="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin shrink-0"></span>
                    {{ isSaving ? $t('areas.map.saving') : $t('areas.map.saveBoundaries') }}
                </button>
            </div>
        </header>

        <div class="flex flex-col lg:grid lg:grid-cols-4 gap-4 sm:gap-6 flex-grow">

            <div
                class="h-[50vh] min-h-[400px] lg:h-[calc(100vh-200px)] lg:min-h-[600px] lg:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative z-0 flex flex-col">

                <div class="absolute top-4 left-4 right-4 sm:left-auto sm:right-4 z-[1000] sm:w-80">
                    <div class="relative flex items-center">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg v-if="!isSearching" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-400"
                                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <span v-else
                                class="w-4 h-4 border-2 border-gray-300 border-t-primary-500 rounded-full animate-spin"></span>
                        </div>
                        <input v-model="searchQuery" @input="handleSearch" type="text"
                            :placeholder="$t('areas.map.searchPlaceholder')"
                            class="w-full pl-9 pr-8 py-2.5 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm transition-all" />
                        <button v-if="searchQuery" @click="clearSearch"
                            class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <ul v-if="searchResults.length > 0"
                        class="absolute w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto custom-scrollbar">
                        <li v-for="result in searchResults" :key="result.place_id" @click="selectLocation(result)"
                            class="px-4 py-3 text-xs text-slate-700 hover:bg-primary-50 hover:text-primary-700 cursor-pointer border-b border-gray-100 last:border-0 leading-tight">
                            {{ result.display_name }}
                        </li>
                    </ul>
                </div>

                <div class="flex-grow z-0">
                    <ClientOnly fallback="Loading map...">
                        <LMap v-model:zoom="zoom" v-model:center="center" :use-global-leaflet="false"
                            @click="onMapClick" style="height: 100%; width: 100%;">
                            <LTileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" layer-type="base"
                                name="OpenStreetMap" />

                            <LPolygon v-for="area in otherAreas" :key="'context-area-' + area.id"
                                :lat-lngs="area.points" :options="{ bubblingMouseEvents: false }" color="#94a3b8"
                                fill-color="#94a3b8" :fill-opacity="0.3" :weight="2" dash-array="5, 5"
                                @click="handleRestrictedClick(area.name)">
                                <LTooltip>{{ area.name }} ({{ $t('areas.map.referenceArea') }})</LTooltip>
                            </LPolygon>

                            <LPolyline v-if="polygonPoints.length === 2" :lat-lngs="polygonPoints" color="#3b82f6"
                                :weight="3" />
                            <LPolygon v-if="polygonPoints.length >= 3" :lat-lngs="polygonPoints" color="#3b82f6"
                                fill-color="#3b82f6" :fill-opacity="0.3" :weight="3" />

                            <LMarker v-for="(point, index) in polygonPoints" :key="'marker-' + index" :lat-lng="point"
                                :draggable="true" @dragend="updatePoint(index, $event)" @click.stop>
                                <LIcon :icon-size="[16, 16]" :icon-anchor="[8, 8]"
                                    class-name="bg-transparent border-none">
                                    <div
                                        class="w-full h-full bg-green-500 border-2 border-white rounded-full shadow-md cursor-grab active:cursor-grabbing">
                                    </div>
                                </LIcon>
                                <LTooltip>{{ $t('areas.map.pointTooltip') }} {{ index + 1 }}</LTooltip>
                            </LMarker>
                        </LMap>
                    </ClientOnly>
                </div>

                <div
                    class="absolute bottom-4 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-[1000] bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-xl sm:rounded-full shadow-md border border-gray-100 text-xs sm:text-sm font-medium text-slate-700 pointer-events-none flex items-center justify-center gap-2 text-center">
                    <span v-if="polygonPoints.length === 0">{{ $t('areas.map.instructions.step1') }}</span>
                    <span v-else-if="polygonPoints.length === 1">{{ $t('areas.map.instructions.step2') }}</span>
                    <span v-else-if="polygonPoints.length === 2">{{ $t('areas.map.instructions.step3') }}</span>
                    <span v-else class="text-emerald-600">{{ $t('areas.map.instructions.complete') }}</span>
                </div>
            </div>

            <div
                class="h-[40vh] sm:h-[45vh] lg:h-[calc(100vh-200px)] lg:min-h-[600px] bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-5 flex flex-col overflow-hidden">
                <div class="flex items-center justify-between mb-3 sm:mb-4 shrink-0">
                    <div class="flex items-center justify-between w-full">
                        <h3 class="font-bold text-slate-800 text-base sm:text-lg">{{
                            $t('areas.map.coordinatesPanel.title') }}</h3>
                        <span
                            :class="['text-[10px] font-bold px-2 py-1 rounded-md shrink-0 ml-2', polygonPoints.length >= 3 ? 'bg-primary-50 text-primary-600' : 'bg-amber-50 text-amber-600']">
                            {{ polygonPoints.length }} {{ $t('areas.map.coordinatesPanel.points') }}
                        </span>
                    </div>
                </div>

                <p v-if="polygonPoints.length < 3"
                    class="text-[11px] sm:text-xs text-amber-500 font-medium mb-3 sm:mb-4 bg-amber-50 p-2.5 sm:p-3 rounded-lg border border-amber-100 shrink-0">
                    {{ $t('areas.map.coordinatesPanel.warning') }}
                </p>

                <div class="flex-grow overflow-y-auto pr-1 sm:pr-2 space-y-2 custom-scrollbar">
                    <div v-if="polygonPoints.length === 0"
                        class="text-center p-4 text-gray-400 text-xs sm:text-sm mt-6 sm:mt-10">
                        {{ $t('areas.map.coordinatesPanel.empty') }}
                    </div>

                    <div v-for="(point, index) in polygonPoints" :key="index" @click="flyToPoint(point)"
                        class="flex items-center justify-between p-2.5 sm:p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:border-blue-200 hover:bg-blue-50/50 transition-colors group cursor-pointer">

                        <div class="flex items-center gap-2 sm:gap-3">
                            <span
                                class="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-[10px] font-bold text-slate-500 group-hover:text-blue-600 group-hover:border-blue-200 transition-colors shrink-0">
                                {{ index + 1 }}
                            </span>
                            <div class="flex flex-col">
                                <span class="text-[9px] sm:text-[10px] font-mono text-slate-600">
                                    {{ $t('areas.map.coordinatesPanel.lat') }}: {{ point[0].toFixed(5) }}
                                </span>
                                <span class="text-[9px] sm:text-[10px] font-mono text-slate-600">
                                    {{ $t('areas.map.coordinatesPanel.lng') }}: {{ point[1].toFixed(5) }}
                                </span>
                            </div>
                        </div>

                        <button @click.stop="removePoint(index)"
                            class="text-gray-300 hover:text-red-500 transition-colors p-1.5 sm:p-1 shrink-0 flex items-center justify-center"
                            :title="$t('areas.map.coordinatesPanel.removeTitle')">
                            ✕
                        </button>
                    </div>
                </div>
            </div>

        </div>

        <v-snackbar v-model="snackbar" :color="snackbarColor" location="top" timeout="3000">
            {{ snackbarText }}
            <template #actions>
                <v-btn variant="text" icon="mdi-close" @click="snackbar = false" />
            </template>
        </v-snackbar>
    </div>
</template>

<style scoped>
.leaflet-container {
    height: 100%;
    width: 100%;
    z-index: 10;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 4px;
}
</style>