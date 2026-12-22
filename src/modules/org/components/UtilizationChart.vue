<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
    points: { label: string; value: number }[]
    unit: string
    color?: string
}>(), { color: '#ff9900' })

const W = 640, H = 240, PL = 44, PR = 12, PT = 14, PB = 28

const niceCeil = (v: number) => {
    const p = 10 ** Math.floor(Math.log10(v))
    const n = v / p
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

const max = computed(() => {
    const m = Math.max(...props.points.map(p => p.value), 0)
    return m === 0 ? 1 : niceCeil(m)
})

const step = computed(() => (W - PL - PR) / Math.max(props.points.length - 1, 1))
const x = (i: number) => PL + i * step.value
const y = (v: number) => PT + (H - PT - PB) * (1 - v / max.value)

const line = computed(() => props.points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' '))
const area = computed(() =>
    props.points.length ? `${line.value} L${x(props.points.length - 1)},${H - PB} L${x(0)},${H - PB} Z` : ''
)
const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map(t => ({ v: +(max.value * t).toFixed(1), y: y(max.value * t) })))
const xLabels = computed(() => {
    const n = props.points.length
    if (!n) return []
    return [...new Set([0, Math.floor((n - 1) / 2), n - 1])].map(i => ({ i, text: props.points[i].label }))
})
const hasData = computed(() => props.points.some(p => p.value > 0))

const hover = ref<number | null>(null)
const onMove = (e: MouseEvent) => {
    const r = (e.currentTarget as SVGElement).getBoundingClientRect()
    const rel = ((e.clientX - r.left) / r.width) * W
    const i = Math.round((rel - PL) / step.value)
    hover.value = Math.min(Math.max(i, 0), props.points.length - 1)
}
</script>

<template>
    <div class="relative">
        <svg :viewBox="`0 0 ${W} ${H}`" class="w-full h-auto" role="img" :aria-label="`Daily ${unit} usage chart`"
            @mousemove="onMove" @mouseleave="hover = null">

            <g v-for="t in ticks" :key="t.v">
                <line :x1="PL" :x2="W - PR" :y1="t.y" :y2="t.y" stroke="#eaeded" stroke-width="1" />
                <text :x="PL - 8" :y="t.y + 3" text-anchor="end" font-size="10" font-weight="700" fill="#879196">{{ t.v }}</text>
            </g>

            <text v-for="l in xLabels" :key="l.i" :x="x(l.i)" :y="H - 8" font-size="10" font-weight="700" fill="#879196"
                :text-anchor="l.i === 0 ? 'start' : l.i === points.length - 1 ? 'end' : 'middle'">{{ l.text }}</text>

            <template v-if="points.length">
                <path :d="area" :fill="color" fill-opacity="0.12" />
                <path :d="line" fill="none" :stroke="color" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
            </template>

            <template v-if="hover !== null && points[hover]">
                <line :x1="x(hover)" :x2="x(hover)" :y1="PT" :y2="H - PB" stroke="#232f3e" stroke-dasharray="3 3" stroke-width="1" />
                <circle :cx="x(hover)" :cy="y(points[hover].value)" r="4" :fill="color" stroke="white" stroke-width="2" />
                <g :transform="`translate(${Math.min(Math.max(x(hover) - 55, PL), W - PR - 110)}, ${PT})`">
                    <rect width="110" height="36" fill="#232f3e" />
                    <text x="8" y="14" font-size="9" font-weight="700" fill="#94a3b8">{{ points[hover].label }}</text>
                    <text x="8" y="28" font-size="12" font-weight="900" fill="white">{{ points[hover].value }} {{ unit }}</text>
                </g>
            </template>
        </svg>

        <div v-if="!hasData" class="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span class="px-3 py-1 bg-white text-[10px] font-black uppercase tracking-widest text-[#879196]">
                No usage in this period
            </span>
        </div>
    </div>
</template>