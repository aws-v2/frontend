<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrgStore } from '../store/orgStore'
import { useFacilityStore, totalAllowance, availableOf, committedPct } from '../store/facilityStore'
import { facilityDefs, fmtQty, type FacilityKey } from '../config/facility'
import FacilityBar from '../components/credits/FacilityBar.vue'
import LedgerTypeBadge from '../components/credits/LedgerTypeBadge.vue'
import AlertThresholdsModal from '../components/credits/AlertThresholdsModal.vue'
import MemberAvatar from '../components/member/MemberAvatar.vue'
import UsageMeter from '../components/UsageMeter.vue'

const route = useRoute()
const router = useRouter()
const orgStore = useOrgStore()
const store = useFacilityStore()

watch(() => orgStore.activeOrg?.id, () => { if (!store.facilities) store.fetchFacilities() }, { immediate: true })

const def = computed(() => facilityDefs.find(d => d.key === route.params.facilityKey))
const f = computed(() => (def.value && store.facilities ? store.facilities[def.value.key as FacilityKey] : null))

/* ---------- Tabs ---------- */
const tabs = [
    { key: 'budgets', label: 'Member budgets' },
    { key: 'ledger', label: 'Ledger' },
    { key: 'reservations', label: 'Reservations' },
] as const
type TabKey = (typeof tabs)[number]['key']

const activeTab = computed<TabKey>(() => tabs.find(t => t.key === route.query.tab)?.key ?? 'budgets')
const setTab = (k: TabKey) => router.replace({ query: { ...route.query, tab: k } })

/* ---------- Member budgets ---------- */
const palette = ['#232f3e', '#ff9900', '#10b981', '#6366f1', '#ec4899']
const budgeted = computed(() => (f.value?.members ?? []).filter(m => m.budget !== null))
const allocated = computed(() => budgeted.value.reduce((s, m) => s + (m.budget ?? 0), 0))
const unallocated = computed(() => (f.value ? totalAllowance(f.value) - allocated.value : 0))
const colorOf = (id: string) => {
    const i = budgeted.value.findIndex(m => m.memberId === id)
    return i >= 0 ? palette[i % palette.length] : null
}
const wPct = (n: number) => (f.value ? Math.max(0, (n / totalAllowance(f.value)) * 100) : 0)
const manageable = computed(() => ['cpu_hours', 'gpu_hours', 'storage_gb'].includes(def.value?.key ?? ''))

/* ---------- Ledger / reservations ---------- */
const typeFilter = ref('all')
const ledgerRows = computed(() =>
    store.ledger.filter(e => e.key === def.value?.key && (typeFilter.value === 'all' || e.type === typeFilter.value))
)
const ledgerTypes = computed(() => [...new Set(store.ledger.filter(e => e.key === def.value?.key).map(e => e.type))])
const resRows = computed(() => store.reservations.filter(r => r.key === def.value?.key))

const alertsOpen = ref(false)

const daysUntil = (iso: string) => Math.max(0, Math.ceil((+new Date(iso) - Date.now()) / 864e5))
const fmtWhen = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const signed = (n: number) => `${n > 0 ? '+' : '−'}${fmtQty(Math.abs(n))}`
</script>

<template>
    <section class="max-w-6xl">
        <router-link to="/org/credits"
            class="inline-block mb-8 text-[10px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors">
            ← Back to credit facilities
        </router-link>

        <div v-if="!def" class="bg-white border-2 border-[#eaeded] px-8 py-16 text-center">
            <h2 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Facility not found</h2>
        </div>

        <div v-else-if="store.loading || !f" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Loading facility…</div>

        <template v-else>
            <header class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
                <div>
                    <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">{{ def.label }}</h1>
                    <p class="mt-2 text-xs font-bold text-[#545b64]">{{ def.hint }} · resets in {{ daysUntil(f.resetsAt) }} days</p>
                </div>
                <div class="flex gap-3 self-start">
                    <button type="button" id="edit_alerts_btn" @click="alertsOpen = true"
                        class="px-5 py-3 border-2 border-[#232f3e] text-[10px] font-black uppercase tracking-widest hover:bg-[#232f3e] hover:text-white transition-all">
                        Alerts
                    </button>
                    <router-link to="/org/requests"
                        class="px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">
                        Request more
                    </router-link>
                </div>
            </header>

            <!-- Summary -->
            <div class="bg-white border-2 border-[#eaeded] p-6 mb-8">
                <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
                    <div>
                        <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-2">Allowance</div>
                        <div class="text-3xl font-black text-[#232f3e]">{{ fmtQty(totalAllowance(f)) }}<span class="text-sm text-[#879196]"> {{ def.unit }}</span></div>
                        <div class="text-[10px] font-bold text-[#879196] mt-1">Base {{ fmtQty(f.base) }}<span v-for="t in f.topUps" :key="t.expiresAt"> + {{ fmtQty(t.amount) }} top-up</span></div>
                    </div>
                    <div>
                        <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-2">Consumed</div>
                        <div class="text-3xl font-black text-[#232f3e]">{{ fmtQty(f.consumed) }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-2">Reserved</div>
                        <div class="text-3xl font-black text-[#ff9900]">{{ fmtQty(f.reserved) }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-2">Available</div>
                        <div class="text-3xl font-black text-emerald-600">{{ fmtQty(availableOf(f)) }}</div>
                    </div>
                </div>

                <FacilityBar tall :total="totalAllowance(f)" :consumed="f.consumed" :reserved="f.reserved" :thresholds="f.alerts" />

                <div class="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[10px] font-bold text-[#879196]">
                    <span>{{ Math.round(committedPct(f)) }}% committed</span>
                    <span>Alerts at {{ f.alerts.length ? f.alerts.map(a => a + '%').join(', ') : 'none' }}</span>
                    <span v-for="t in f.topUps" :key="t.expiresAt" class="text-[#b36b00]">
                        Top-up {{ fmtQty(t.amount) }} {{ def.unit }} expires {{ fmtDay(t.expiresAt) }}<span v-if="t.ref"> ({{ t.ref }})</span>
                    </span>
                </div>
            </div>

            <!-- Tabs -->
            <div class="flex gap-1 border-b-2 border-[#eaeded] mb-8 overflow-x-auto" role="tablist">
                <button v-for="t in tabs" :key="t.key" type="button" role="tab" :aria-selected="activeTab === t.key" @click="setTab(t.key)"
                    class="px-5 py-3 -mb-[2px] text-[11px] font-black uppercase tracking-widest border-b-4 whitespace-nowrap transition-colors"
                    :class="activeTab === t.key ? 'text-[#232f3e] border-[#ff9900]' : 'text-[#879196] border-transparent hover:text-[#232f3e]'">
                    {{ t.label }}
                </button>
            </div>

            <!-- Member budgets -->
            <div v-if="activeTab === 'budgets'" class="space-y-6">
                <div v-if="budgeted.length" class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-4">How the allowance is divided</div>
                    <div class="flex h-4 w-full border border-[#eaeded] overflow-hidden">
                        <div v-for="m in budgeted" :key="m.memberId" :style="{ width: wPct(m.budget!) + '%', background: colorOf(m.memberId)! }"
                            :title="`${m.name}: ${fmtQty(m.budget!)}`"></div>
                        <div class="bg-[#fafafa]" :style="{ width: wPct(unallocated) + '%' }" title="Unallocated reserve"></div>
                    </div>
                </div>

                <div v-else class="bg-[#fafafa] border-2 border-[#eaeded] px-6 py-5 text-xs font-bold text-[#545b64]">
                    Members don't have separate budgets for {{ def.label }}. Everyone draws from the shared organization allowance, and usage is shown below.
                </div>

                <div class="bg-white border-2 border-[#eaeded] overflow-x-auto">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="border-b-2 border-[#eaeded]">
                                <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Member</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Budget</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Used</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest min-w-[10rem]">Of budget</th>
                                <th class="px-6 py-4"><span class="sr-only">Manage</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="m in f.members" :key="m.memberId" class="border-b border-[#eaeded]">
                                <td class="px-6 py-4">
                                    <div class="flex items-center gap-3">
                                        <i v-if="colorOf(m.memberId)" class="w-2.5 h-2.5 shrink-0" :style="{ background: colorOf(m.memberId)! }"></i>
                                        <MemberAvatar :name="m.name" />
                                        <div>
                                            <router-link :to="{ name: 'org-member-details', params: { memberId: m.memberId } }"
                                                class="text-xs font-black text-[#232f3e] uppercase tracking-wider hover:text-[#ff9900] transition-colors">{{ m.name }}</router-link>
                                            <div class="text-[9px] font-black uppercase tracking-widest text-[#879196]">{{ m.type }}</div>
                                        </div>
                                    </div>
                                </td>
                                <td class="px-4 py-4 text-xs font-black text-[#232f3e]">
                                    <template v-if="m.budget !== null">{{ fmtQty(m.budget) }}</template>
                                    <span v-else class="text-[10px] font-bold text-[#879196]">{{ m.type === 'founder' ? 'Draws from reserve' : 'Shared pool' }}</span>
                                </td>
                                <td class="px-4 py-4 text-xs font-bold text-[#545b64]">{{ fmtQty(m.used) }} {{ def.unit }}</td>
                                <td class="px-4 py-4">
                                    <UsageMeter v-if="m.budget !== null" :used="m.used" :limit="m.budget" />
                                    <span v-else class="text-[10px] font-bold text-[#879196]">—</span>
                                </td>
                                <td class="px-6 py-4 text-right">
                                    <router-link v-if="manageable && m.type === 'associate'"
                                        :to="{ name: 'org-member-allocations', params: { memberId: m.memberId } }"
                                        class="text-[9px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">Manage</router-link>
                                </td>
                            </tr>

                            <tr v-if="budgeted.length" class="bg-[#fafafa]">
                                <td class="px-6 py-4 text-xs font-black text-[#232f3e] uppercase tracking-wider">Unallocated reserve</td>
                                <td class="px-4 py-4 text-xs font-black text-[#232f3e]">{{ fmtQty(unallocated) }}</td>
                                <td colspan="3" class="px-4 py-4 text-[10px] font-bold text-[#879196]">Not assigned to anyone. The founder's usage is drawn from here.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Ledger -->
            <div v-else-if="activeTab === 'ledger'" class="bg-white border-2 border-[#eaeded]">
                <div class="flex flex-wrap gap-2 px-6 py-4 border-b-2 border-[#eaeded]">
                    <button v-for="t in ['all', ...ledgerTypes]" :key="t" type="button" @click="typeFilter = t"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                        :class="typeFilter === t ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                        {{ t }}
                    </button>
                </div>

                <div v-if="!ledgerRows.length" class="px-8 py-14 text-center text-xs font-bold text-[#545b64]">No ledger entries.</div>

                <div v-else class="overflow-x-auto">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="border-b-2 border-[#eaeded]">
                                <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">When</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Type</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Member</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Details</th>
                                <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="e in ledgerRows" :key="e.id" class="border-b border-[#eaeded] last:border-b-0 hover:bg-[#fafafa] transition-colors">
                                <td class="px-6 py-3 text-[11px] font-bold text-[#879196] whitespace-nowrap">{{ fmtWhen(e.at) }}</td>
                                <td class="px-4 py-3"><LedgerTypeBadge :type="e.type" /></td>
                                <td class="px-4 py-3 text-xs font-bold text-[#545b64]">{{ e.memberName ?? '—' }}</td>
                                <td class="px-4 py-3 text-xs font-bold text-[#545b64]">
                                    {{ e.note }}<span v-if="e.ref" class="ml-2 px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] text-[9px] font-black text-[#232f3e]">{{ e.ref }}</span>
                                </td>
                                <td class="px-6 py-3 text-xs font-black text-right whitespace-nowrap" :class="e.amount > 0 ? 'text-emerald-600' : 'text-[#232f3e]'">
                                    {{ signed(e.amount) }} {{ def.unit }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="px-6 py-3 border-t-2 border-[#eaeded] text-[10px] font-bold text-[#879196]">
                    The ledger is append-only. Corrections appear as new entries, never edits.
                </div>
            </div>

            <!-- Reservations -->
            <div v-else class="bg-white border-2 border-[#eaeded]">
                <div v-if="!resRows.length" class="px-8 py-14 text-center">
                    <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Nothing is reserved</h3>
                    <p class="text-xs font-bold text-[#545b64]">Running resources hold credit here until it is consumed or released.</p>
                </div>

                <div v-else class="overflow-x-auto">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="border-b-2 border-[#eaeded]">
                                <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Resource</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Member</th>
                                <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Since</th>
                                <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest text-right">Held</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="r in resRows" :key="r.id" class="border-b border-[#eaeded]">
                                <td class="px-6 py-4 text-xs font-black text-[#232f3e]">{{ r.resource }}</td>
                                <td class="px-4 py-4 text-xs font-bold text-[#545b64]">{{ r.memberName }}</td>
                                <td class="px-4 py-4 text-xs font-bold text-[#879196]">{{ fmtWhen(r.since) }}</td>
                                <td class="px-6 py-4 text-xs font-black text-[#ff9900] text-right">{{ fmtQty(r.amount) }} {{ def.unit }}</td>
                            </tr>
                            <tr class="bg-[#fafafa]">
                                <td colspan="3" class="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#232f3e]">Total reserved</td>
                                <td class="px-6 py-4 text-xs font-black text-[#232f3e] text-right">{{ fmtQty(resRows.reduce((s, r) => s + r.amount, 0)) }} {{ def.unit }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <AlertThresholdsModal :open="alertsOpen" :facility-key="def.key" :current="f.alerts" @close="alertsOpen = false" />
        </template>
    </section>
</template>