<script setup lang="ts">
defineProps<{
    isOpen: boolean;
    title: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    isLoading?: boolean;
    icon?: string;
}>();

defineEmits(['close', 'confirm']);
</script>

<template>
    <Teleport to="body">
        <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-4">
            <div v-if="isOpen" @click.self="$emit('close')"
                class="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm">
                <div
                    class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 text-center p-6 sm:p-8">

                    <div
                        class="w-16 h-16 sm:w-20 sm:h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-3xl sm:text-4xl mx-auto mb-5 sm:mb-6 border-8 border-red-50/50">
                        {{ icon || '⚠️' }}
                    </div>

                    <h3 class="text-xl sm:text-2xl font-bold text-slate-800 mb-2">
                        {{ title }}
                    </h3>

                    <p class="text-sm text-gray-500 leading-relaxed mb-6 sm:mb-8">
                        <slot name="message">{{ message }}</slot>
                    </p>

                    <div class="flex flex-col-reverse sm:flex-row items-center gap-3 w-full">
                        <button @click="$emit('close')" :disabled="isLoading"
                            class="w-full sm:flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-slate-700 transition-colors disabled:opacity-50">
                            {{ cancelText || $t('common.cancel') }}
                        </button>

                        <button @click="$emit('confirm')" :disabled="isLoading"
                            class="w-full sm:flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                            <span v-if="isLoading"
                                class="w-4 h-4 border-2 border-red-200 border-t-white rounded-full animate-spin"></span>
                            {{ isLoading ? '...' : (confirmText || $t('common.confirm')) }}
                        </button>
                    </div>

                </div>
            </div>
        </Transition>
    </Teleport>
</template>