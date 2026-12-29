<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ label: string; used: number; allocated: number; unit?: string }>()

const R = 34
const C = 2 * Math.PI * R

const pct = computed(() => (props.allocated > 0 ? Math.min(100, (props.used / props.allocated) * 100) : 0))
const left = computed(() => Math.max(0, props.allocated - props.used))
const tone = computed(() => {
    if (pct.value >= 90) return { stroke: '#ef4444', text: 'text-red-600', note: 'Almost used up' }
    if (pct.value >= 75) return { stroke: '#f59e0b', text: 'text-amber-600', note: 'Getting high' }
    return { stroke: '#ff9900', text: 'text-[#232f3e]', note: '' }
})
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 })
</script>

<template>
    <div class="bg-white border-2 border-[#eaeded] p-5 flex items-center gap-5">
        <div class="relative w-20 h-20 shrink-0">
            <svg viewBox="0 0 80 80" class="w-full h-full -rotate-90" role="img" :aria-label="`${label}: ${Math.round(pct)}% used`">
                <circle cx="40" cy="40" :r="R" fill="none" stroke="#eaeded" stroke-width="8" />
                <circle cx="40" cy="40" :r="R" fill="none" :stroke="tone.stroke" stroke-width="8"
                    :stroke-dasharray="C" :stroke-dashoffset="C * (1 - pct / 100)" class="transition-all duration-700" />
            </svg>
            <span class="absolute inset-0 flex items-center justify-center text-sm font-black" :class="tone.text">{{ Math.round(pct) }}%</span>
        </div>

        <div class="min-w-0">
            <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] truncate">{{ label }}</div>
            <div class="mt-1 text-lg font-black text-[#232f3e]">
                {{ fmt(used) }}<span class="text-xs text-[#879196]"> / {{ fmt(allocated) }} {{ unit }}</span>
            </div>
            <div class="mt-0.5 text-[10px] font-bold" :class="note ? tone.text : 'text-[#879196]'">
                {{ tone.note || `${fmt(left)} ${unit ?? ''} left` }}
            </div>
        </div>
    </div>
</template>