<script setup lang="ts">
import type { WorkloadStatus } from '@/modules/org/store/myAiMlStore'

defineProps<{ status: WorkloadStatus }>()

const styles: Record<WorkloadStatus, string> = {
  running: 'bg-[#059669]/10 text-[#059669]',
  completed: 'bg-[#2563EB]/10 text-[#2563EB]',
  queued: 'bg-[#D97706]/10 text-[#D97706]',
  failed: 'bg-[#DC2626]/10 text-[#DC2626]',
  stopped: 'bg-[#879196]/10 text-[#545B64]',
}
</script>

<template>
  <span class="inline-flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider" :class="styles[status]">
    <span class="h-1.5 w-1.5 rounded-full bg-current" />
    {{ status }}
  </span>
</template>