<script setup lang="ts">
import { computed, watch } from 'vue'
import { useOrgStore } from '../store/orgStore'
import { useFacilityStore, totalAllowance, availableOf, committedPct } from '../store/facilityStore'
import { facilityDefs, facilityDef, fmtQty } from '../config/facility'
import FacilityBar from '../components/credits/FacilityBar.vue'
import LedgerTypeBadge from '../components/credits/LedgerTypeBadge.vue'

const orgStore = useOrgStore()
const store = useFacilityStore()

watch(() => orgStore.activeOrg?.id, () => store.fetchFacilities(), { immediate: true })

const cards = computed(() =>
    store.facilities ? facilityDefs.map(d => ({ def: d, f: store.facilities![d.key] })) : []
)
const attention = computed(() => cards.value.filter(c => committedPct(c.f) >= 90))
const recent = computed(() => store.ledger.slice(0, 6))

const daysUntil = (iso: string) => Math.max(0, Math.ceil((+new Date(iso) - Date.now()) / 864e5))
const fmtWhen = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const signed = (n: number) => `${n > 0 ? '+' : '−'}${fmtQty(Math.abs(n))}`
const tone = (pct: number) => pct >= 100 ? 'text-red-600' : pct >= 90 ? 'text-red-600' : pct >= 75 ? 'text-amber-600' : 'text-[#879196]'
</script>

<template>
    <section class="max-w-7xl space-y-8">
        <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">Finance</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">Credit facilities</h1>
                <p class="mt-2 text-xs font-bold text-[#545b64]">
                    What {{ orgStore.activeOrg?.name }} can use each month, what is spent, and how it is divided.
                </p>
            </div>
            <router-link to="/org/requests"
                class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors self-start sm:self-auto">
                Request more
            </router-link>
        </header>

        <div v-if="attention.length" role="status" class="px-5 py-4 bg-red-50 border-2 border-red-200 text-xs font-bold text-red-800">
            Running low:
            <span v-for="(c, i) in attention" :key="c.def.key">
                {{ c.def.label }} is {{ Math.round(committedPct(c.f)) }}% committed<span v-if="i < attention.length - 1">, </span>
            </span>.
            <router-link to="/org/requests" class="ml-1 underline font-black">Request more</router-link>
        </div>

        <div v-if="store.loading || !store.facilities" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Loading facilities…</div>

        <template v-else>
            <!-- Legend -->
            <div class="flex flex-wrap gap-x-6 gap-y-2 text-[9px] font-black uppercase tracking-widest text-[#545b64]">
                <span class="flex items-center gap-2"><i class="w-3 h-3 bg-[#232f3e] inline-block"></i> Consumed</span>
                <span class="flex items-center gap-2"><i class="w-3 h-3 bg-[#ff9900] inline-block"></i> Reserved by running resources</span>
                <span class="flex items-center gap-2"><i class="w-3 h-3 border border-[#c9cfd2] inline-block"></i> Available</span>
            </div>

            <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                <router-link v-for="c in cards" :key="c.def.key" :to="{ name: 'org-credit-details', params: { facilityKey: c.def.key } }"
                    class="group bg-white border-2 border-[#eaeded] hover:border-[#ff9900] p-6 transition-colors">
                    <div class="flex items-start justify-between gap-3">
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">{{ c.def.label }}</h2>
                        <span class="text-[10px] font-black" :class="tone(committedPct(c.f))">{{ Math.round(committedPct(c.f)) }}% committed</span>
                    </div>

                    <div class="mt-4 text-3xl font-black text-[#232f3e]">
                        {{ fmtQty(availableOf(c.f)) }}<span class="text-sm text-[#879196]"> {{ c.def.unit }} available</span>
                    </div>

                    <div class="mt-4"><FacilityBar :total="totalAllowance(c.f)" :consumed="c.f.consumed" :reserved="c.f.reserved" :thresholds="c.f.alerts" /></div>

                    <div class="mt-4 grid grid-cols-3 gap-2 text-[10px] font-bold text-[#879196]">
                        <div><div class="uppercase tracking-widest text-[9px]">Consumed</div><div class="text-xs font-black text-[#232f3e]">{{ fmtQty(c.f.consumed) }}</div></div>
                        <div><div class="uppercase tracking-widest text-[9px]">Reserved</div><div class="text-xs font-black text-[#232f3e]">{{ fmtQty(c.f.reserved) }}</div></div>
                        <div><div class="uppercase tracking-widest text-[9px]">Allowance</div><div class="text-xs font-black text-[#232f3e]">{{ fmtQty(totalAllowance(c.f)) }}</div></div>
                    </div>

                    <div class="mt-5 pt-4 border-t border-[#eaeded] flex items-center justify-between text-[10px] font-bold text-[#879196]">
                        <span>
                            Resets in {{ daysUntil(c.f.resetsAt) }}d<span v-if="c.f.topUps.length"> · includes top-up</span>
                        </span>
                        <span class="font-black uppercase tracking-widest text-[#ff9900] group-hover:translate-x-1 transition-transform">Details →</span>
                    </div>
                </router-link>
            </div>

            <!-- Recent activity -->
            <div class="bg-white border-2 border-[#eaeded]">
                <div class="px-6 py-4 border-b-2 border-[#eaeded] text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e]">Recent activity</div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left">
                        <tbody>
                            <tr v-for="e in recent" :key="e.id" class="border-b border-[#eaeded] last:border-b-0">
                                <td class="px-6 py-3 text-[11px] font-bold text-[#879196] whitespace-nowrap">{{ fmtWhen(e.at) }}</td>
                                <td class="px-4 py-3 text-xs font-black text-[#232f3e] uppercase tracking-wider whitespace-nowrap">{{ facilityDef(e.key).label }}</td>
                                <td class="px-4 py-3"><LedgerTypeBadge :type="e.type" /></td>
                                <td class="px-4 py-3 text-xs font-bold text-[#545b64]">{{ e.note }}</td>
                                <td class="px-6 py-3 text-xs font-black text-right whitespace-nowrap" :class="e.amount > 0 ? 'text-emerald-600' : 'text-[#232f3e]'">
                                    {{ signed(e.amount) }} {{ facilityDef(e.key).unit }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </template>
    </section>
</template>