<script setup lang="ts">
interface Area {
    id: string;
    name: string;
    status: 'ACTIVE' | 'MAINTENANCE' | 'PLANNED';
    image?: string;
    stats: { depts: number; managers: number; issues: number };
}

defineProps<{ Area: Area }>();

const statusMap = {
    ACTIVE: 'bg-primary-500 text-white',
    MAINTENANCE: 'bg-amber-500 text-white',
    PLANNED: 'bg-sky-500 text-white'
};
</script>

<template>
    <div
        class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all hover:shadow-md">
        <div class="h-40 bg-cover bg-center relative flex items-end p-4"
            :style="Area.image ? `background-image: url(${Area.image})` : 'background-color: #f3f4f6'">
            <div v-if="Area.image" class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <span
                :class="['absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider', statusMap[Area.status]]">
                {{ Area.status }}
            </span>
            <div class="relative z-10 text-white">
                <h3 class="text-lg font-bold">{{ Area.name }}</h3>
                <p class="text-[10px] opacity-80 uppercase font-mono">ID: {{ Area.id }}</p>
            </div>
        </div>

        <div class="p-5 flex flex-col flex-grow">
            <div v-if="Area.status !== 'PLANNED'" class="grid grid-cols-3 gap-2 mb-6 text-center">
                <div v-for="(val, key) in Area.stats" :key="key" class="bg-gray-50 p-2 rounded-xl">
                    <p class="text-lg font-bold" :class="key === 'issues' ? 'text-red-500' : 'text-slate-800'">{{ val }}
                    </p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">{{ key }}</p>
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

            <div v-if="Area.status !== 'PLANNED'" class="mt-auto flex justify-between items-center">
                <div class="flex -space-x-2">
                    <div v-for="i in 2" :key="i"
                        class="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                        <img :src="`https://i.pravatar.cc/100?u=${Area.id}${i}`" alt="user" />
                    </div>
                    <div
                        class="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">
                        +4</div>
                </div>
                <button class="text-primary-600 font-bold text-sm flex items-center gap-1 hover:text-primary-800">
                    View Details <span class="text-lg">→</span>
                </button>
            </div>
        </div>
    </div>
</template>