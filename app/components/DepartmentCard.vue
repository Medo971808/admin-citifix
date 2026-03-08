<script setup lang="ts">
interface Department {
    id: string;
    name: string;
    status: 'ACTIVE' | 'RESTRUCTURING' | 'PLANNED';
    image?: string;
    stats: { staff: number; managers: number; issues: number };
    description: string;
}

defineProps<{ Department: Department }>();

const statusMap = {
    ACTIVE: 'bg-primary-500 text-white',
    RESTRUCTURING: 'bg-amber-500 text-white',
    PLANNED: 'bg-sky-500 text-white'
};
</script>

<template>
    <div
        class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all hover:shadow-md hover:-translate-y-1 duration-300">
        <!-- Card Header -->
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

        <!-- Card Body -->
        <div class="p-5 flex flex-col flex-grow">
            <p class="text-gray-600 text-sm line-clamp-3 mb-4">{{ Department.description }}</p>

            <!-- Stats -->
            <div v-if="Department.status !== 'PLANNED'" class="grid grid-cols-3 gap-2 mb-6 text-center">
                <div v-for="(val, key) in Department.stats" :key="key" class="bg-gray-50 p-2 rounded-xl">
                    <p class="text-lg font-bold" :class="key === 'issues' ? 'text-red-500' : 'text-slate-800'">{{ val }}
                    </p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">{{ key }}</p>
                </div>
            </div>

            <!-- Planned Placeholder -->
            <div v-else
                class="flex-grow flex flex-col justify-center items-center text-center py-4 border-t border-gray-50">
                <p class="text-gray-400 text-sm italic">Department initialization pending...</p>
                <div class="mt-4 flex justify-between w-full text-[10px] font-bold text-gray-400 uppercase">
                    <span>Launch Date: TBD</span>
                    <span class="cursor-pointer hover:text-primary-500">Setup ⚙️</span>
                </div>
            </div>

            <!-- Footer: Team & View -->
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

                <button @click="navigateTo(`/departments/${Department.id}`)"
                    class="text-primary-600 font-bold text-sm flex items-center gap-1 hover:text-primary-800 transition-colors">
                    View Details <span class="text-lg">→</span>
                </button>
            </div>
        </div>
    </div>
</template>