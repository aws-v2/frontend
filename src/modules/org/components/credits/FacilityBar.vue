<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
    total: number; consumed: number; reserved: number; thresholds?: number[]; tall?: boolean
}>(), { thresholds: () => [] })

const pct = (v: number) => (props.total ? Math.min(100, (v / props.total) * 100) : 0)
const c = computed(() => pct(props.consumed))
const r = computed(() => Math.min(100 - c.value, pct(props.reserved)))
const exhausted = computed(() => props.total > 0 && props.consumed + props.reserved >= props.total)
</script>

<template>
    <div class="relative w-full bg-white border border-[#eaeded] overflow-hidden" :class="tall ? 'h-4' : 'h-2.5'"
        role="img" :aria-label="`${Math.round(c)}% consumed, ${Math.round(r)}% reserved`">
        <div class="absolute inset-y-0 left-0" :class="exhausted ? 'bg-red-500' : 'bg-[#232f3e]'" :style="{ width: c + '%' }"></div>
        <div class="absolute inset-y-0 bg-[#ff9900]" :style="{ left: c + '%', width: r + '%' }"></div>
        <div v-for="t in thresholds.filter(x => x < 100)" :key="t" class="absolute inset-y-0 w-px bg-[#879196]/70" :style="{ left: t + '%' }"></div>
    </div>
</template>