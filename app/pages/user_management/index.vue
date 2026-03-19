<template>
    <div class="min-h-screen bg-[#fcfbfa] font-sans flex flex-col w-full overflow-x-hidden">
        <header class="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">

            <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 sm:gap-5">
                <div class="w-full lg:w-auto">
                    <div
                        class="text-[10px] sm:text-xs font-semibold text-gray-400 mb-1 sm:mb-2 tracking-wide uppercase flex flex-wrap gap-1 items-center">
                        <NuxtLink to="/" class="hover:text-gray-600 transition-colors">{{ $t('common.home') }}
                        </NuxtLink>
                        <span class="pointer-events-none">></span>
                        <span class="text-emerald-600 pointer-events-none">{{ $t('nav.users') }}</span>
                    </div>
                    <h1 class="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">{{ $t('users.title') }}
                    </h1>
                </div>

                <div class="relative w-full lg:w-auto z-[50] group">
                    <svg class="w-4 h-4 sm:w-5 sm:h-5 absolute left-3 sm:left-4 rtl:left-auto rtl:right-3 sm:rtl:right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors duration-300 z-50 pointer-events-none"
                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>

                    <input type="text" v-model="searchQuery" @focus="isSearchDropdownOpen = true"
                        @input="handleSearchInput" @keyup.enter="triggerSearch" :placeholder="$t('users.search')"
                        class="w-full lg:w-64 lg:focus:w-80 pl-10 pr-10 sm:pl-12 sm:pr-12 rtl:pl-10 rtl:pr-10 sm:rtl:pl-12 sm:rtl:pr-12 py-2.5 sm:py-3 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-emerald-300 rounded-xl sm:rounded-2xl outline-none transition-all duration-300 shadow-sm focus:shadow-md focus:ring-4 focus:ring-emerald-500/10 text-slate-700 placeholder:text-slate-400 text-sm sm:text-base font-medium relative z-40" />

                    <button v-if="searchQuery" @click="clearSearch"
                        class="absolute right-2 sm:right-3 rtl:right-auto rtl:left-2 sm:rtl:left-3 top-1/2 -translate-y-1/2 w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-slate-200/50 hover:bg-red-100 text-slate-500 hover:text-red-600 transition-all z-50">
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none"
                            viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <div v-if="isSearchDropdownOpen" @click="isSearchDropdownOpen = false" class="fixed inset-0 z-30">
                    </div>

                    <Transition enter-active-class="transition ease-out duration-200"
                        enter-from-class="opacity-0 translate-y-2 scale-95"
                        enter-to-class="opacity-100 translate-y-0 scale-100"
                        leave-active-class="transition ease-in duration-150"
                        leave-from-class="opacity-100 translate-y-0 scale-100"
                        leave-to-class="opacity-0 translate-y-2 scale-95">

                        <div v-if="isSearchDropdownOpen"
                            class="absolute top-full mt-2 sm:mt-3 left-0 rtl:left-auto rtl:right-0 w-full bg-white border border-slate-100 rounded-xl sm:rounded-2xl shadow-xl shadow-slate-200/50 z-50 overflow-hidden max-h-64 sm:max-h-72 flex flex-col">

                            <ul v-if="searchSuggestions.length > 0" class="py-2 overflow-y-auto custom-scrollbar">
                                <li v-for="suggestion in searchSuggestions" :key="suggestion.id"
                                    @click="selectSearch(suggestion.name)"
                                    class="flex items-center gap-3 px-3 sm:px-4 py-2 sm:py-2.5 mx-2 my-1 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer transition-all group/item">

                                    <div
                                        class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-50 group-hover/item:bg-white flex items-center justify-center text-slate-400 group-hover/item:text-emerald-500 transition-colors shadow-sm border border-slate-100 shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 sm:w-4 sm:h-4"
                                            fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    <span class="truncate">{{ suggestion.name }}</span>
                                </li>
                            </ul>

                            <div v-else
                                class="px-4 py-6 sm:px-6 sm:py-8 flex flex-col items-center justify-center text-center">
                                <div
                                    class="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 rounded-full flex items-center justify-center mb-2 sm:mb-3">
                                    <span class="text-lg sm:text-xl opacity-50">🧭</span>
                                </div>
                                <p class="text-xs sm:text-sm font-bold text-slate-700">{{ $t('areas.index.noAreasFound')
                                    }}</p>
                                <p class="text-[10px] sm:text-xs text-slate-400 mt-1">{{
                                    $t('areas.index.tryDifferentSearch') }}</p>
                            </div>
                        </div>
                    </Transition>
                </div>
            </div>
        </header>

        <div class="flex flex-1 overflow-hidden relative">
            <div v-if="isSidebarOpen" @click="isSidebarOpen = false"
                class="fixed inset-0 bg-slate-900/40 z-30 md:hidden backdrop-blur-sm"></div>

            <aside :class="[
                'bg-white border-r rtl:border-l rtl:border-r-0 border-gray-200 transition-all duration-300 flex flex-col overflow-y-auto overflow-x-hidden z-[70]',
                isSidebarOpen
                    ? 'fixed md:relative inset-y-0 left-0 rtl:left-auto rtl:right-0 w-64 p-5 sm:p-6 shadow-2xl md:shadow-none'
                    : 'hidden md:flex relative w-16 p-4 items-center'
            ]">

                <div
                    :class="['flex items-center mb-6 sm:mb-8', isSidebarOpen ? 'justify-between w-full' : 'justify-center mt-2']">

                    <div v-if="isSidebarOpen" class="flex items-center gap-2 sm:gap-3">
                        <h2 class="font-bold text-gray-900 whitespace-nowrap text-sm sm:text-base">{{
                            $t('users.filters') }}</h2>

                        <button v-if="hasActiveFilters" @click="clearAllFilters"
                            class="text-[9px] sm:text-[10px] font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-md transition-colors uppercase tracking-wider shrink-0">
                            {{ $t('common.clearFilters') }}
                        </button>
                    </div>

                    <button @click="isSidebarOpen = !isSidebarOpen"
                        class="hover:bg-gray-100 p-1.5 rounded-lg transition-colors shrink-0">
                        <v-icon color="green-darken-2"
                            :icon="(isSidebarOpen && $i18n.locale === 'en') || (!isSidebarOpen && $i18n.locale === 'ar') ? 'mdi-chevron-left' : 'mdi-chevron-right'"
                            size="large"></v-icon>
                    </button>
                </div>

                <div v-show="isSidebarOpen" class="w-full transition-opacity duration-300"
                    :class="{ 'opacity-0': !isSidebarOpen }">

                    <div v-for="section in filterSections" :key="section.title" class="mb-6 sm:mb-8">
                        <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 sm:mb-4">
                            {{ section.title }}
                        </h3>
                        <div class="space-y-2 sm:space-y-3">
                            <label v-for="option in section.options" :key="option.value"
                                class="flex items-center gap-3 cursor-pointer group">
                                <input type="radio" v-model="selectedFilters" :value="option.value"
                                    class="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500">
                                <span class="text-sm font-medium text-gray-600 group-hover:text-gray-900">
                                    {{ option.label }}
                                </span>
                            </label>
                        </div>
                    </div>

                    <div class="mb-6 sm:mb-8">
                        <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 sm:mb-4">
                            {{ $t('users.verification') }}
                        </h3>
                        <select v-model="selectedVerification"
                            class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 focus:ring-2 focus:ring-emerald-500 outline-none">
                            <option :value="null">{{ $t('users.allVerification') }}</option>
                            <option :value="true" class="text-emerald-700 font-bold">{{ $t('users.verified') }}</option>
                            <option :value="false" class="text-yellow-700 font-bold">{{ $t('users.unverified') }}
                            </option>
                        </select>
                    </div>

                    <div class="mb-6 sm:mb-8">
                        <h3 class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 sm:mb-4">
                            {{ $t('users.status') }}
                        </h3>
                        <select v-model="selectedStatus"
                            class="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 focus:ring-2 focus:ring-emerald-500 outline-none">
                            <option :value="null">{{ $t('users.allStatuses') }}</option>
                            <option value="active" class="text-emerald-700 font-bold">{{ $t('users.active') }}</option>
                            <option value="inactive" class="text-red-700 font-bold">{{ $t('users.suspended') }}</option>
                        </select>
                    </div>
                </div>
            </aside>

            <main class="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto custom-scrollbar w-full min-w-0">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 sm:mb-6 gap-4">

                    <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        <button @click="isSidebarOpen = true"
                            class="md:hidden p-2 bg-white border border-gray-200 rounded-lg text-gray-600 shadow-sm hover:bg-gray-50 flex items-center justify-center shrink-0">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                        </button>

                        <h2 class="text-lg sm:text-xl font-bold text-gray-900">{{ $t('users.allUsers') }}</h2>

                        <div style="background-color: rgb(50, 50, 50)"
                            class="text-white px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-md inline-flex items-center gap-2 shrink-0">
                            <span class="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-400 animate-pulse"></span>
                            {{ $t('users.count', { count: totalCount }, totalCount) }}
                        </div>
                    </div>

                    <div class="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full md:w-auto shrink-0">

                        <div class="relative w-full sm:w-auto">
                            <div v-if="isExportDropdownOpen" @click="isExportDropdownOpen = false"
                                class="fixed inset-0 z-10"></div>

                            <button @click="isExportDropdownOpen = !isExportDropdownOpen" :disabled="isExporting"
                                class="w-full sm:w-auto justify-center relative z-20 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">

                                <svg v-if="isExporting" class="animate-spin w-4 h-4 text-emerald-600 shrink-0"
                                    xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                        stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                    </path>
                                </svg>

                                <svg v-else class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
                                    viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>

                                {{ isExporting ? $t('users.exporting') : $t('users.export') }}

                                <svg class="w-4 h-4 transition-transform shrink-0"
                                    :class="{ 'rotate-180': isExportDropdownOpen }" fill="none" stroke="currentColor"
                                    viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            <div v-if="isExportDropdownOpen"
                                class="absolute right-0 left-0 sm:left-auto mt-2 w-full sm:w-48 bg-white border border-gray-100 rounded-lg shadow-xl z-30 overflow-hidden">
                                <button @click="exportToPDF('filtered')"
                                    class="w-full text-start px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition-colors border-b border-gray-100">
                                    {{ $t('users.exportFiltered') }}
                                </button>
                                <button @click="exportToPDF('all')"
                                    class="w-full text-start px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition-colors">
                                    {{ $t('users.exportAll') }}
                                </button>
                            </div>
                        </div>

                        <button @click="isAddManagerOpen = true"
                            class="w-full sm:w-auto justify-center px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 flex items-center gap-2 shadow-sm shadow-emerald-200">
                            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 4v16m8-8H4" />
                            </svg>
                            {{ $t('users.addManager') }}
                        </button>

                    </div>
                </div>

                <div
                    class="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col w-full overflow-hidden">

                    <div class="overflow-x-auto custom-scrollbar pb-2 w-full">
                        <table class="w-full table-auto text-start border-collapse whitespace-nowrap">
                            <thead>
                                <tr class="bg-slate-50/80 border-b border-gray-200">
                                    <th
                                        class="px-4 sm:px-6 py-3 sm:py-4 text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start w-max">
                                        {{ $t('users.table.user') }}
                                    </th>
                                    <th
                                        class="px-4 sm:px-6 py-3 sm:py-4 text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.role') }}
                                    </th>
                                    <th
                                        class="px-4 sm:px-6 py-3 sm:py-4 text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.address') }}
                                    </th>
                                    <th
                                        class="px-4 sm:px-6 py-3 sm:py-4 text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.verification') }}
                                    </th>
                                    <th
                                        class="px-4 sm:px-6 py-3 sm:py-4 text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.lastActive') }}
                                    </th>
                                    <th
                                        class="px-4 sm:px-6 py-3 sm:py-4 text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider text-start">
                                        {{ $t('users.table.status') }}
                                    </th>
                                </tr>
                            </thead>

                            <tbody class="divide-y divide-gray-100/80">
                                <template v-if="loading">
                                    <tr v-for="_ in 5" :key="`skeleton-${_}`">
                                        <td colspan="6" class="px-4 sm:px-6 py-2">
                                            <v-skeleton-loader type="list-item-avatar"
                                                style="background: transparent;"></v-skeleton-loader>
                                        </td>
                                    </tr>
                                </template>

                                <template v-else>
                                    <tr v-for="user in users" :key="user.id"
                                        @click="navigateTo(`/user_management/${user.id}`)"
                                        class="hover:bg-slate-50/60 transition-all duration-200 group cursor-pointer">

                                        <td class="px-4 sm:px-6 py-3 sm:py-4 w-max min-w-max">
                                            <div class="flex items-center gap-3">
                                                <div class="relative shrink-0">
                                                    <div class="w-full">
                                                        <img :src="user.avatar"
                                                            class="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-gray-200 object-cover group-hover:border-emerald-300 group-hover:ring-2 group-hover:ring-emerald-50 transition-all duration-300" />
                                                    </div>
                                                </div>
                                                <div class="min-w-0">
                                                    <div
                                                        class="text-xs sm:text-sm font-bold text-slate-900 leading-none mb-1 sm:mb-1.5 group-hover:text-emerald-600 transition-colors truncate">
                                                        {{ user.name }}
                                                    </div>
                                                    <div
                                                        class="text-[10px] sm:text-xs text-slate-500 font-medium truncate">
                                                        {{ user.email }}</div>
                                                </div>
                                            </div>
                                        </td>

                                        <td class="px-4 sm:px-6 py-3 sm:py-4">
                                            <span
                                                :class="['px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold flex items-center w-max gap-1.5 border', user.roleColor]">
                                                <span v-if="user.roleIcon"
                                                    class="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                {{ $t('users.filterOptions.' + user.role.toLowerCase()) }}
                                            </span>
                                        </td>

                                        <td class="px-4 sm:px-6 py-3 sm:py-4">
                                            <div
                                                class="text-xs sm:text-sm font-bold text-slate-900 leading-none truncate max-w-[150px] sm:max-w-[200px]">
                                                {{ user.Area }}
                                            </div>
                                        </td>

                                        <td class="px-4 sm:px-6 py-3 sm:py-4">
                                            <span
                                                :class="['px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold border', user.statusColor]">
                                                {{ user.isVerified ? $t('users.verified') : $t('users.unverified') }}
                                            </span>
                                        </td>

                                        <td
                                            class="px-4 sm:px-6 py-3 sm:py-4 text-[10px] sm:text-xs font-bold text-slate-500">
                                            {{ user.lastActiveDate ? user.lastActiveDate : $t('users.noActivity') }}
                                        </td>

                                        <td class="px-4 sm:px-6 py-3 sm:py-4">
                                            <span :class="[
                                                'px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold border w-max',
                                                user.isActive !== false
                                                    ? 'border-emerald-200 text-emerald-700 bg-emerald-50'
                                                    : 'border-red-200 text-red-700 bg-red-50'
                                            ]">
                                                {{ user.isActive !== false ? $t('users.active') : $t('users.suspended')
                                                }}
                                            </span>
                                        </td>
                                    </tr>
                                </template>
                            </tbody>
                        </table>
                    </div>

                    <div
                        class="px-4 sm:px-6 py-2 sm:py-3 border-t border-gray-100 bg-slate-50/50 mt-auto flex justify-center w-full">
                        <v-pagination v-model="currentPage" :length="totalPages" @update:modelValue="fetchUsers"
                            active-color="primary" density="comfortable" :total-visible="5"></v-pagination>
                    </div>

                </div>
            </main>
        </div>

        <Teleport to="body">
            <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition duration-150 ease-in"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="isAddManagerOpen" class="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" @click="isAddManagerOpen = false">
                    </div>

                    <div
                        class="relative bg-white w-full max-w-2xl rounded-[20px] sm:rounded-[24px] shadow-2xl shadow-emerald-900/10 overflow-hidden animate-in zoom-in-95 duration-200 max-h-[95vh] flex flex-col">

                        <button @click="isAddManagerOpen = false"
                            class="absolute right-4 sm:right-6 rtl:left-4 sm:rtl:left-6 rtl:right-auto top-4 sm:top-6 text-gray-400 hover:text-gray-600 transition-colors z-10 bg-white/80 rounded-full p-1">
                            <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        <div class="p-5 sm:p-8 md:p-10 overflow-y-auto custom-scrollbar">
                            <h2 class="text-xl sm:text-2xl font-black text-gray-900 mb-1 pr-8 rtl:pr-0 rtl:pl-8">{{
                                $t('users.modal.title') }}</h2>
                            <p class="text-xs sm:text-sm font-medium text-gray-500 mb-6 sm:mb-8">{{
                                $t('users.modal.subtitle')
                                }}</p>

                            <form @submit.prevent="submitForm" class="space-y-5 sm:space-y-6">

                                <div v-if="generalError"
                                    class="p-3 sm:p-4 mb-4 text-xs sm:text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                                    {{ generalError }}
                                </div>

                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                    <div class="space-y-1.5 sm:space-y-2">
                                        <label
                                            class="text-[11px] sm:text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.fullName') }}</label>
                                        <input v-model="fullName" type="text"
                                            :placeholder="$t('users.modal.fullNamePlaceholder')" :class="[
                                                'w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                fullNameError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="fullNameError"
                                            class="text-[10px] sm:text-xs font-semibold text-red-500 block mt-1">{{
                                            fullNameError }}</span>
                                    </div>
                                    <div class="space-y-1.5 sm:space-y-2">
                                        <label
                                            class="text-[11px] sm:text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.email') }}</label>
                                        <input v-model="email" type="email"
                                            :placeholder="$t('users.modal.emailPlaceholder')" :class="[
                                                'w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                emailError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="emailError"
                                            class="text-[10px] sm:text-xs font-semibold text-red-500 block mt-1">{{
                                            emailError
                                            }}</span>
                                    </div>
                                </div>

                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                    <div class="space-y-1.5 sm:space-y-2">
                                        <label
                                            class="text-[11px] sm:text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.nationalId') }}</label>
                                        <input v-model="nationalId" type="text"
                                            :placeholder="$t('users.modal.nationalIdPlaceholder')" :class="[
                                                'w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                nationalIdError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="nationalIdError"
                                            class="text-[10px] sm:text-xs font-semibold text-red-500 block mt-1">{{
                                            nationalIdError }}</span>
                                    </div>
                                    <div class="space-y-1.5 sm:space-y-2">
                                        <label
                                            class="text-[11px] sm:text-sm font-black uppercase tracking-widest text-gray-700">{{
                                            $t('users.modal.phone') }}</label>
                                        <input v-model="phoneNumber" type="text"
                                            :placeholder="$t('users.modal.phonePlaceholder')" :class="[
                                                'w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                                phoneNumberError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                            ]" />
                                        <span v-if="phoneNumberError"
                                            class="text-[10px] sm:text-xs font-semibold text-red-500 block mt-1">{{
                                            phoneNumberError }}</span>
                                    </div>
                                </div>

                                <div class="space-y-1.5 sm:space-y-2">
                                    <label
                                        class="text-[11px] sm:text-sm font-black uppercase tracking-widest text-gray-700">{{
                                        $t('users.modal.address') }}</label>
                                    <input v-model="address" type="text"
                                        :placeholder="$t('users.modal.addressPlaceholder')" :class="[
                                            'w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-50 border rounded-xl text-sm outline-none transition-all',
                                            addressError ? 'border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500'
                                        ]" />
                                    <span v-if="addressError"
                                        class="text-[10px] sm:text-xs font-semibold text-red-500 block mt-1">{{
                                        addressError
                                        }}</span>
                                </div>

                                <div
                                    class="p-3 sm:p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex gap-3 sm:gap-4 mt-5 sm:mt-6">
                                    <div class="bg-emerald-500 p-1.5 rounded-full h-fit mt-0.5 shrink-0">
                                        <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor"
                                            viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4
                                            class="text-[11px] sm:text-xs font-black text-emerald-900 uppercase tracking-wider mb-1">
                                            {{ $t('users.modal.systemAccess') }}</h4>
                                        <p class="text-[11px] sm:text-xs font-medium text-emerald-700 leading-relaxed">
                                            {{
                                            $t('users.modal.systemAccessDesc') }}</p>
                                    </div>
                                </div>

                                <div
                                    class="pt-5 sm:pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
                                    <label class="flex items-start sm:items-center gap-3 w-full sm:w-auto">
                                        <v-icon icon="mdi-email" color="#059669"
                                            class="mt-0.5 sm:mt-0 shrink-0"></v-icon>
                                        <div class="text-xs sm:text-sm text-gray-600 leading-snug">
                                            <i18n-t keypath="users.modal.welcomeEmail" tag="span">
                                                <template #strong>
                                                    <span class="font-semibold text-gray-900">{{
                                                        $t('users.modal.welcomeEmailStrong') }}</span>
                                                </template>
                                            </i18n-t>
                                        </div>
                                    </label>

                                    <div class="flex gap-3 w-full sm:w-auto">
                                        <button type="submit" :disabled="isLoading"
                                            class="w-full sm:w-auto justify-center px-6 sm:px-8 py-2.5 sm:py-3 bg-emerald-600 text-white rounded-xl text-xs sm:text-sm font-black uppercase tracking-widest hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                            <span v-if="isLoading">{{ $t('users.modal.creatingBtn') }}</span>
                                            <span v-else>{{ $t('users.modal.createBtn') }}</span>
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </Transition>
        </Teleport>
    </div>
</template>

<script setup lang="ts">
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

definePageMeta({
    ssr: false
})

const { t, locale } = useI18n()
const { getUsers } = useAdminUsers()
const { createManager } = useAdminManager()
const { getCreateManagerSchema } = useValidation()

// Reactive schema wrapper
const schema = computed(() => getCreateManagerSchema())

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema
})

const { value: fullName, errorMessage: fullNameError } = useField<string>('fullName')
const { value: email, errorMessage: emailError } = useField<string>('email')
const { value: nationalId, errorMessage: nationalIdError } = useField<string>('nationalId')
const { value: phoneNumber, errorMessage: phoneNumberError } = useField<string>('phoneNumber')
const { value: address, errorMessage: addressError } = useField<string>('address')

const isLoading = ref(false)
const generalError = ref('')

const submitForm = handleSubmit(async (values) => {
    if (isLoading.value) return
    isLoading.value = true
    generalError.value = ''

    const payload = {
        fullName: values.fullName,
        email: values.email,
        nationalId: values.nationalId,
        phoneNumber: values.phoneNumber,
        address: values.address,
    }

    const res = await createManager(payload)

    if (res.success) {
        isAddManagerOpen.value = false
        resetForm()
        selectedFilters.value = 'Manager'
        currentPage.value = 1
        await fetchUsers()
    } else {
        generalError.value = res.message || t('users.modal.failError')
    }

    isLoading.value = false
})

const isAddManagerOpen = ref(false)
const selectedFilters = ref('')
const isExportDropdownOpen = ref(false)

// --- Search State & Logic ---
const searchQuery = ref('')
const isSearchDropdownOpen = ref(false)
const allUsersList = ref<any[]>([])

// Compute dropdown suggestions based on user input
const searchSuggestions = computed(() => {
    // Return the first 5 users if the search box is empty
    if (!searchQuery.value) {
        return allUsersList.value.slice(0, 5).map((u: any) => ({
            ...u,
            name: u.fullName
        }))
    }

    const query = searchQuery.value.toLowerCase()

    return allUsersList.value.filter((user: any) => {
        const matchName = user.fullName?.toLowerCase().includes(query)
        const matchEmail = user.email?.toLowerCase().includes(query)

        return matchName || matchEmail
    })
        .map((u: any) => ({
            ...u,
            name: u.fullName
        }))
        .slice(0, 10) // Limit to 10 suggestions
})

// Fetch a large list of users specifically for the local search dropdown
const fetchSearchSuggestions = async () => {
    const response = await getUsers({ page: 1, pageSize: 1000 })

    if (response.success && response.users) {
        allUsersList.value = response.users
    }
}

const handleSearchInput = () => {
    isSearchDropdownOpen.value = true
}

const selectSearch = (query: string) => {
    searchQuery.value = query
    isSearchDropdownOpen.value = false
    currentPage.value = 1
    fetchUsers()
}

const clearSearch = () => {
    searchQuery.value = ''
    isSearchDropdownOpen.value = false
    currentPage.value = 1
    fetchUsers()
}
// ----------------------------

const filterSections = computed(() => [
    {
        title: t('users.filterSections.role'),
        options: [
            { label: t('users.filterOptions.citizens'), value: 'Citizen' },
            { label: t('users.filterOptions.workers'), value: 'Worker' },
            { label: t('users.filterOptions.managers'), value: 'Manager' }
        ]
    },
])

const isSidebarOpen = ref(false)

const users = ref<any[]>([])
const loading = ref(false)

// Pagination
const currentPage = ref(1)
const pageSize = ref(5)
const totalPages = ref(0)
const totalCount = ref(0)

onMounted(() => {
    fetchUsers()
    fetchSearchSuggestions() // Load search data on mount
})

watch(selectedFilters, () => {
    currentPage.value = 1
    fetchUsers()
})

const formatRelativeTime = (dateString: string | null) => {
    if (!dateString) return t('users.noActivity') || 'No activity';

    // FIX: Force the browser to recognize the incoming time as Greenwich (UTC)
    // by appending 'Z' if it doesn't already have it.
    const utcDateString = dateString.endsWith('Z') ? dateString : `${dateString}Z`;

    const date = new Date(utcDateString);
    const now = new Date();

    // Get the difference in seconds. Past dates will be negative.
    const diffInSeconds = Math.round((date.getTime() - now.getTime()) / 1000);

    // Initialize native formatter with current locale ('en' or 'ar')
    const rtf = new Intl.RelativeTimeFormat(locale.value, { numeric: 'auto' });

    const absDiff = Math.abs(diffInSeconds);

    if (absDiff < 60) {
        return rtf.format(diffInSeconds, 'second');
    } else if (absDiff < 3600) {
        return rtf.format(Math.round(diffInSeconds / 60), 'minute');
    } else if (absDiff < 86400) {
        return rtf.format(Math.round(diffInSeconds / 3600), 'hour');
    } else if (absDiff < 2592000) { // roughly 30 days
        return rtf.format(Math.round(diffInSeconds / 86400), 'day');
    } else if (absDiff < 31536000) { // roughly 365 days
        return rtf.format(Math.round(diffInSeconds / 2592000), 'month');
    } else {
        return rtf.format(Math.round(diffInSeconds / 31536000), 'year');
    }
};

// 1. Add the new state variable (null means "don't filter by verification")
const selectedVerification = ref<boolean | null>(null)

// 2. Update the watch function to listen to BOTH filters
watch([selectedFilters, selectedVerification], () => {
    currentPage.value = 1
    fetchUsers()
})

const selectedStatus = ref<any>(null)

// 2. Add selectedStatus to your watch array!
watch([selectedFilters, selectedVerification, selectedStatus], () => {
    currentPage.value = 1
    fetchUsers()
})

const clearAllFilters = () => {
    selectedFilters.value = '';
    selectedVerification.value = null;
    selectedStatus.value = null; // Add this line!
    searchQuery.value = '';

    currentPage.value = 1;
    fetchUsers();
};

const hasActiveFilters = computed(() => {
    return selectedFilters.value !== '' ||
        selectedVerification.value !== null ||
        selectedStatus.value !== null || // Add this line!
        searchQuery.value !== '';
});

const fetchUsers = async () => {
    loading.value = true

    // Pass the parameters to the API
    const res = await getUsers({
        role: selectedFilters.value.toLowerCase(),
        searchQuery: searchQuery.value,
        page: currentPage.value,
        verified: selectedVerification.value !== null ? selectedVerification.value : undefined,
        status: selectedStatus.value !== null ? selectedStatus.value : undefined,
        pageSize: pageSize.value
    })

    if (res.success) {
        totalPages.value = res.totalPages || 0
        totalCount.value = res.totalCount || 0

        users.value = res.users?.map((u: any) => ({
            id: u.id,
            name: u.fullName,
            email: u.email,
            avatar: u.profileImage || `/images/users.png`,
            role: u.role,
            roleColor: "bg-gray-100 text-gray-700",
            roleIcon: false,
            Area: u.address || "-",
            dept: "-",
            isVerified: u.verified,
            isActive: u.isActive, // Make sure this is here for the table badge!
            statusColor: u.verified
                ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                : "border-yellow-200 text-yellow-700 bg-yellow-50",
            lastActiveDate: formatRelativeTime(u.lastLogin)
        }))
    }

    loading.value = false
}

const isExporting = ref(false)

const exportToPDF = async (mode: 'all' | 'filtered') => {
    isExportDropdownOpen.value = false
    isExporting.value = true

    try {
        const roleToFetch = mode === 'all' ? '' : selectedFilters.value.toLowerCase()
        const limit = mode === 'all' ? 100000 : (totalCount.value > 0 ? totalCount.value : 1000)

        // UPDATED: Pass all the active filters to the API call if mode is 'filtered'
        const res = await getUsers({
            role: roleToFetch,
            searchQuery: mode === 'all' ? '' : searchQuery.value,
            verified: mode === 'all' ? undefined : (selectedVerification.value !== null ? selectedVerification.value : undefined),
            status: mode === 'all' ? undefined : (selectedStatus.value !== null ? selectedStatus.value : undefined),
            page: 1,
            pageSize: limit
        })

        if (!res.success || !res.users) {
            alert("Failed to fetch the complete user list for export.")
            isExporting.value = false
            return
        }

        const doc = new jsPDF()

        doc.setFontSize(22)
        doc.setTextColor(5, 150, 105)
        doc.setFont("helvetica", "bold")
        doc.text(t('CitiFix User Directory'), 14, 22)

        doc.setFontSize(10)
        doc.setTextColor(100, 100, 100)
        doc.setFont("helvetica", "normal")
        doc.text(`${t('Generated on:')} ${new Date().toLocaleDateString()}`, 14, 30)

        doc.setFontSize(10)
        doc.setTextColor(5, 150, 105)
        let filterText = mode === 'all' ? t('Filter: All Users') : t(`Filter: ${selectedFilters.value}`)
        if (searchQuery.value && mode !== 'all') {
            filterText += ` | Search: "${searchQuery.value}"`
        }
        doc.text(filterText, 14, 35)

        // UPDATED: Added 'Status' to match the new UI table
        const tableColumns = ["Name", "Email", "Area", "Verification", "Status", "Role"]

        const tableRows = res.users.map((u: any) => [
            u.fullName,
            u.email,
            u.address || "-",
            u.verified ? "Verified" : "Unverified",
            u.isActive !== false ? "Active" : "Inactive", // Evaluates Active/Suspended
            u.role
        ])

        autoTable(doc, {
            head: [tableColumns],
            body: tableRows,
            startY: 42,
            theme: 'grid',
            // UPDATED: Adjusted column widths to accommodate the 6th column
            columnStyles: {
                0: { cellWidth: 40 }, // Name
                1: { cellWidth: 50 }, // Email
                2: { cellWidth: 30 }, // Area
                3: { cellWidth: 25 }, // Verification
                4: { cellWidth: 22 }, // Status
                5: { cellWidth: 23 }, // Role
            },
            headStyles: {
                fillColor: [5, 150, 105],
                textColor: [255, 255, 255],
                fontStyle: 'bold'
            },
            styles: {
                fontSize: 7.5, // <--- DECREASED FONT SIZE (was 9)
                cellPadding: 4, // <--- DECREASED PADDING TO MATCH SMALLER FONT (was 5)
                textColor: [50, 50, 50]
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252]
            },
            didDrawPage: function (data) {
                const pageStr = 'Page ' + (doc.internal as any).getNumberOfPages()
                doc.setFontSize(8)
                doc.setTextColor(150, 150, 150)
                doc.text(pageStr, (data.settings.margin as any).left, doc.internal.pageSize.getHeight() - 10)
            }
        })

        let finalY = (doc as any).lastAutoTable.finalY + 15

        if (finalY > doc.internal.pageSize.getHeight() - 40) {
            doc.addPage()
        }

        const filename = mode === 'all' ? 'citifix_all_users.pdf' : `citifix_${selectedFilters.value.toLowerCase()}.pdf`
        doc.save(filename)

    } catch (error) {
        console.error('Failed to generate PDF', error)
        alert('There was an error generating the PDF.')
    } finally {
        isExporting.value = false
    }
}

const triggerSearch = () => {
    isSearchDropdownOpen.value = false; // Hide the suggestions dropdown
    currentPage.value = 1; // Always good to reset to page 1 when searching
    fetchUsers(); // Fetch the main table data with the current searchQuery.value
};
</script>