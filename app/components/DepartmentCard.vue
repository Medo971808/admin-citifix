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

// Upgraded to use translucent glassmorphism effects with subtle rings
const statusMap = {
    ACTIVE: 'bg-emerald-500/90 text-white shadow-sm ring-1 ring-emerald-400/30 backdrop-blur-md',
    RESTRUCTURING: 'bg-amber-500/90 text-white shadow-sm ring-1 ring-amber-400/30 backdrop-blur-md',
    PLANNED: 'bg-blue-500/90 text-white shadow-sm ring-1 ring-blue-400/30 backdrop-blur-md'
};
</script>

<template>
    <div
        class="group relative bg-white rounded-3xl overflow-hidden flex flex-col h-full border border-slate-200/60 shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] hover:border-blue-200 transition-all duration-300 hover:-translate-y-1">

        <div class="h-44 bg-cover bg-center relative flex items-end p-6"
            :style="Department.image ? `background-image: url(${Department.image})` : 'background-color: #1e293b'">

            <div class="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent"></div>

            <span
                :class="['absolute top-4 right-4 text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest transition-transform group-hover:scale-105', statusMap[Department.status]]">
                {{ Department.status }}
            </span>

            <div class="relative z-10 text-white w-full">
                <p class="text-[10px] text-slate-300 uppercase font-bold tracking-widest mb-1 font-mono">
                    ID: {{ Department.id }}
                </p>
                <h3 class="text-xl font-black tracking-tight group-hover:text-blue-200 transition-colors">
                    {{ Department.name }}
                </h3>
            </div>
        </div>

        <div class="p-6 flex flex-col flex-grow">
            <p class="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                {{ Department.description }}
            </p>

            <div v-if="Department.status !== 'PLANNED'" class="grid grid-cols-3 gap-3 mb-6">
                <div v-for="(val, key) in Department.stats" :key="key"
                    class="bg-slate-50/50 border border-slate-100 p-3 rounded-2xl flex flex-col items-center justify-center group-hover:bg-slate-50 transition-colors">
                    <p class="text-xl font-black mb-0.5"
                        :class="key === 'issues' && val > 0 ? 'text-red-500' : 'text-slate-800'">
                        {{ val }}
                    </p>
                    <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                        {{ key }}
                    </p>
                </div>
            </div>

            <div v-else
                class="flex flex-col justify-center items-center text-center py-6 mb-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <span class="text-2xl mb-2 opacity-50">🚧</span>
                <p class="text-slate-500 text-sm font-medium">Initialization pending...</p>
                <div
                    class="mt-3 flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span class="bg-white px-2 py-1 rounded-md shadow-sm border border-slate-100">Launch: TBD</span>
                    <button class="hover:text-blue-500 transition-colors flex items-center gap-1">
                        Setup <span>⚙️</span>
                    </button>
                </div>
            </div>

            <div v-if="Department.status !== 'PLANNED'"
                class="pt-5 border-t border-slate-100 flex justify-between items-center mt-auto">

                <div class="flex -space-x-2.5">
                    <div v-for="i in 3" :key="i"
                        class="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-sm group-hover:-translate-y-0.5 transition-transform"
                        :style="`transition-delay: ${i * 50}ms`">
                        <img :src="`https://i.pravatar.cc/100?u=${Department.id}${i}`" alt="Team member"
                            class="w-full h-full object-cover" />
                    </div>
                    <div
                        class="w-8 h-8 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-500 shadow-sm z-10">
                        +8
                    </div>
                </div>

                <button @click="navigateTo(`/departments/${Department.id}`)"
                    class="inline-flex items-center gap-1.5 text-[11px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-colors">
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