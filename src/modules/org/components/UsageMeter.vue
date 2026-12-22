<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ label?: string; used: number; limit: number; unit?: string }>()

const over = computed(() => props.used > props.limit)
const pct = computed(() => props.limit > 0 ? Math.min(100, (props.used / props.limit) * 100) : (props.used > 0 ? 100 : 0))
const color = computed(() => over.value ? 'bg-red-500' : pct.value >= 90 ? 'bg-amber-500' : 'bg-[#ff9900]')
</script>

<template>
    <div>
        <div class="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
            <span class="text-[#545b64]">{{ label }}</span>
            <span :class="over ? 'text-red-600' : 'text-[#232f3e]'">
                {{ used }} / {{ limit }}<span v-if="unit" class="text-[#879196]"> {{ unit }}</span>
            </span>
        </div>
        <div class="w-full h-1.5 bg-white border border-[#eaeded]">
            <div class="h-full transition-all" :class="color" :style="{ width: pct + '%' }"></div>
        </div>
    </div>
</template>