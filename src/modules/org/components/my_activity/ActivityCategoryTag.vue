<script setup lang="ts">
import { categoryLabels, type ActivityCategory } from '@/modules/org/store/myActivityStore'

defineProps<{ category: ActivityCategory }>()
const styles: Record<ActivityCategory, string> = {
  resource: 'bg-[#2563EB]/10 text-[#2563EB]',
  request: 'bg-[#D97706]/10 text-[#D97706]',
  access: 'bg-[#232F3E]/10 text-[#232F3E]',
  account: 'bg-[#879196]/10 text-[#545B64]',
  billing: 'bg-[#059669]/10 text-[#059669]',
}
</script>

<template>
  <span class="inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider" :class="styles[category]">
    <span class="h-1.5 w-1.5 rounded-full bg-current" />{{ categoryLabels[category] }}
  </span>
</template>
