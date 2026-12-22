<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOrgStore } from '../store/orgStore'
import { useResourceRequestStore, isPartial, type RequestStatus } from '../store/resourceRequestStore'
import { facilityDefs, facilityDef, type FacilityKey } from '../config/facility'
import RequestStatusBadge from '../components/requests/RequestStatusBadge.vue'
import NewRequestModal from '../components/requests/NewRequestModal.vue'
import UsageMeter from '../components/UsageMeter.vue'

const router = useRouter()
const orgStore = useOrgStore()
const store = useResourceRequestStore()

watch(() => orgStore.activeOrg?.id, () => store.fetchRequests(), { immediate: true })

const filter = ref<'all' | RequestStatus>('all')
const modalOpen = ref(false)
const preselect = ref<FacilityKey | null>(null)

const openModal = (key?: FacilityKey) => { preselect.value = key ?? null; modalOpen.value = true }
const openRequest = (id: string) => router.push({ name: 'org-request-details', params: { requestId: id } })

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const duration = (ms: number) => {
    const h = ms / 36e5
    return h < 24 ? `${Math.max(1, Math.round(h))}h` : `${(h / 24).toFixed(1)}d`
}

const stats = computed(() => {
    const r = store.requests
    const decided = r.filter(x => x.decidedAt)
    const avg = decided.length
        ? decided.reduce((s, x) => s + (+new Date(x.decidedAt!) - +new Date(x.createdAt)), 0) / decided.length
        : 0
    return {
        pending: r.filter(x => x.status === 'pending').length,
        approved: r.filter(x => x.status === 'approved').length,
        declined: r.filter(x => x.status === 'rejected').length,
        avg: decided.length ? duration(avg) : '—',
    }
})

const tabs = computed(() => (['all', 'pending', 'approved', 'rejected', 'cancelled'] as const).map(k => ({
    key: k,
    label: k === 'rejected' ? 'Declined' : k,
    count: k === 'all' ? store.requests.length : store.requests.filter(r => r.status === k).length,
})))

const rows = computed(() =>
    store.requests
        .filter(r => filter.value === 'all' || r.status === filter.value)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
)

const chip = (key: FacilityKey, n: number) => `${facilityDef(key).label} ${n.toLocaleString()} ${facilityDef(key).unit}`
const pctUsed = (k: FacilityKey) => store.facility[k].used / store.facility[k].allowance
</script>

<template>
    <section class="max-w-7xl space-y-8">
        <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">Infrastructure</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">Resource requests</h1>
                <p class="mt-2 text-xs font-bold text-[#545b64]">
                    Ask Serwin for more capacity for {{ orgStore.activeOrg?.name }}, and track the answer.
                </p>
            </div>
            <button type="button" id="new_request_btn" @click="openModal()"
                class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors self-start sm:self-auto">
                New request
            </button>
        </header>

        <!-- Stats -->
        <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <div class="bg-[#232f3e] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                <div class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Pending</div>
                <div class="text-4xl font-black text-white">{{ stats.pending }}</div>
                <div class="mt-2 text-[10px] font-bold text-slate-400">Awaiting a decision</div>
            </div>
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Approved</div>
                <div class="text-4xl font-black text-[#232f3e]">{{ stats.approved }}</div>
                <div class="mt-2 text-[10px] font-bold text-[#879196]">In full or in part</div>
            </div>
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Declined</div>
                <div class="text-4xl font-black text-[#232f3e]">{{ stats.declined }}</div>
                <div class="mt-2 text-[10px] font-bold text-[#879196]">Not granted</div>
            </div>
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Avg. decision time</div>
                <div class="text-4xl font-black text-[#232f3e]">{{ stats.avg }}</div>
                <div class="mt-2 text-[10px] font-bold text-[#879196]">From submission to answer</div>
            </div>
        </div>

        <div class="grid xl:grid-cols-3 gap-8 items-start">
            <!-- Requests -->
            <div class="xl:col-span-2 bg-white border-2 border-[#eaeded]">
                <div class="flex flex-wrap gap-2 px-6 py-4 border-b-2 border-[#eaeded]">
                    <button v-for="t in tabs" :key="t.key" type="button" @click="filter = t.key"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                        :class="filter === t.key ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                        {{ t.label }} <span class="opacity-60">{{ t.count }}</span>
                    </button>
                </div>

                <div v-if="store.loading" class="px-8 py-14 text-center text-[10px] font-black uppercase tracking-widest text-[#879196]">Loading requests…</div>

                <div v-else-if="!rows.length" class="px-8 py-16 text-center">
                    <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">
                        {{ store.requests.length ? 'No requests with this status' : 'No requests yet' }}
                    </h3>
                    <p class="text-xs font-bold text-[#545b64]">Need more capacity? Submit your first request.</p>
                </div>

                <div v-else class="overflow-x-auto">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="border-b-2 border-[#eaeded]">
                                <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Request</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Resources</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Submitted</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Status</th>
                                <th class="px-6 py-4"><span class="sr-only">Open</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="r in rows" :key="r.id" tabindex="0" @click="openRequest(r.id)" @keydown.enter="openRequest(r.id)"
                                class="border-b border-[#eaeded] hover:bg-[#fafafa] focus:bg-[#fafafa] focus:outline-none cursor-pointer transition-colors group">
                                <td class="px-6 py-4">
                                    <router-link :to="{ name: 'org-request-details', params: { requestId: r.id } }" @click.stop
                                        class="text-xs font-black text-[#232f3e] uppercase tracking-wider hover:text-[#ff9900] transition-colors">{{ r.ref }}</router-link>
                                    <div class="text-[10px] font-bold text-[#879196]">{{ r.term === 'recurring' ? 'Every month' : 'One-time' }}</div>
                                </td>
                                <td class="px-4 py-4">
                                    <div class="flex flex-wrap gap-1.5">
                                        <span v-for="i in r.items.slice(0, 2)" :key="i.key"
                                            class="px-2 py-1 bg-[#fafafa] border border-[#eaeded] text-[9px] font-bold text-[#232f3e]">{{ chip(i.key, i.requested) }}</span>
                                        <span v-if="r.items.length > 2" class="px-2 py-1 border border-[#eaeded] text-[9px] font-black text-[#545b64]">+{{ r.items.length - 2 }} more</span>
                                    </div>
                                </td>
                                <td class="px-4 py-4 text-xs font-bold text-[#545b64] whitespace-nowrap">{{ fmtDate(r.createdAt) }}</td>
                                <td class="px-4 py-4"><RequestStatusBadge :status="r.status" :partial="isPartial(r)" /></td>
                                <td class="px-6 py-4 text-right">
                                    <svg class="w-4 h-4 inline text-[#879196] group-hover:text-[#ff9900] group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M9 5l7 7-7 7" />
                                    </svg>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Facility headroom -->
            <aside class="bg-[#fafafa] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-1">Current facility</h2>
                <p class="text-[10px] font-bold text-[#879196] mb-6">Where you stand this month.</p>

                <div class="space-y-6">
                    <div v-for="d in facilityDefs" :key="d.key">
                        <UsageMeter :label="d.label" :used="store.facility[d.key].used" :limit="store.facility[d.key].allowance" :unit="d.unit" />
                        <button v-if="pctUsed(d.key) >= 0.7" type="button" @click="openModal(d.key)"
                            class="mt-2 text-[9px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">
                            {{ Math.round(pctUsed(d.key) * 100) }}% used · Request more
                        </button>
                    </div>
                </div>
            </aside>
        </div>

        <NewRequestModal :open="modalOpen" :preselect="preselect" @close="modalOpen = false" @created="openRequest" />
    </section>
</template>