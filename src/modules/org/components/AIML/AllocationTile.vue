<script setup lang="ts">
import { computed } from 'vue'
import type { AiAllocation } from '@/modules/org/store/myAiMlStore'

const props = defineProps<{ item: AiAllocation }>()
const pct = computed(() => (props.item.limit ? Math.min((props.item.used / props.item.limit) * 100, 100) : 0))
</script>

<template>
  <div class="border border-[#EAEDED] bg-white p-5">
    <p class="text-[10px] font-bold uppercase tracking-[0.15em] text-[#879196]">{{ item.label }}</p>
    <p class="mt-2 text-sm font-bold text-[#232F3E]">{{ item.used }} / {{ item.limit }} {{ item.unit }}</p>
    <div class="mt-3 h-1 bg-[#EAEDED]">
      <div class="h-full" :class="pct > 90 ? 'bg-[#DC2626]' : 'bg-[#FF9900]'" :style="{ width: `${pct}%` }" />
    </div>
  </div>
</template>