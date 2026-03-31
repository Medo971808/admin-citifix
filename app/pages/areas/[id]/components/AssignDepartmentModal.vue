<script setup lang="ts">
defineProps<{
    isOpen: boolean;
    searchQuery: string;
    departments: any[];
    isFetching: boolean;
    isAssigning: boolean;
    hasAvailableDepartments: boolean;
}>();

defineEmits(['close', 'update:searchQuery', 'assign']);
</script>

<template>
    <Teleport to="body">
        <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
            <div v-if="isOpen" @click.self="$emit('close')"
                class="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm">
                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all border border-slate-100 flex flex-col max-h-[85vh] sm:max-h-[80vh]">

                    <div
                        class="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                        <h3 class="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">{{ $t('common.assign',
                            'Assign') }} {{ $t('nav.departments', 'Department') }}</h3>
                        <button @click="$emit('close')"
                            class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors">
                            <span class="text-xl">&times;</span>
                        </button>
                    </div>

                    <div class="p-5 sm:p-6 pb-2 shrink-0">
                        <input :value="searchQuery"
                            @input="$emit('update:searchQuery', ($event.target as HTMLInputElement).value)" type="text"
                            :placeholder="$t('common.search', 'Search...')"
                            class="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800" />
                    </div>

                    <div class="overflow-y-auto p-5 sm:p-6 pt-2 flex-grow custom-scrollbar">
                        <div v-if="isFetching" class="flex flex-col items-center justify-center py-8 sm:py-10">
                            <span
                                class="w-8 h-8 border-4 border-slate-200 border-t-primary-500 rounded-full animate-spin mb-3"></span>
                            <p class="text-sm text-slate-500 font-medium">{{ $t('common.loading') }}</p>
                        </div>
                        <div v-else class="space-y-2">
                            <button v-for="dept in departments" :key="dept.id" @click="$emit('assign', dept)"
                                :disabled="isAssigning"
                                class="w-full text-start p-3 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50/50 transition-all flex items-center gap-3 sm:gap-4 group disabled:opacity-50 disabled:cursor-not-allowed">
                                <div
                                    class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                                    🏢</div>
                                <div class="flex-1 min-w-0">
                                    <p
                                        class="text-sm sm:text-base font-bold text-slate-800 group-hover:text-primary-700 truncate">
                                        {{ dept.name }}</p>
                                </div>
                                <div
                                    class="w-6 h-6 rounded-full bg-slate-100 text-slate-400 group-hover:bg-primary-100 group-hover:text-primary-600 flex items-center justify-center transition-colors shrink-0">
                                    <span v-if="isAssigning"
                                        class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                                    <span v-else class="rtl:rotate-180 text-xs sm:text-sm">+</span>
                                </div>
                            </button>
                            <div v-if="departments.length === 0" class="text-center py-8 sm:py-10">
                                <span class="text-2xl sm:text-3xl opacity-50 mb-2 block">🔍</span>
                                <p class="text-slate-500 text-sm font-bold">{{ $t('common.noResults') }}</p>
                                <p v-if="hasAvailableDepartments" class="text-slate-400 text-xs mt-1">(All departments
                                    may already be assigned)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
}
</style>