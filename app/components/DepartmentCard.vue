<script setup lang="ts">
interface Department {
    id: string;
    name: string;
    status: 'ACTIVE' | 'RESTRUCTURING' | 'PLANNED';
    image?: string;
    stats: { staff: number; managers: number; issues: number };
}

defineProps<{ Department: Department }>();

const statusMap = {
    ACTIVE: 'bg-[#5E9182] text-white',
    RESTRUCTURING: 'bg-amber-500 text-white',
    PLANNED: 'bg-sky-500 text-white'
};
</script>

<template>
    <div
        class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all hover:shadow-md">
        <div class="h-40 bg-cover bg-center relative flex items-end p-4"
            :style="Department.image ? `background-image: url(${Department.image})` : 'background-color: #f3f4f6'">
            <div v-if="Department.image" class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <span
                :class="['absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider', statusMap[Department.status]]">
                {{ Department.status }}
            </span>
            <div class="relative z-10 text-white">
                <h3 class="text-lg font-bold">{{ Department.name }}</h3>
                <p class="text-[10px] opacity-80 uppercase font-mono">ID: {{ Department.id }}</p>
            </div>
        </div>

        <div class="p-5 flex flex-col flex-grow">
            <div v-if="Department.status !== 'PLANNED'" class="grid grid-cols-3 gap-2 mb-6 text-center">
                <div v-for="(val, key) in Department.stats" :key="key" class="bg-gray-50 p-2 rounded-xl">
                    <p class="text-lg font-bold" :class="key === 'issues' ? 'text-red-500' : 'text-slate-800'">
                        {{ val }}
                    </p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">{{ key }}</p>
                </div>
            </div>

            <div v-else
                class="flex-grow flex flex-col justify-center items-center text-center py-4 border-t border-gray-50">
                <p class="text-gray-400 text-sm italic">Department initialization pending...</p>
                <div class="mt-4 flex justify-between w-full text-[10px] font-bold text-gray-400 uppercase">
                    <span>Launch Date: TBD</span>
                    <span class="cursor-pointer hover:text-emerald-500">Setup ⚙️</span>
                </div>
            </div>

            <div v-if="Department.status !== 'PLANNED'" class="mt-auto flex justify-between items-center">
                <div class="flex -space-x-2">
                    <div v-for="i in 3" :key="i"
                        class="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                        <img :src="`https://i.pravatar.cc/100?u=${Department.id}${i}`" alt="user" />
                    </div>
                    <div
                        class="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">
                        +8
                    </div>
                </div>
                <button
                    class="text-[#5E9182] font-bold text-sm flex items-center gap-1 hover:text-emerald-800 transition-colors">
                    View Details <span class="text-lg">→</span>
                </button>
            </div>
        </div>
    </div>
</template>