<template>
    <div class="min-h-screen bg-[#fcfbfa] font-sans flex flex-col w-full">
        <header class="bg-white border-b border-gray-200 px-8">
            <div class="flex justify-between items-center gap-4">
                <div>
                    <div class="text-xs font-semibold text-gray-400 mb-2 tracking-wide uppercase">
                        User Management <span class="mx-1">></span> <span class="text-emerald-600">Suspended
                            Users</span>
                    </div>
                    <div class="flex items-center gap-3">
                        <h1 class="text-3xl font-black tracking-tight text-gray-900">Suspended Users Log</h1>
                        <span
                            class="px-2 py-1 bg-red-50 text-red-600 text-[10px] font-black rounded uppercase border border-red-100">
                            ● 18 Suspended
                        </span>
                    </div>
                    <p class="text-sm text-gray-500 mt-1">Audit trail of account suspensions and disciplinary actions.
                    </p>
                </div>

                <div class="flex items-center gap-3">
                    <button
                        class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors">
                        Export Log
                    </button>
                    <button
                        class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition-colors">
                        View History
                    </button>
                </div>
            </div>
        </header>

        <div class="flex flex-1 overflow-hidden p-8 gap-8">
            <div class="flex-1 space-y-6 overflow-y-auto">
                <div class="flex gap-4">
                    <div class="relative flex-1">
                        <svg class="w-5 h-5 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" placeholder="Search by user, email, or admin..."
                            class="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                    </div>
                    <div class="flex gap-2">
                        <select
                            class="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none min-w-[120px]">
                            <option>All Roles</option>
                        </select>
                        <select
                            class="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none min-w-[140px]">
                            <option>All Reasons</option>
                        </select>
                        <button class="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                            <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div class="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="bg-gray-50/50 border-b border-gray-200">
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    User</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Role</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Suspension Reason</th>
                                <th class="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Suspended By</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100">
                            <tr v-for="user in suspendedUsers" :key="user.id"
                                class="hover:bg-gray-50/50 transition-colors">
                                <td class="px-6 py-4">
                                    <div class="flex items-center gap-3">
                                        <img :src="user.avatar" class="w-10 h-10 rounded-full border border-gray-100" />
                                        <div>
                                            <div class="text-sm font-bold text-gray-900 mb-0.5">{{ user.name }}</div>
                                            <div class="text-xs text-gray-400 font-medium">{{ user.email }}</div>
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <span
                                        class="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded uppercase tracking-wider">
                                        {{ user.role }}
                                    </span>
                                </td>
                                <td class="px-6 py-4">
                                    <span
                                        :class="['px-3 py-1 rounded-full text-[10px] font-bold border', user.reasonColor]">
                                        {{ user.reason }}
                                    </span>
                                </td>
                                <td class="px-6 py-4 flex items-center gap-2 text-xs font-bold text-gray-500">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    {{ user.suspendedBy }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div class="px-6 py-4 border-t border-gray-200 bg-gray-50/50 flex justify-between items-center">
                        <span class="text-xs font-bold text-gray-400">Showing 1-4 of 18 suspended users</span>
                        <div class="flex gap-2">
                            <button
                                class="px-3 py-1.5 bg-white border border-gray-200 rounded text-xs font-bold text-gray-600 hover:bg-gray-50">Previous</button>
                            <button
                                class="px-3 py-1.5 bg-white border border-gray-200 rounded text-xs font-bold text-gray-600 hover:bg-gray-50">Next</button>
                        </div>
                    </div>
                </div>
            </div>

            <aside class="w-80 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col xl:flex">
                <div class="mb-6">
                    <h2 class="text-lg font-black text-gray-900">Security Alerts</h2>
                    <p class="text-xs font-medium text-gray-400">Recent suspicious activity</p>
                </div>

                <div
                    class="space-y-6 relative before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[1px] before:bg-gray-100">
                    <div v-for="alert in securityAlerts" :key="alert.id" class="relative pl-7">
                        <div
                            :class="['absolute left-0 top-1.5 w-[15px] h-[15px] rounded-full border-4 border-white shadow-sm', alert.dotColor]">
                        </div>
                        <div>
                            <div class="text-sm font-bold text-gray-900 leading-tight">
                                <span :class="alert.highlightColor">{{ alert.highlight }}</span> {{ alert.message }}
                            </div>
                            <div class="text-[10px] font-bold text-gray-400 tracking-widest mt-1">
                                {{ alert.time }} • <span class="text-gray-500">Severity: {{ alert.severity }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="mt-auto pt-6">
                    <button
                        class="w-full py-3 border-2 border-emerald-600 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-50 transition-colors">
                        Review All Alerts
                    </button>
                </div>
            </aside>
        </div>
    </div>
</template>

<script setup>
const suspendedUsers = [
    { id: 1, name: 'Sarah Jenkins', email: 's.jenkins@gmail.com', avatar: 'https://i.pravatar.cc/150?u=1', role: 'Citizen', reason: 'Policy Violation', reasonColor: 'bg-red-50 text-red-600 border-red-100', suspendedBy: 'AdminUser' },
    { id: 2, name: 'Mike Ross', email: 'mike.ross@cityfix.com', avatar: 'https://i.pravatar.cc/150?u=2', role: 'Field Technician', reason: 'Inactivity', reasonColor: 'bg-amber-50 text-amber-600 border-amber-100', suspendedBy: 'System' },
    { id: 3, name: 'Elena Rodriguez', email: 'elena.r@outlook.com', avatar: 'https://i.pravatar.cc/150?u=3', role: 'Citizen', reason: 'Spamming Reports', reasonColor: 'bg-red-50 text-red-600 border-red-100', suspendedBy: 'Moderator' },
    { id: 4, name: 'David Chen', email: 'd.chen@cityfix.com', avatar: 'https://i.pravatar.cc/150?u=4', role: 'Dispatcher', reason: 'Security Breach', reasonColor: 'bg-red-50 text-red-600 border-red-100', suspendedBy: 'Super Admin' },
]

const securityAlerts = [
    { id: 1, dotColor: 'bg-red-500', highlight: 'Multiple Failed Logins', highlightColor: 'text-red-600', message: 'detected from IP 192.168.1.X', time: '10 mins ago', severity: 'High' },
    { id: 2, dotColor: 'bg-emerald-500', highlight: 'User @j_doe99', highlightColor: 'text-emerald-600', message: 'flagged for repeated profanity.', time: '45 mins ago', severity: 'Medium' },
    { id: 3, dotColor: 'bg-amber-500', highlight: '', highlightColor: '', message: 'Suspicious report volume from Sector 7 (15 reports/min).', time: '2 hours ago', severity: 'Low' },
    { id: 4, dotColor: 'bg-red-500', highlight: 'Access Denied', highlightColor: 'text-red-600', message: 'on admin route by user ID #8842.', time: 'Yesterday, 6:15 PM', severity: 'High' },
    { id: 5, dotColor: 'bg-emerald-500', highlight: 'Account Locked', highlightColor: 'text-emerald-600', message: 'for David Chen due to 5 failed attempts.', time: 'Oct 15, 2023', severity: 'Medium' },
]
</script>