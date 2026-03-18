<script setup lang="ts">
interface Coordinate {
    order: number;
    latitude: number;
    longitude: number;
}

interface Area {
    id: number;
    name: string;
    description: string;
    managerId: number;
    managerName: string;
    status: string;
    coordinates: Coordinate[];
}

const props = defineProps<{ Area: Area }>();

const { getAreaDepartmentsCount, getAreaReportsCount } = useAdminArea();

// Local State for fetched stats
const isFetchingStats = ref(true);
const departmentsCount = ref(0);
const reportsCount = ref<any[]>([]); // To power the avatars

onMounted(async () => {
    isFetchingStats.value = true;

    // Fetch departments for this specific area
    const deptResponse = await getAreaDepartmentsCount(props.Area.id);
    if (deptResponse.success) {
        departmentsCount.value = deptResponse.count
    }

    const repResponse = await getAreaReportsCount(props.Area.id)
    if (repResponse.success) {
        reportsCount.value = repResponse.count
    }

    isFetchingStats.value = false;
});

const statusMap: Record<string, string> = {
    ACTIVE: 'bg-primary-500 text-white',
    INACTIVE: 'bg-red-500 text-white',
    MAINTENANCE: 'bg-amber-500 text-white',
    PLANNED: 'bg-sky-500 text-white'
};

const currentStatus = computed(() => props.Area.status?.toUpperCase() || 'PLANNED');
</script>

<template>
    <div @click="navigateTo(`/areas/${Area.id}`)"
        class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all hover:shadow-md cursor-pointer">

        <div class="h-40 bg-cover bg-center relative flex items-end p-4 text-white"
            style="background-color: rgb(50, 50, 50)">

            <span
                :class="['absolute top-3 end-3 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider', statusMap[currentStatus] || 'bg-gray-500 text-white']">
                {{ $t('areas.index.filters.' + currentStatus.toLowerCase()) }}
            </span>

            <div class="relative z-10 flex flex-col gap-1.5 w-full">
                <div class="flex items-center">
                    <span
                        class="text-[10px] font-mono font-bold tracking-widest uppercase opacity-75 flex items-center gap-1.5">
                        {{ $t('areas.card.id') }}: {{ Area.id }}
                    </span>
                </div>

                <div>
                    <h3 class="text-xl font-extrabold tracking-tight leading-tight mb-1">
                        {{ Area.name }}
                    </h3>
                    <p class="text-sm font-medium opacity-85 line-clamp-2 leading-relaxed max-w-[95%]">
                        {{ Area.description }}
                    </p>
                </div>
            </div>
        </div>

        <div class="p-5 flex flex-col flex-grow">

            <div v-if="currentStatus !== 'PLANNED'" class="grid grid-cols-3 gap-2 mb-6 text-center">

                <div class="bg-gray-50 p-2 rounded-xl flex flex-col justify-center min-h-[64px]">
                    <div v-if="isFetchingStats" class="w-6 h-6 bg-gray-200 animate-pulse rounded mx-auto mb-1"></div>
                    <p v-else class="text-lg font-bold text-slate-800">{{ departmentsCount }}</p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">{{ $t('areas.card.depts') }}</p>
                </div>

                <div class="bg-gray-50 p-2 rounded-xl flex flex-col justify-center min-h-[64px]">
                    <div v-if="isFetchingStats" class="w-6 h-6 bg-gray-200 animate-pulse rounded mx-auto mb-1"></div>
                    <p v-else class="text-lg font-bold text-slate-800">{{ reportsCount }}</p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">{{ $t('areas.card.reports') }}</p>
                </div>

                <div
                    class="bg-gray-50 p-2 rounded-xl flex flex-col justify-center items-center overflow-hidden min-h-[64px]">
                    <p class="text-xs font-bold text-slate-800 truncate w-full" :title="Area.managerName">
                        {{ Area.managerName?.split(' ')[0] || $t('areas.card.unassigned') }}
                    </p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">{{ $t('areas.card.manager') }}</p>
                </div>
            </div>

            <div v-else
                class="flex-grow flex flex-col justify-center items-center text-center py-4 border-t border-gray-50">
                <p class="text-gray-400 text-sm italic">{{ $t('areas.card.pending') }}</p>
                <div class="mt-4 flex justify-between w-full text-[10px] font-bold text-gray-400 uppercase">
                    <span>{{ $t('areas.card.launchDate') }}: Oct 2024</span>
                    <span class="cursor-pointer hover:text-primary-500">{{ $t('areas.card.setup') }} ⚙️</span>
                </div>
            </div>

            <div v-if="currentStatus !== 'PLANNED'" class="flex justify-end items-center">
                <button
                    class="inline-flex items-center gap-1.5 text-[11px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-colors">
                    {{ $t('areas.card.details') }}
                    <svg xmlns="http://www.w3.org/2000/svg"
                        class="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180"
                        viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"
                        stroke-linejoin="round">
                        <path d="M5 12h14m-7-7 7 7-7 7" />
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>