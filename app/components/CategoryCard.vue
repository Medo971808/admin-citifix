<script setup lang="ts">
interface Category {
    id: string;
    name: string;
    status: 'ACTIVE' | 'ARCHIVED' | 'NEW';
    icon: string;
    color: string;
    stats: { items: number; subcategories: number; growth: string };
}

defineProps<{ category: Category }>();

const statusMap = {
    ACTIVE: 'bg-primary-500 text-white',
    ARCHIVED: 'bg-slate-400 text-white',
    NEW: 'bg-amber-400 text-white'
};
</script>

<template>
    <div
        class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all hover:shadow-md">
        <div class="p-6 flex justify-between items-start border-b border-gray-50">
            <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner"
                :class="category.color">
                {{ category.icon }}
            </div>
            <span
                :class="['text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider', statusMap[category.status]]">
                {{ category.status }}
            </span>
        </div>

        <div class="p-6 flex flex-col flex-grow">
            <div class="mb-6">
                <h3 class="text-xl font-bold text-slate-800">{{ category.name }}</h3>
                <p class="text-xs text-gray-400 font-mono mt-1 uppercase">Ref: {{ category.id }}</p>
            </div>

            <div class="grid grid-cols-3 gap-2 mb-6">
                <div class="bg-gray-50 p-3 rounded-xl text-center">
                    <p class="text-lg font-bold text-slate-800">{{ category.stats.items }}</p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">Items</p>
                </div>
                <div class="bg-gray-50 p-3 rounded-xl text-center">
                    <p class="text-lg font-bold text-slate-800">{{ category.stats.subcategories }}</p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">Sub-Cat</p>
                </div>
                <div class="bg-gray-50 p-3 rounded-xl text-center">
                    <p class="text-lg font-bold text-primary-600">{{ category.stats.growth }}</p>
                    <p class="text-[9px] text-gray-400 font-bold uppercase">Growth</p>
                </div>
            </div>

            <div class="mt-auto pt-4 flex justify-between items-center border-t border-gray-50">
                <div class="flex items-center gap-2 text-xs text-gray-500 font-medium">
                    <span class="w-2 h-2 rounded-full bg-primary-400"></span>
                    Updated 2h ago
                </div>
                <button class="text-primary-600 font-bold text-sm flex items-center gap-1 hover:text-primary-800">
                    Manage <span class="text-lg">→</span>
                </button>
            </div>
        </div>
    </div>
</template>