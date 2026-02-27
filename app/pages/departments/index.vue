<template>
    <div class="min-h-screen bg-[#fcfbfa] font-sans text-gray-900 w-full flex flex-col">

        <header class="p-6 lg:p-8 border-b border-gray-200 bg-white/50">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">

                <div>
                    <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                        <span>Departments</span> <span class="mx-1">></span> <span class="text-emerald-600">Public
                            Works</span>
                    </div>
                    <div class="flex items-center gap-4 mb-1">
                        <h1 class="text-3xl font-black tracking-tight text-gray-900">Public Works</h1>
                        <span
                            class="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase flex items-center gap-1.5">
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
                        </span>
                    </div>
                    <p class="text-gray-500 text-sm font-medium">Downtown District • Main Operations Hub</p>
                </div>

                <div class="flex items-center gap-3">
                    <button
                        class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors">
                        Edit Details
                    </button>
                    <button
                        class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-sm shadow-emerald-200">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4">
                            </path>
                        </svg>
                        Add Staff Member
                    </button>
                </div>
            </div>
        </header>

        <div class="flex-1 flex flex-col xl:flex-row">

            <div class="flex-1 p-6 lg:p-8 border-r border-gray-200">

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

                    <div
                        class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div>
                            <div class="text-gray-500 text-sm font-semibold mb-1">Total Staff</div>
                            <div class="flex items-center gap-2">
                                <span class="text-3xl font-bold text-gray-900">34</span>
                                <span class="text-sm font-bold text-emerald-600 flex items-center">↗ +2</span>
                            </div>
                        </div>
                        <div
                            class="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z">
                                </path>
                            </svg>
                        </div>
                    </div>

                    <div
                        class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div>
                            <div class="text-gray-500 text-sm font-semibold mb-1">Pending Reports</div>
                            <div class="flex items-center gap-2">
                                <span class="text-3xl font-bold text-gray-900">12</span>
                                <span class="text-sm font-bold text-red-500 flex items-center gap-1">! High</span>
                            </div>
                        </div>
                        <div class="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2">
                                </path>
                            </svg>
                        </div>
                    </div>

                    <div
                        class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div>
                            <div class="text-gray-500 text-sm font-semibold mb-1">Resolution Rate</div>
                            <div class="flex items-center gap-2">
                                <span class="text-3xl font-bold text-gray-900">94%</span>
                                <span class="text-sm font-bold text-emerald-600 flex items-center">↑ 1.2%</span>
                            </div>
                        </div>
                        <div
                            class="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div class="relative w-full max-w-md">
                        <svg class="w-5 h-5 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                        <input type="text" placeholder="Search staff by name or role..."
                            class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white" />
                    </div>

                    <div class="flex gap-3">
                        <button
                            class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z">
                                </path>
                            </svg>
                            Filter
                        </button>
                        <button
                            class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                            </svg>
                            Export
                        </button>
                    </div>
                </div>

                <div class="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">

                    <div
                        class="grid grid-cols-12 gap-4 px-6 py-4 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-widest bg-gray-50/50">
                        <div class="col-span-4">Name</div>
                        <div class="col-span-3">Role</div>
                        <div class="col-span-3">Assigned Area</div>
                        <div class="col-span-2">Status</div>
                    </div>

                    <div class="divide-y divide-gray-100">
                        <div v-for="staff in staffMembers" :key="staff.id"
                            class="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50/50 transition-colors">

                            <div class="col-span-4 flex items-center gap-3">
                                <img :src="staff.avatar" :alt="staff.name"
                                    class="w-10 h-10 rounded-full object-cover border border-gray-100" />
                                <div>
                                    <div class="font-bold text-gray-900">{{ staff.name }}</div>
                                    <div class="text-xs text-gray-500 font-medium">{{ staff.email }}</div>
                                </div>
                            </div>

                            <div class="col-span-3">
                                <span :class="['px-2.5 py-1 rounded-md text-xs font-bold', staff.roleColor]">
                                    {{ staff.role }}
                                </span>
                            </div>

                            <div class="col-span-3">
                                <div class="text-sm font-semibold text-gray-900">{{ staff.area }}</div>
                                <div v-if="staff.subArea" class="text-xs text-gray-500 font-medium">{{ staff.subArea }}
                                </div>
                            </div>

                            <div class="col-span-2">
                                <span
                                    :class="['px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 w-max border', staff.statusColor]">
                                    <span :class="['w-1.5 h-1.5 rounded-full', staff.statusDot]"></span>
                                    {{ staff.status }}
                                </span>
                            </div>

                        </div>
                    </div>

                    <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center bg-gray-50/50">
                        <div class="text-sm text-gray-500 font-medium">Showing 1-4 of 34 staff members</div>
                        <div class="flex gap-2">
                            <button
                                class="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-md text-sm font-semibold hover:bg-white bg-transparent disabled:opacity-50">Previous</button>
                            <button
                                class="px-3 py-1.5 border border-gray-200 text-gray-800 rounded-md text-sm font-semibold hover:bg-gray-50 bg-white shadow-sm">Next</button>
                        </div>
                    </div>

                </div>
            </div>

            <div class="w-full xl:w-96 bg-white flex flex-col h-full border-l border-gray-200">

                <div class="p-6 lg:p-8 border-b border-gray-100 bg-gray-50/30">
                    <h2 class="text-lg font-bold text-gray-900 mb-1">Recent Activity</h2>
                    <p class="text-sm text-gray-500 font-medium">Latest actions by department staff</p>
                </div>

                <div class="p-6 lg:p-8 flex-1 overflow-y-auto">
                    <div class="relative border-l-2 border-gray-100 ml-3 space-y-8">

                        <div v-for="(activity, index) in recentActivities" :key="index" class="relative pl-6">
                            <span
                                :class="['absolute -left-[9px] top-1 w-4 h-4 rounded-full border-4 border-white', activity.isRecent ? 'bg-emerald-500' : 'bg-gray-300']"></span>

                            <p class="text-sm text-gray-800 mb-1 leading-relaxed">
                                <span class="font-bold text-gray-900">{{ activity.user }}</span>
                                {{ activity.action }}
                                <span v-if="activity.target"
                                    class="font-bold text-emerald-600 cursor-pointer hover:underline">{{ activity.target
                                    }}</span>
                                {{ activity.suffix }}
                            </p>

                            <div class="text-xs text-gray-400 font-medium">{{ activity.time }}</div>
                        </div>

                    </div>
                </div>

                <div class="p-6 border-t border-gray-100 text-center bg-gray-50/30">
                    <button class="text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors">
                        View All Activity
                    </button>
                </div>

            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
// Data for Staff Table
const staffMembers = ref([
    {
        id: 1,
        name: 'Sarah Jenkins',
        email: 's.jenkins@cityfix.com',
        avatar: 'https://i.pravatar.cc/150?img=47',
        role: 'Lead',
        roleColor: 'bg-purple-50 text-purple-700',
        area: 'Sector 4',
        subArea: '(North)',
        status: 'Active',
        statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        statusDot: 'bg-emerald-500'
    },
    {
        id: 2,
        name: 'Mike Ross',
        email: 'm.ross@cityfix.com',
        avatar: 'https://i.pravatar.cc/150?img=11',
        role: 'Field Technician',
        roleColor: 'bg-blue-50 text-blue-700',
        area: 'Sector 1',
        subArea: '(Central)',
        status: 'On Leave',
        statusColor: 'bg-gray-50 text-gray-700 border-gray-200',
        statusDot: 'bg-gray-400'
    },
    {
        id: 3,
        name: 'Elena Rodriguez',
        email: 'e.rod@cityfix.com',
        avatar: 'https://i.pravatar.cc/150?img=32',
        role: 'Dispatcher',
        roleColor: 'bg-amber-50 text-amber-700',
        area: 'Headquarters',
        subArea: '',
        status: 'Active',
        statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        statusDot: 'bg-emerald-500'
    },
    {
        id: 4,
        name: 'David Chen',
        email: 'd.chen@cityfix.com',
        avatar: 'https://i.pravatar.cc/150?img=12',
        role: 'Field Technician',
        roleColor: 'bg-blue-50 text-blue-700',
        area: 'Sector 3',
        subArea: '(East)',
        status: 'Idle',
        statusColor: 'bg-amber-50 text-amber-700 border-amber-100',
        statusDot: 'bg-amber-500'
    }
])

// Data for Recent Activity Sidebar
const recentActivities = ref([
    {
        user: 'Sarah J.',
        action: 'assigned',
        target: 'Ticket #9921',
        suffix: 'to Mike R.',
        time: '2 mins ago',
        isRecent: true // highlights the dot green
    },
    {
        user: 'Dispatch',
        action: 'sent high-priority alert for',
        target: 'Water Main Break',
        suffix: 'at 5th & Elm.',
        time: '1 hour ago',
        isRecent: false
    },
    {
        user: 'Elena R.',
        action: 'updated status of',
        target: 'Ticket #8840',
        suffix: 'to Resolved.',
        time: '3 hours ago',
        isRecent: false
    },
    {
        user: 'New staff',
        action: 'member',
        target: 'Mark T.',
        suffix: 'added to Sector 2.',
        time: 'Yesterday, 4:30 PM',
        isRecent: false
    },
    {
        user: 'Weekly report',
        action: 'generated by System.',
        target: '',
        suffix: '',
        time: 'Yesterday, 9:00 AM',
        isRecent: false
    }
])
</script>