<script setup lang="ts">
import { computed, ref } from 'vue'

export interface ChartDay { label: string; total: number; parts: Record<string, number> }
export interface ChartSeries { key: string; label: string; color: string }

const props = defineProps<{ days: ChartDay[]; series: ChartSeries[]; unit: string; refLine?: number | null }>()

const W = 720, H = 260, PL = 46, PR = 12, PT = 14, PB = 28

const niceCeil = (v: number) => {
    const p = 10 ** Math.floor(Math.log10(v))
    const n = v / p
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

const max = computed(() => {
    const m = Math.max(...props.days.map(d => d.total), props.refLine ?? 0, 0)
    return m === 0 ? 1 : niceCeil(m)
})
const slot = computed(() => (W - PL - PR) / Math.max(props.days.length, 1))
const bw = computed(() => Math.max(2, slot.value * 0.7))
const x = (i: number) => PL + i * slot.value + (slot.value - bw.value) / 2
const y = (v: number) => PT + (H - PT - PB) * (1 - v / max.value)

const bars = computed(() => props.days.map((d) => {
    let acc = 0
    return props.series.filter(s => d.parts[s.key] > 0).map((s) => {
        const v = d.parts[s.key]
        const top = y(acc + v)
        const h = y(acc) - top
        acc += v
        return { key: s.key, color: s.color, y: top, h }
    })
}))

const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map(t => ({ v: +(max.value * t).toFixed(1), y: y(max.value * t) })))
const labelEvery = computed(() => Math.ceil(props.days.length / 6) || 1)
const hasData = computed(() => props.days.some(d => d.total > 0))

const hover = ref<number | null>(null)
const onMove = (e: MouseEvent) => {
    const r = (e.currentTarget as SVGElement).getBoundingClientRect()
    const rel = ((e.clientX - r.left) / r.width) * W
    const i = Math.floor((rel - PL) / slot.value)
    hover.value = i >= 0 && i < props.days.length ? i : null
}

const tip = computed(() => {
    if (hover.value === null) return null
    const d = props.days[hover.value]
    const lines = props.series
        .filter(s => d.parts[s.key] > 0)
        .sort((a, b) => d.parts[b.key] - d.parts[a.key])
        .slice(0, 6)
        .map(s => ({ color: s.color, text: `${s.label}: ${+d.parts[s.key].toFixed(1)}` }))
    const w = 150
    const h = 30 + lines.length * 14
    const cx = x(hover.value) + bw.value / 2
    return { d, lines, w, h, tx: Math.min(Math.max(cx - w / 2, PL), W - PR - w) }
})
</script>

<template>
    <div>
        <div class="relative">
            <svg :viewBox="`0 0 ${W} ${H}`" class="w-full h-auto" role="img" :aria-label="`Daily ${unit} usage`"
                @mousemove="onMove" @mouseleave="hover = null">
                <g v-for="t in ticks" :key="t.v">
                    <line :x1="PL" :x2="W - PR" :y1="t.y" :y2="t.y" stroke="#eaeded" />
                    <text :x="PL - 8" :y="t.y + 3" text-anchor="end" font-size="10" font-weight="700" fill="#879196">{{ t.v }}</text>
                </g>

                <rect v-if="hover !== null" :x="PL + hover * slot" :y="PT" :width="slot" :height="H - PT - PB" fill="#232f3e" fill-opacity="0.05" />

                <g v-for="(segs, i) in bars" :key="i">
                    <rect v-for="s in segs" :key="s.key" :x="x(i)" :y="s.y" :width="bw" :height="Math.max(s.h, 0)" :fill="s.color" />
                </g>

                <template v-if="refLine">
                    <line :x1="PL" :x2="W - PR" :y1="y(refLine)" :y2="y(refLine)" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="5 4" />
                    <text :x="W - PR" :y="y(refLine) - 5" text-anchor="end" font-size="9" font-weight="800" fill="#ef4444">EVEN PACE</text>
                </template>

                <template v-for="(d, i) in days" :key="'l' + i">
                    <text v-if="i % labelEvery === 0" :x="x(i) + bw / 2" :y="H - 8" text-anchor="middle" font-size="10" font-weight="700" fill="#879196">{{ d.label }}</text>
                </template>

                <g v-if="tip" :transform="`translate(${tip.tx}, ${PT})`" pointer-events="none">
                    <rect :width="tip.w" :height="tip.h" fill="#232f3e" />
                    <text x="8" y="14" font-size="9" font-weight="700" fill="#94a3b8">{{ tip.d.label }}</text>
                    <text x="8" y="28" font-size="12" font-weight="900" fill="white">{{ +tip.d.total.toFixed(1) }} {{ unit }}</text>
                    <g v-for="(l, i) in tip.lines" :key="i">
                        <rect x="8" :y="36 + i * 14" width="7" height="7" :fill="l.color" />
                        <text x="20" :y="43 + i * 14" font-size="9" font-weight="700" fill="#e2e8f0">{{ l.text }}</text>
                    </g>
                </g>
            </svg>

            <div v-if="!hasData" class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span class="px-3 py-1 bg-white text-[10px] font-black uppercase tracking-widest text-[#879196]">No usage in this period</span>
            </div>
        </div>

        <div class="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <span v-for="s in series" :key="s.key" class="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-[#545b64]">
                <i class="w-3 h-3 inline-block" :style="{ background: s.color }"></i>{{ s.label }}
            </span>
        </div>
    </div>
</template>