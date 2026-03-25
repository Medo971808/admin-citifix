<template>
    <div class="min-h-screen bg-[#fcfbfa] p-4 sm:p-6 lg:p-8 font-sans w-full">

        <header class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 sm:mb-8 gap-4">
            <div class="w-full md:w-auto overflow-hidden">
                <div
                    class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase flex flex-wrap items-center gap-1">
                    <NuxtLink to="/" class="truncate max-w-[100px] sm:max-w-none">{{ $t('common.home') }}</NuxtLink>
                    <span class="pointer-events-none">></span>
                    <span class="text-emerald-600 pointer-events-none truncate">{{ $t('nav.dashboard') }}</span>
                </div>
            </div>

            <div class="flex items-center gap-3 sm:gap-4 w-full md:w-auto">
                <div class="relative w-full md:w-72">
                    <svg class="w-5 h-5 absolute left-3 rtl:right-3 rtl:left-auto top-2.5 text-gray-400" fill="none"
                        stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                    <input type="text" :placeholder="$t('dashboard.header.searchPlaceholder')"
                        class="w-full rtl:pr-10 rtl:pl-4 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white" />
                </div>
                <button class="p-2 relative rounded-full hover:bg-gray-100 text-gray-600 shrink-0" @click="navigateTo('/notifications')">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9">
                        </path>
                    </svg>
                    <span
                        class="absolute top-2 right-2.5 rtl:left-2.5 rtl:right-auto w-2 h-2 bg-red-500 rounded-full border-2 border-[#fcfbfa]"></span>
                </button>
            </div>
        </header>

        <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 sm:mb-8 gap-4 sm:gap-6">
            <div>
                <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{{ $t('dashboard.header.title') }}</h1>
                <p class="text-gray-500 text-sm">{{ $t('dashboard.header.subtitle') }}</p>
            </div>

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                <button
                    class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex justify-center items-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                    </svg>
                    {{ $t('dashboard.actions.exportReport') }}
                </button>
                <button
                    class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2 shadow-sm shadow-emerald-200">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                    </svg>
                    {{ $t('dashboard.actions.addManager') }}
                </button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.managers.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">124</span>
                    <span
                        class="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center mb-1 rtl:flex-row-reverse">↗
                        +3</span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.managers.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-emerald-500 opacity-50"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>

            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.areas.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">12</span>
                    <span
                        class="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full flex items-center mb-1">{{
                            $t('dashboard.metrics.areas.noChange') }}</span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.areas.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-blue-500 opacity-50"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>

            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.issues.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">1,204</span>
                    <span
                        class="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full flex items-center mb-1 rtl:flex-row-reverse">↑
                        5%</span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.issues.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-red-500 opacity-50"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>

            <div
                class="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div class="text-gray-500 text-sm font-medium mb-2">{{ $t('dashboard.metrics.resolved.title') }}</div>
                <div class="flex items-end gap-3 mb-1">
                    <span class="text-2xl sm:text-3xl font-bold text-gray-900">86</span>
                    <span
                        class="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center mb-1 rtl:flex-row-reverse">↗
                        12%</span>
                </div>
                <div class="text-xs text-gray-400">{{ $t('dashboard.metrics.resolved.subtitle') }}</div>
                <svg class="absolute right-4 rtl:left-4 rtl:right-auto top-6 w-12 h-12 text-purple-500 opacity-80"
                    fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clip-rule="evenodd"></path>
                </svg>
            </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 xl:col-span-2 flex flex-col">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-lg font-bold text-gray-900">{{ $t('dashboard.map.title') }}</h2>
                    <div class="flex gap-2 text-gray-400">
                        <button class="hover:text-gray-600">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z">
                                </path>
                            </svg>
                        </button>
                        <button class="hover:text-gray-600">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z">
                                </path>
                            </svg>
                        </button>
                    </div>
                </div>

                <div class="flex-grow min-h-[300px] sm:min-h-[400px] rounded-xl bg-[#5E9182] relative overflow-hidden">
                    <LMap style="height: 100%; min-height: 350px;" :zoom="12" :center="[31.41332, 31.659482]"
                        :use-global-leaflet="false">
                        <LTileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" layer-type="base"
                            name="OpenStreetMap" />
                    </LMap>
                    <div
                        class="absolute bottom-4 left-4 rtl:right-4 rtl:left-auto bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-sm">
                        <div class="flex items-center gap-2 mb-1.5 text-xs text-gray-700 font-medium">
                            <span class="w-2 h-2 rounded-full bg-amber-400"></span> {{
                                $t('dashboard.map.standardIssues') }}
                        </div>
                        <div class="flex items-center gap-2 text-xs text-red-500 font-medium">
                            <span class="w-2 h-2 rounded-full bg-red-500"></span> {{ $t('dashboard.map.criticalIssues')
                            }}
                        </div>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 flex flex-col">
                <div class="flex justify-between items-start mb-6">
                    <h2 class="text-lg font-bold text-gray-900 leading-tight flex-1 pr-2 rtl:pr-0 rtl:pl-2">{{
                        $t('dashboard.recentActions.title') }}</h2>
                    <a href="#"
                        class="text-sm font-semibold text-emerald-600 hover:text-emerald-700 whitespace-nowrap">{{
                            $t('dashboard.actions.viewAll') }}</a>
                </div>

                <div
                    class="hidden sm:grid sm:grid-cols-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                    <div class="col-span-2">{{ $t('dashboard.recentActions.columns.manager') }}</div>
                    <div>{{ $t('dashboard.recentActions.columns.action') }}</div>
                    <div class="text-end">{{ $t('dashboard.recentActions.columns.time') }}</div>
                </div>

                <div class="flex flex-col gap-4 overflow-y-auto">
                    <div v-for="action in recentActions" :key="action.id"
                        class="grid grid-cols-2 sm:grid-cols-4 gap-y-3 sm:gap-y-0 items-center border-b border-gray-50 pb-4 last:border-0 last:pb-0">

                        <div class="col-span-2 flex items-center gap-3">
                            <div
                                class="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold text-sm shrink-0 overflow-hidden">
                                <img v-if="action.avatar" :src="action.avatar" alt="avatar"
                                    class="w-full h-full object-cover" />
                                <span v-else>{{ action.initials }}</span>
                            </div>
                            <div>
                                <div class="text-sm font-semibold text-gray-900">{{ action.name }}</div>
                                <div class="text-xs text-gray-400">{{ $t('dashboard.dummyData.areas.' + action.AreaKey)
                                    }}</div>
                            </div>
                        </div>

                        <div class="col-span-1 flex flex-col items-start gap-1">
                            <div class="text-sm text-gray-700 font-medium">{{ $t('dashboard.dummyData.actions.' +
                                action.actionKey) }}</div>
                            <span :class="['text-[10px] px-2 py-0.5 rounded-md font-bold', action.statusColor]">
                                {{ $t('dashboard.dummyData.status.' + action.statusKey) }}
                            </span>
                        </div>

                        <div
                            class="col-span-1 sm:text-end text-xs text-gray-400 font-medium sm:justify-self-end flex items-center">
                            {{ $t('dashboard.dummyData.time.minutesAgo', [action.timeVal]) }}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
const recentActions = ref([
    {
        id: 1,
        name: 'Alice W.',
        initials: 'AW',
        AreaKey: 'north',
        actionKey: 'approved',
        statusKey: 'resolved',
        statusColor: 'bg-emerald-100 text-emerald-700',
        timeVal: 1,
        avatar: 'https://i.pravatar.cc/150?u=alice'
    },
    {
        id: 2,
        name: 'Bob Chen',
        initials: 'BC',
        AreaKey: 'south',
        actionKey: 'flagged',
        statusKey: 'critical',
        statusColor: 'bg-red-100 text-red-700',
        timeVal: 3,
        avatar: 'https://i.pravatar.cc/150?u=bob'
    },
    {
        id: 3,
        name: 'David K.',
        initials: 'DK',
        AreaKey: 'central',
        actionKey: 'assigned',
        statusKey: 'pending',
        statusColor: 'bg-amber-100 text-amber-700',
        timeVal: 8,
        avatar: 'https://i.pravatar.cc/150?u=david'
    },
    {
        id: 4,
        name: 'Sarah M.',
        initials: 'SM',
        AreaKey: 'east',
        actionKey: 'updated',
        statusKey: 'inProgress',
        statusColor: 'bg-blue-100 text-blue-700',
        timeVal: 8,
        avatar: 'https://i.pravatar.cc/150?u=sarah'
    }
])
</script>