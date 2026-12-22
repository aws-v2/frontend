<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useOrgStore } from '../store/orgStore'
import { useFacilityStore, totalAllowance } from '../store/facilityStore'
import { useUsageStore, usageMembers, isLevel, dayKey, type UsageRecord } from '../store/usageStore'
import { facilityDefs, fmtQty, type FacilityKey } from '../config/facility'
import StackedBarChart from '../components/usage/StackedBarChart.vue'
import UtilizationChart from '../components/UtilizationChart.vue'

const orgStore = useOrgStore()
const facilityStore = useFacilityStore()
const store = useUsageStore()

watch(() => orgStore.activeOrg?.id, () => {
    store.fetchUsage()
    if (!facilityStore.facilities) facilityStore.fetchFacilities()
}, { immediate: true })

/* ---------- Controls ---------- */
type Range = '7d' | '30d' | 'this' | 'last'
const key = ref<FacilityKey>('cpu_hours')
const range = ref<Range>('30d')
const groupBy = ref<'member' | 'service'>('member')
const compare = ref(true)

const ranges: { key: Range; label: string }[] = [
    { key: '7d', label: '7 days' }, { key: '30d', label: '30 days' },
    { key: 'this', label: 'This month' }, { key: 'last', label: 'Last month' },
]

const def = computed(() => facilityDefs.find(d => d.key === key.value)!)
const level = computed(() => isLevel(key.value))
const facility = computed(() => facilityStore.facilities?.[key.value] ?? null)
const allowance = computed(() => (facility.value ? totalAllowance(facility.value) : null))

/* ---------- Dates ---------- */
const sod = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const label = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const fmtDay = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

const period = computed(() => {
    const today = sod(new Date())
    let start: Date, end: Date
    if (range.value === '7d') { start = addDays(today, -6); end = today }
    else if (range.value === '30d') { start = addDays(today, -29); end = today }
    else if (range.value === 'this') { start = new Date(today.getFullYear(), today.getMonth(), 1); end = today }
    else { start = new Date(today.getFullYear(), today.getMonth() - 1, 1); end = new Date(today.getFullYear(), today.getMonth(), 0) }
    const days = Math.round((+end - +start) / 864e5) + 1
    return { start, end, days }
})
const dates = (start: Date, n: number) => Array.from({ length: n }, (_, i) => dayKey(addDays(start, i)))

/* ---------- Data ---------- */
const recs = computed(() => store.records?.[key.value] ?? [])
const index = computed(() => {
    const m = new Map<string, UsageRecord[]>()
    for (const r of recs.value) {
        const list = m.get(r.date)
        list ? list.push(r) : m.set(r.date, [r])
    }
    return m
})
const totalOn = (date: string) => (index.value.get(date) ?? []).reduce((s, r) => s + r.value, 0)
const nameOf = (id: string) => usageMembers.find(m => m.id === id)?.name ?? id

const palette = ['#232f3e', '#ff9900', '#10b981', '#6366f1', '#ec4899', '#14b8a6']
const memberIds = computed(() => [...new Set(recs.value.map(r => r.memberId))])
const serviceNames = computed(() => [...new Set(recs.value.map(r => r.service))])
const series = computed(() =>
    groupBy.value === 'member'
        ? memberIds.value.map((id, i) => ({ key: id, label: nameOf(id), color: palette[i % palette.length] }))
        : serviceNames.value.map((s, i) => ({ key: s, label: s, color: palette[i % palette.length] }))
)

const days = computed(() =>
    dates(period.value.start, period.value.days).map((date) => {
        const parts: Record<string, number> = {}
        let total = 0
        for (const r of index.value.get(date) ?? []) {
            const k = groupBy.value === 'member' ? r.memberId : r.service
            parts[k] = (parts[k] ?? 0) + r.value
            total += r.value
        }
        return { date, label: label(date), total: +total.toFixed(1), parts }
    })
)

/* ---------- KPIs ---------- */
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
const total = computed(() => sum(days.value.map(d => d.total)))
const avg = computed(() => total.value / period.value.days)
const peak = computed(() => days.value.reduce((p, d) => (d.total > p.total ? d : p), days.value[0] ?? { label: '-', total: 0 }))

const prevTotal = computed(() => {
    const prevEnd = addDays(period.value.start, -1)
    const prevStart = addDays(prevEnd, -(period.value.days - 1))
    return sum(dates(prevStart, period.value.days).map(totalOn))
})
const delta = computed(() =>
    compare.value && !level.value && prevTotal.value > 0 ? ((total.value - prevTotal.value) / prevTotal.value) * 100 : null
)

// Projection for flow resources: month-to-date plus the last 7 days' pace for the remaining days
const month = computed(() => {
    const today = sod(new Date())
    const first = new Date(today.getFullYear(), today.getMonth(), 1)
    const dim = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
    const mtd = sum(dates(first, today.getDate()).map(totalOn))
    const last7 = sum(dates(addDays(today, -6), 7).map(totalOn)) / 7
    return { today, dim, mtd, last7, projected: mtd + last7 * (dim - today.getDate()) }
})
const runOut = computed(() => {
    if (level.value || !allowance.value || month.value.projected <= allowance.value || !month.value.last7) return null
    const left = Math.max(0, allowance.value - month.value.mtd)
    return addDays(month.value.today, Math.floor(left / month.value.last7))
})

const levelNow = computed(() => totalOn(dayKey(sod(new Date()))))
const levelEnd = computed(() => days.value.at(-1)?.total ?? 0)
const levelChange = computed(() => levelEnd.value - (days.value[0]?.total ?? 0))

const kpis = computed(() => {
    const u = def.value.unit
    if (level.value) {
        return [
            { label: 'Held now', value: `${fmtQty(levelNow.value)} ${u}`, hint: 'Across buckets, databases and disks', tone: '' },
            { label: 'Change in period', value: `${levelChange.value >= 0 ? '+' : '−'}${fmtQty(Math.abs(levelChange.value))} ${u}`, hint: `${period.value.days} days`, tone: '' },
            { label: 'Headroom', value: allowance.value ? `${fmtQty(allowance.value - levelNow.value)} ${u}` : '—', hint: allowance.value ? `of ${fmtQty(allowance.value)} ${u} allowance` : '', tone: '' },
            { label: 'Peak', value: `${fmtQty(peak.value.total)} ${u}`, hint: peak.value.label, tone: '' },
        ]
    }
    const over = allowance.value ? month.value.projected > allowance.value : false
    return [
        { label: 'Consumed', value: `${fmtQty(total.value)} ${u}`, hint: delta.value === null ? `${period.value.days} days` : `${delta.value >= 0 ? '+' : '−'}${Math.abs(Math.round(delta.value))}% vs previous period`, tone: delta.value === null ? '' : delta.value > 0 ? 'text-amber-600' : 'text-emerald-600' },
        { label: 'Daily average', value: `${fmtQty(avg.value)} ${u}`, hint: 'Per day in this period', tone: '' },
        { label: 'Projected month-end', value: `${fmtQty(month.value.projected)} ${u}`, hint: allowance.value ? (runOut.value ? `Runs out ~${fmtDay(runOut.value)}` : `Within ${fmtQty(allowance.value)} ${u} allowance`) : 'At the last 7 days pace', tone: over ? 'text-red-600' : '' },
        { label: 'Peak day', value: `${fmtQty(peak.value.total)} ${u}`, hint: peak.value.label, tone: '' },
    ]
})

/* ---------- Breakdowns ---------- */
const basis = computed(() => (level.value ? levelEnd.value : total.value))

const memberRows = computed(() => {
    const totals: Record<string, number> = {}
    const use = level.value ? (days.value.slice(-1)) : days.value
    for (const d of use)
        for (const r of index.value.get(d.date) ?? []) totals[r.memberId] = (totals[r.memberId] ?? 0) + r.value
    return memberIds.value
        .map((id, i) => ({ id, name: nameOf(id), value: totals[id] ?? 0, color: palette[i % palette.length] }))
        .map(r => ({ ...r, share: basis.value ? (r.value / basis.value) * 100 : 0 }))
        .sort((a, b) => b.value - a.value)
})

const topRows = computed(() => store.top[key.value].map(t => ({ ...t, value: t.share * basis.value })))

const insights = computed(() => {
    const out: { tone: 'warn' | 'info'; text: string }[] = []
    const u = def.value.unit, f = facility.value
    if (runOut.value) out.push({ tone: 'warn', text: `At the current pace ${def.value.label} will run out around ${fmtDay(runOut.value)}. Request more or lower member budgets.` })
    f?.members.filter(m => m.budget && m.used / m.budget >= 0.85).forEach(m =>
        out.push({ tone: 'warn', text: `${m.name} has used ${Math.round((m.used / m.budget!) * 100)}% of their ${def.value.label} budget.` }))
    if (f && f.reserved > 0) out.push({ tone: 'info', text: `${fmtQty(f.reserved)} ${u} is reserved by running resources and not yet consumed.` })
    store.idle[key.value].forEach(i => out.push({ tone: 'info', text: `${i.name} (${i.owner}): ${i.note}.` }))
    return out
})

/* ---------- Export ---------- */
const exportCsv = () => {
    const header = ['date', ...series.value.map(s => s.label), 'total']
    const rows = days.value.map(d => [d.date, ...series.value.map(s => +(d.parts[s.key] ?? 0).toFixed(2)), d.total].join(','))
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `usage-${key.value}-${range.value}.csv`
    a.click()
    URL.revokeObjectURL(url)
}

const chip = (on: boolean) => on
    ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]'
    : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'
</script>

<template>
    <section class="max-w-7xl space-y-8">
        <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">Finance</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">Usage analytics</h1>
                <p class="mt-2 text-xs font-bold text-[#545b64]">Where {{ orgStore.activeOrg?.name }}'s capacity goes, and where it is heading.</p>
            </div>
            <button type="button" id="export_usage_btn" @click="exportCsv" :disabled="!store.records"
                class="px-6 py-3 border-2 border-[#232f3e] text-[10px] font-black uppercase tracking-widest hover:bg-[#232f3e] hover:text-white transition-all self-start sm:self-auto disabled:opacity-40">
                Export CSV
            </button>
        </header>

        <!-- Controls -->
        <div class="space-y-4">
            <div class="flex flex-wrap gap-2">
                <button v-for="d in facilityDefs" :key="d.key" type="button" @click="key = d.key" :aria-pressed="key === d.key"
                    class="px-4 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors" :class="chip(key === d.key)">{{ d.label }}</button>
            </div>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div class="flex flex-wrap gap-2">
                    <button v-for="r in ranges" :key="r.key" type="button" @click="range = r.key" :aria-pressed="range === r.key"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors" :class="chip(range === r.key)">{{ r.label }}</button>
                </div>
                <button v-if="!level" type="button" @click="compare = !compare" role="switch" :aria-checked="compare"
                    class="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#545b64]">
                    <span class="relative w-10 h-5 border-2 transition-colors" :class="compare ? 'bg-[#ff9900] border-[#ff9900]' : 'bg-white border-[#eaeded]'">
                        <span class="absolute top-0.5 w-3 h-3 transition-all" :class="compare ? 'left-[22px] bg-white' : 'left-0.5 bg-[#879196]'"></span>
                    </span>
                    Compare to previous period
                </button>
            </div>
        </div>

        <div v-if="store.loading || !store.records" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Loading usage…</div>

        <template v-else>
            <!-- KPIs -->
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <div v-for="(k, i) in kpis" :key="k.label" class="p-6 border-2 relative overflow-hidden"
                    :class="i === 0 ? 'bg-[#232f3e] border-[#232f3e]' : 'bg-white border-[#eaeded]'">
                    <div v-if="i === 0" class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                    <div class="text-[10px] font-black uppercase tracking-widest mb-3" :class="i === 0 ? 'text-slate-400' : 'text-[#879196]'">{{ k.label }}</div>
                    <div class="text-3xl font-black" :class="i === 0 ? 'text-white' : (k.tone && k.label !== 'Consumed' ? k.tone : 'text-[#232f3e]')">{{ k.value }}</div>
                    <div class="mt-2 text-[10px] font-bold" :class="i === 0 ? (k.tone || 'text-slate-400') : (k.tone || 'text-[#879196]')">{{ k.hint }}</div>
                </div>
            </div>

            <!-- Chart -->
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">
                        {{ level ? `${def.label} held per day` : `${def.label} consumed per day` }}
                    </h2>
                    <div v-if="!level" class="flex gap-2">
                        <button type="button" @click="groupBy = 'member'" class="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border-2 transition-colors" :class="chip(groupBy === 'member')">By member</button>
                        <button type="button" @click="groupBy = 'service'" class="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border-2 transition-colors" :class="chip(groupBy === 'service')">By service</button>
                    </div>
                </div>

                <UtilizationChart v-if="level" :points="days.map(d => ({ label: d.label, value: d.total }))" :unit="def.unit" color="#10b981" />
                <StackedBarChart v-else :days="days" :series="series" :unit="def.unit"
                    :ref-line="allowance ? allowance / month.dim : null" />
            </div>

            <!-- Breakdowns -->
            <div class="grid xl:grid-cols-2 gap-8">
                <div class="bg-white border-2 border-[#eaeded]">
                    <div class="px-6 py-4 border-b-2 border-[#eaeded] text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e]">By member</div>
                    <ul>
                        <li v-for="m in memberRows" :key="m.id" class="px-6 py-4 border-b border-[#eaeded] last:border-b-0">
                            <div class="flex items-center justify-between gap-3 mb-2">
                                <router-link :to="{ name: 'org-member-details', params: { memberId: m.id } }"
                                    class="flex items-center gap-2 text-xs font-black text-[#232f3e] uppercase tracking-wider hover:text-[#ff9900] transition-colors">
                                    <i v-if="!level && groupBy === 'member'" class="w-2.5 h-2.5 inline-block" :style="{ background: m.color }"></i>{{ m.name }}
                                </router-link>
                                <span class="text-xs font-black text-[#232f3e]">{{ fmtQty(m.value) }} {{ def.unit }} <span class="text-[#879196] font-bold">· {{ Math.round(m.share) }}%</span></span>
                            </div>
                            <div class="h-1.5 bg-[#eaeded]"><div class="h-full bg-[#ff9900]" :style="{ width: m.share + '%' }"></div></div>
                        </li>
                    </ul>
                </div>

                <div class="bg-white border-2 border-[#eaeded]">
                    <div class="px-6 py-4 border-b-2 border-[#eaeded] text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e]">Top resources</div>
                    <ul>
                        <li v-for="(t, i) in topRows" :key="t.name" class="flex items-center gap-4 px-6 py-4 border-b border-[#eaeded] last:border-b-0">
                            <span class="w-6 text-[10px] font-black text-[#879196]">{{ i + 1 }}</span>
                            <div class="flex-1 min-w-0">
                                <div class="text-xs font-black text-[#232f3e] truncate">{{ t.name }}</div>
                                <div class="text-[10px] font-bold text-[#879196]">{{ t.service }} · {{ t.owner }}</div>
                            </div>
                            <span class="text-xs font-black text-[#232f3e] whitespace-nowrap">{{ fmtQty(t.value) }} {{ def.unit }}</span>
                        </li>
                    </ul>
                </div>
            </div>

            <!-- Insights -->
            <div class="bg-[#fafafa] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-4">Worth a look</h2>
                <ul v-if="insights.length" class="space-y-3">
                    <li v-for="(i, n) in insights" :key="n" class="flex gap-3 text-xs font-bold" :class="i.tone === 'warn' ? 'text-amber-800' : 'text-[#545b64]'">
                        <span class="mt-1 w-2 h-2 rounded-full shrink-0" :class="i.tone === 'warn' ? 'bg-amber-500' : 'bg-[#879196]'"></span>{{ i.text }}
                    </li>
                </ul>
                <p v-else class="text-xs font-bold text-[#545b64]">Nothing stands out for {{ def.label }} right now.</p>
            </div>
        </template>
    </section>
</template>