<script setup lang="ts">
import { computed, watch } from 'vue'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyDashboardStore } from '@/modules/org/store/myDashboardStore'
import { useAuthStore } from '@/modules/auth/store/authStore'
import { staffNav } from '@/modules/org/config/navigation'
import AllocationGauge from '@/modules/org/components/staff_account/AllocationGauge.vue'
import StatusPill from '@/modules/org/components/staff_account/StatusPill.vue'

const orgStore = useOrgStore()
const authStore = useAuthStore()
const store = useMyDashboardStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)
const activeOrgName = computed(() => orgStore.activeOrg?.name ?? 'your workspace')

watch(activeOrgId, (id) => (id ? store.fetchDashboard(id) : store.reset()), { immediate: true })

const retry = () => { if (activeOrgId.value) store.fetchDashboard(activeOrgId.value) }

/* ---------- Header ---------- */
const greeting = computed(() => {
    const h = new Date().getHours()
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
})
const firstName = computed(() => {
    const local = authStore.email?.split('@')[0] ?? ''
    return local ? local.charAt(0).toUpperCase() + local.slice(1) : ''
})

/* ---------- Resource tiles (paths and icons come from the staff nav, so they never drift) ---------- */
const navItem = (key: string) => staffNav.flatMap(s => s.items).find(i => i.key === key)

const tileDefs = [
    { navKey: 'my-compute', label: 'Compute', hint: 'Virtual machines', field: 'compute' },
    { navKey: 'my-databases', label: 'Databases', hint: 'Database instances', field: 'databases' },
    { navKey: 'my-storage', label: 'Storage', hint: 'Buckets', field: 'storageBuckets' },
    { navKey: 'my-functions', label: 'Functions', hint: 'Serverless functions', field: 'functions' },
    { navKey: 'my-ai', label: 'AI & ML', hint: 'Training and models', field: 'aiWorkloads' },
] as const

const tiles = computed(() => tileDefs.map((t) => {
    const item = navItem(t.navKey)
    const count = store.resources[t.field] ?? 0
    return {
        ...t,
        count,
        to: item?.to ?? '/org/my/overview',
        icon: item?.icon ?? '',
        share: store.totalResources ? (count / store.totalResources) * 100 : 0,
    }
}))

/* ---------- KPIs ---------- */
const closest = computed(() =>
    store.allocations
        .filter(a => a.allocated > 0)
        .map(a => ({ label: a.label, pct: Math.min(100, (a.used / a.allocated) * 100) }))
        .sort((a, b) => b.pct - a.pct)[0] ?? null
)

const lastActivity = computed(() =>
    store.activities.reduce<string | null>((latest, a) => (!latest || a.createdAt > latest ? a.createdAt : latest), null)
)

const recentRequests = computed(() => store.requests.slice(0, 4))
const recentActivities = computed(() => store.activities.slice(0, 6))

/* ---------- Formatting ---------- */
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const relTime = (iso: string) => {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000
    const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]]
    for (const [unit, secs] of units) if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit)
    return 'just now'
}
const fullDate = (iso: string) =>
    new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const dotFor = (status: string) =>
    status === 'completed' ? 'bg-emerald-500' : status === 'failed' ? 'bg-red-500' : status === 'queued' ? 'bg-[#879196]' : 'bg-[#ff9900]'
</script>

<template>
    <section class="max-w-7xl space-y-8">

        <!-- Header -->
        <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">My workspace</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">
                    {{ greeting }}<span v-if="firstName">, {{ firstName }}</span>
                </h1>
                <p class="mt-2 text-xs font-bold text-[#545b64]">Here's what's happening in {{ activeOrgName }}.</p>
            </div>
            <div class="flex gap-3 self-start sm:self-auto">
                <router-link to="/org/my/access"
                    class="px-5 py-3 border-2 border-[#232f3e] text-[10px] font-black uppercase tracking-widest hover:bg-[#232f3e] hover:text-white transition-all">
                    My access
                </router-link>
                <router-link to="/org/my/requests"
                    class="px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">
                    Request resources
                </router-link>
            </div>
        </header>

        <!-- Error -->
        <div v-if="store.error" role="alert" class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-red-50 border-2 border-red-200">
            <span class="text-xs font-bold text-red-800">{{ store.error }}</span>
            <button type="button" @click="retry"
                class="px-4 py-2 border-2 border-red-300 text-red-700 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:border-red-600 hover:text-white transition-all">
                Try again
            </button>
        </div>

        <!-- Loading skeleton -->
        <div v-if="store.loading" class="space-y-8 animate-pulse" aria-busy="true" aria-label="Loading your workspace">
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6"><div v-for="n in 4" :key="n" class="h-28 bg-[#eaeded]"></div></div>
            <div class="grid grid-cols-2 lg:grid-cols-5 gap-4"><div v-for="n in 5" :key="n" class="h-32 bg-[#eaeded]"></div></div>
            <div class="grid xl:grid-cols-3 gap-8"><div class="xl:col-span-2 h-56 bg-[#eaeded]"></div><div class="h-56 bg-[#eaeded]"></div></div>
        </div>

        <template v-else>
            <!-- KPIs -->
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <div class="bg-[#232f3e] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                    <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                    <div class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">My resources</div>
                    <div class="text-4xl font-black text-white">{{ store.totalResources }}</div>
                    <div class="mt-2 text-[10px] font-bold text-slate-400">Created by or shared with you</div>
                </div>

                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Active requests</div>
                    <div class="text-4xl font-black text-[#232f3e]">{{ store.activeRequests.length }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">of {{ store.requests.length }} submitted</div>
                </div>

                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Closest to limit</div>
                    <template v-if="closest">
                        <div class="text-4xl font-black" :class="closest.pct >= 90 ? 'text-red-600' : closest.pct >= 75 ? 'text-amber-600' : 'text-[#232f3e]'">
                            {{ Math.round(closest.pct) }}%
                        </div>
                        <div class="mt-2 text-[10px] font-bold text-[#879196] truncate">{{ closest.label }}</div>
                    </template>
                    <template v-else>
                        <div class="text-4xl font-black text-[#c9cfd2]">—</div>
                        <div class="mt-2 text-[10px] font-bold text-[#879196]">No allocation yet</div>
                    </template>
                </div>

                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Last activity</div>
                    <div class="text-2xl font-black text-[#232f3e] leading-tight">{{ lastActivity ? relTime(lastActivity) : '—' }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">{{ store.activities.length }} recent events</div>
                </div>
            </div>

            <!-- Resources -->
            <section>
                <div class="flex items-end justify-between mb-4">
                    <div>
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">My infrastructurex</h2>
                        <p class="text-[10px] font-bold text-[#879196] mt-1">Open an area to manage what you own or can use.</p>
                    </div>
                    <span class="text-[10px] font-black uppercase tracking-widest text-[#879196]">{{ store.totalResources }} total</span>
                </div>

                <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <router-link v-for="t in tiles" :key="t.navKey" :to="t.to"
                        class="group bg-white border-2 border-[#eaeded] hover:border-[#ff9900] p-5 transition-colors">
                        <div class="flex items-start justify-between">
                            <div class="w-9 h-9 bg-[#fafafa] border border-[#eaeded] flex items-center justify-center text-[#ff9900] group-hover:border-[#ff9900]/40 transition-colors">
                                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" :d="t.icon" />
                                </svg>
                            </div>
                            <span class="text-[#c9cfd2] group-hover:text-[#ff9900] group-hover:translate-x-1 transition-all">→</span>
                        </div>
                        <div class="mt-4 text-3xl font-black" :class="t.count ? 'text-[#232f3e]' : 'text-[#c9cfd2]'">{{ t.count }}</div>
                        <div class="text-[10px] font-black uppercase tracking-widest text-[#232f3e] mt-1">{{ t.label }}</div>
                        <div class="text-[10px] font-bold text-[#879196]">{{ t.hint }}</div>
                        <div class="mt-3 h-1 bg-[#eaeded]"><div class="h-full bg-[#ff9900] transition-all duration-700" :style="{ width: t.share + '%' }"></div></div>
                    </router-link>
                </div>

                <p v-if="!store.totalResources" class="mt-4 px-5 py-4 bg-[#fafafa] border-2 border-dashed border-[#eaeded] text-xs font-bold text-[#545b64]">
                    You don't have any resources yet. They will show up here when you create one or your admin shares one with you.
                </p>
            </section>

            <!-- Allocation + requests -->
            <div class="grid xl:grid-cols-3 gap-8 items-start">
                <section class="xl:col-span-2">
                    <div class="flex items-end justify-between mb-4">
                        <div>
                            <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">My allocation</h2>
                            <p class="text-[10px] font-bold text-[#879196] mt-1">Your limits and how much you have used.</p>
                        </div>
                        <router-link to="/org/my/access" class="text-[10px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">View my access →</router-link>
                    </div>

                    <div v-if="!store.allocations.length" class="bg-white border-2 border-[#eaeded] px-8 py-12 text-center">
                        <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">No allocation yet</h3>
                        <p class="text-xs font-bold text-[#545b64] mb-5">Without an allocation you can't create resources. Ask your admin to assign you one.</p>
                        <router-link to="/org/my/requests"
                            class="inline-block px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">
                            Request resources
                        </router-link>
                    </div>

                    <div v-else class="grid sm:grid-cols-2 gap-4">
                        <AllocationGauge v-for="a in store.allocations" :key="a.key"
                            :label="a.label" :used="a.used" :allocated="a.allocated" :unit="a.unit" />
                    </div>
                </section>

                <section class="bg-white border-2 border-[#eaeded]">
                    <div class="flex items-center justify-between px-6 py-4 border-b-2 border-[#eaeded]">
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">My requests</h2>
                        <span v-if="store.activeRequests.length" class="px-2 py-1 bg-amber-50 border border-amber-200 text-[9px] font-black uppercase tracking-widest text-amber-700">
                            {{ store.activeRequests.length }} active
                        </span>
                    </div>

                    <p v-if="!recentRequests.length" class="px-6 py-10 text-center text-xs font-bold text-[#545b64]">You haven't submitted any requests.</p>

                    <ul v-else>
                        <li v-for="r in recentRequests" :key="r.id" class="px-6 py-4 border-b border-[#eaeded] last:border-b-0">
                            <div class="flex items-start justify-between gap-3">
                                <div class="min-w-0">
                                    <div class="text-xs font-black text-[#232f3e] truncate">{{ r.title }}</div>
                                    <div class="mt-1 flex items-center gap-2 text-[10px] font-bold text-[#879196]">
                                        <span class="px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] uppercase tracking-widest">{{ r.resourceType }}</span>
                                        <time :datetime="r.requestedAt" :title="fullDate(r.requestedAt)">{{ relTime(r.requestedAt) }}</time>
                                    </div>
                                </div>
                                <StatusPill :status="r.status" />
                            </div>
                        </li>
                    </ul>

                    <router-link to="/org/my/requests"
                        class="block px-6 py-3 border-t-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] hover:bg-[#fafafa] transition-colors">
                        All requests →
                    </router-link>
                </section>
            </div>

            <!-- Activity + help -->
            <div class="grid xl:grid-cols-3 gap-8 items-start">
                <section class="xl:col-span-2 bg-white border-2 border-[#eaeded]">
                    <div class="flex items-center justify-between px-6 py-4 border-b-2 border-[#eaeded]">
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">Recent activity</h2>
                        <router-link to="/org/my/activity" class="text-[10px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">View all →</router-link>
                    </div>

                    <p v-if="!recentActivities.length" class="px-6 py-12 text-center text-xs font-bold text-[#545b64]">
                        Nothing yet. Actions on your resources will appear here.
                    </p>

                    <ol v-else class="px-6 py-6 ml-2 border-l-2 border-[#eaeded] space-y-6 relative left-[1px]">
                        <li v-for="a in recentActivities" :key="a.id" class="relative pl-6">
                            <span class="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full border-2 border-white" :class="dotFor(a.status)"></span>
                            <div class="flex items-start justify-between gap-3">
                                <div class="min-w-0">
                                    <div class="text-xs font-black text-[#232f3e]">{{ a.title }}</div>
                                    <p class="text-[11px] font-bold text-[#545b64] mt-0.5">{{ a.description }}</p>
                                    <div class="mt-1.5 flex items-center gap-2 text-[10px] font-bold text-[#879196]">
                                        <span class="px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] uppercase tracking-widest">{{ a.resourceType }}</span>
                                        <time :datetime="a.createdAt" :title="fullDate(a.createdAt)">{{ relTime(a.createdAt) }}</time>
                                    </div>
                                </div>
                                <StatusPill :status="a.status" />
                            </div>
                        </li>
                    </ol>
                </section>

                <aside class="bg-[#fafafa] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                    <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                    <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-3">Need something?</h2>
                    <p class="text-xs font-bold text-[#545b64] mb-6">
                        Missing a permission, or running short on capacity? Send your admin a request and track the answer here.
                    </p>
                    <div class="space-y-3">
                        <router-link to="/org/my/requests"
                            class="block text-center py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">
                            Request resources
                        </router-link>
                        <router-link to="/org/my/access"
                            class="block text-center py-3 border-2 border-[#232f3e] text-[10px] font-black uppercase tracking-widest hover:bg-[#232f3e] hover:text-white transition-all">
                            See what I can do
                        </router-link>
                    </div>
                </aside>
            </div>
        </template>
    </section>
</template>