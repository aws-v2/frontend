<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyDatabasesStore , needsAttention, type DatabaseSummary } from '../../store/myDatabaseStore'
import AllocationGauge from '@/modules/org/components/staff_account/AllocationGauge.vue'
import DatabaseCard from '@/modules/org/components/staff_account/DatabaseCard.vue'

const orgStore = useOrgStore()
const store = useMyDatabasesStore()

const orgId = computed(() => orgStore.activeOrg?.id)
const orgName = computed(() => orgStore.activeOrg?.name ?? 'your workspace')

watch(orgId, (id) => (id ? store.fetchDatabases(id) : store.reset()), { immediate: true })

// Poll while something is being created, then stop
let timer: number | undefined
watch(() => store.hasTransitional, (on) => {
    window.clearInterval(timer)
    if (on) timer = window.setInterval(() => { if (orgId.value) store.fetchDatabases(orgId.value, true) }, 8000)
}, { immediate: true })
onBeforeUnmount(() => window.clearInterval(timer))

const retry = () => { if (orgId.value) store.fetchDatabases(orgId.value) }

/* ---------- Filters ---------- */
const filter = ref('all')     // all | online | stopped | attention | mine | assigned | engine:<name>
const search = ref('')

const matches = (d: DatabaseSummary, f: string) => {
    if (f.startsWith('engine:')) return d.engine === f.slice(7)
    switch (f) {
        case 'online': return d.status === 'available'
        case 'stopped': return d.status === 'stopped'
        case 'attention': return needsAttention(d)
        case 'mine': return d.createdByMe
        case 'assigned': return d.assignedToMe && !d.createdByMe
        default: return true
    }
}

const engineLabel: Record<string, string> = { postgresql: 'PostgreSQL', mysql: 'MySQL', mongodb: 'MongoDB' }

const filters = computed(() => {
    const base = [
        { key: 'all', label: 'All' }, { key: 'online', label: 'Online' }, { key: 'stopped', label: 'Stopped' },
        { key: 'attention', label: 'Needs attention' }, { key: 'mine', label: 'Created by me' }, { key: 'assigned', label: 'Assigned to me' },
    ]
    const engines = [...new Set(store.databases.map(d => d.engine))]
        .map(e => ({ key: `engine:${e}`, label: engineLabel[e] ?? e }))
    return [...base, ...engines].map(f => ({ ...f, count: store.databases.filter(d => matches(d, f.key)).length }))
})

const rows = computed(() => {
    const q = search.value.trim().toLowerCase()
    return store.databases
        .filter(d => matches(d, filter.value))
        .filter(d => !q || d.name.toLowerCase().includes(q) || d.engine.includes(q) || (d.host ?? '').toLowerCase().includes(q))
})

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 })
</script>

<template>
    <section class="max-w-7xl space-y-8">

        <!-- Header -->
        <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">My infrastructure</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">Databases</h1>
                <p class="mt-2 text-xs font-bold text-[#545b64]">Databases you created or that were shared with you in {{ orgName }}.</p>
            </div>
            <router-link :to="{ path: '/org/my/requests', query: { type: 'database' } }" id="request_db_btn"
                class="px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors self-start sm:self-auto">
                Request a database
            </router-link>
        </header>

        <!-- Errors -->
        <div v-if="store.error" role="alert" class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-red-50 border-2 border-red-200">
            <span class="text-xs font-bold text-red-800">{{ store.error }}</span>
            <button type="button" @click="retry"
                class="px-4 py-2 border-2 border-red-300 text-red-700 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:border-red-600 hover:text-white transition-all">Try again</button>
        </div>

        <!-- Loading skeleton -->
        <div v-if="store.loading" class="space-y-8 animate-pulse" aria-busy="true" aria-label="Loading your databases">
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6"><div v-for="n in 4" :key="n" class="h-28 bg-[#eaeded]"></div></div>
            <div class="grid sm:grid-cols-2 gap-4"><div v-for="n in 2" :key="n" class="h-28 bg-[#eaeded]"></div></div>
            <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-6"><div v-for="n in 3" :key="n" class="h-64 bg-[#eaeded]"></div></div>
        </div>

        <template v-else-if="!store.error">
            <!-- KPIs -->
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <div class="bg-[#232f3e] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                    <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                    <div class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">My databases</div>
                    <div class="text-4xl font-black text-white">{{ store.summary.total }}</div>
                    <div class="mt-2 text-[10px] font-bold text-slate-400">{{ store.summary.stopped }} stopped</div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Online</div>
                    <div class="text-4xl font-black text-emerald-600">{{ store.summary.online }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">Accepting connections</div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Storage used</div>
                    <div class="text-4xl font-black text-[#232f3e]">{{ fmt(store.summary.storageUsedGb) }}<span class="text-sm text-[#879196]"> GB</span></div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">of {{ fmt(store.summary.storageAllocatedGb) }} GB provisioned</div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Needs attention</div>
                    <div class="text-4xl font-black" :class="store.summary.attention ? 'text-amber-600' : 'text-[#232f3e]'">{{ store.summary.attention }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">Failed, in maintenance or nearly full</div>
                </div>
            </div>

            <!-- Allocation -->
            <section>
                <div class="flex items-end justify-between mb-4">
                    <div>
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">My database allocation</h2>
                        <p class="text-[10px] font-bold text-[#879196] mt-1">How many databases you can own, and the storage you share across them.</p>
                    </div>
                    <router-link to="/org/my/access" class="text-[10px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">View my access →</router-link>
                </div>

                <div v-if="!store.allocations.length" class="bg-white border-2 border-dashed border-[#eaeded] px-8 py-8 text-center text-xs font-bold text-[#545b64]">
                    You don't have a database allocation yet. Ask your admin to assign you one.
                </div>
                <div v-else class="grid sm:grid-cols-2 gap-4">
                    <AllocationGauge v-for="a in store.allocations" :key="a.key" :label="a.label" :used="a.used" :allocated="a.allocated" :unit="a.unit" />
                </div>
            </section>

            <!-- Permission notice -->
            <p v-if="store.databases.length && !store.capabilities.canConnect"
                class="px-5 py-4 bg-[#fff4e0] border-2 border-[#ffd699] text-xs font-bold text-[#b36b00]">
                You can see your databases but you don't have permission to connect to them.
                <router-link to="/org/my/access" class="underline font-black">See my access</router-link>
            </p>

            <!-- Toolbar -->
            <div v-if="store.databases.length" class="space-y-4">
                <div class="relative w-full lg:max-w-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg class="h-4 w-4 text-[#879196]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input v-model="search" type="text" placeholder="Search name, engine or host" aria-label="Search databases"
                        class="block w-full pl-10 pr-3 py-2.5 bg-white border-2 border-[#eaeded] text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none focus:border-[#232f3e] transition-colors" />
                </div>
                <div class="flex flex-wrap gap-2">
                    <button v-for="f in filters" :key="f.key" type="button" @click="filter = f.key" :aria-pressed="filter === f.key"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                        :class="filter === f.key ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                        {{ f.label }} <span class="opacity-60">{{ f.count }}</span>
                    </button>
                </div>
            </div>

            <!-- Empty -->
            <div v-if="!store.databases.length" class="bg-white border-2 border-[#eaeded] px-8 py-16 text-center">
                <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">No databases yet</h3>
                <p class="text-xs font-bold text-[#545b64] max-w-md mx-auto mb-6">
                    Databases you create, or that your admin shares with you, will show up here. You can ask for one now.
                </p>
                <router-link :to="{ path: '/org/my/requests', query: { type: 'database' } }"
                    class="inline-block px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">Request a database</router-link>
            </div>

            <div v-else-if="!rows.length" class="bg-white border-2 border-[#eaeded] px-8 py-12 text-center text-xs font-bold text-[#545b64]">
                No databases match your filters.
            </div>

            <div v-else class="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                <DatabaseCard v-for="d in rows" :key="d.id" :db="d" :can-connect="store.capabilities.canConnect" />
            </div>
        </template>
    </section>
</template>