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

const { getAreaDepartments } = useAdminArea();

// Local State for fetched stats
const isFetchingStats = ref(true);
const departmentCount = ref(0);
const workersList = ref<any[]>([]); // To power the avatars

onMounted(async () => {
    isFetchingStats.value = true;

    // Fetch departments for this specific area
    const response = await getAreaDepartments(props.Area.id, 1, 100);

    if (response.success && response.departments) {
        departmentCount.value = response.totalCount || response.departments.length;

        // Flatten all workers from all departments into a single array for the count & avatars
        workersList.value = response.departments.reduce((acc: any[], dept: any) => {
            return acc.concat(dept.workers || []);
        }, []);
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
        <div class="h-40 bg-cover bg-center relative flex items-end p-4 text-white" style="background-color: rgb(50, 50, 50)">

            <span
                :class="['absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider', statusMap[currentStatus] || 'bg-gray-500 text-white']">
                {{ currentStatus }}
            </span>

            <div class="relative z-10 flex flex-col gap-1.5 w-full">
                <div class="flex items-center">
                    <span
                        class="text-[10px] font-mono font-bold tracking-widest uppercase opacity-75 flex items-center gap-1.5">
                        ID: {{ Area.id }}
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
                    <p v-else class="text-lg font-bold text-slate-800">{{ departmentCount }}</p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">Depts</p>
                </div>

                <div class="bg-gray-50 p-2 rounded-xl flex flex-col justify-center min-h-[64px]">
                    <div v-if="isFetchingStats" class="w-6 h-6 bg-gray-200 animate-pulse rounded mx-auto mb-1"></div>
                    <p v-else class="text-lg font-bold text-slate-800">{{ workersList.length }}</p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">Workers</p>
                </div>

                <div
                    class="bg-gray-50 p-2 rounded-xl flex flex-col justify-center items-center overflow-hidden min-h-[64px]">
                    <p class="text-xs font-bold text-slate-800 truncate w-full" :title="Area.managerName">
                        {{ Area.managerName?.split(' ')[0] || 'N/A' }}
                    </p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">Manager</p>
                </div>
            </div>

            <div v-else
                class="flex-grow flex flex-col justify-center items-center text-center py-4 border-t border-gray-50">
                <p class="text-gray-400 text-sm italic">Initialization pending...</p>
                <div class="mt-4 flex justify-between w-full text-[10px] font-bold text-gray-400 uppercase">
                    <span>Launch Date: Oct 2024</span>
                    <span class="cursor-pointer hover:text-primary-500">Setup ⚙️</span>
                </div>
            </div>

            <div v-if="currentStatus !== 'PLANNED'" class="mt-auto flex justify-between items-center">
                <div class="flex -space-x-2">
                    <div v-if="isFetchingStats"
                        class="w-8 h-8 rounded-full border-2 border-white bg-gray-200 animate-pulse"></div>
                    <template v-else>
                        <div v-for="worker in workersList.slice(0, 3)" :key="worker.workerId"
                            class="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden"
                            :title="worker.fullName">
                            <img :src="`https://ui-avatars.com/api/?name=${worker.fullName}&background=random`"
                                alt="worker avatar" />
                        </div>

                        <div v-if="workersList.length > 3"
                            class="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">
                            +{{ workersList.length - 3 }}
                        </div>
                    </template>
                </div>
                <button class="inline-flex items-center gap-1.5 text-[11px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-colors">
                    Details
                    <svg xmlns="http://www.w3.org/2000/svg"
                        class="w-4 h-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M5 12h14m-7-7 7 7-7 7" />
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>