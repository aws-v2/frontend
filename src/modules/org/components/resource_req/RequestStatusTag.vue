<script setup lang="ts">
import type { RequestStatus } from '@/modules/org/store/myRequestsStore'

defineProps<{ status: RequestStatus }>()
const styles: Record<RequestStatus, string> = {
  pending: 'bg-[#D97706]/10 text-[#D97706]',
  under_review: 'bg-[#2563EB]/10 text-[#2563EB]',
  approved: 'bg-[#059669]/10 text-[#059669]',
  rejected: 'bg-[#DC2626]/10 text-[#DC2626]',
  cancelled: 'bg-[#879196]/10 text-[#545B64]',
}
</script>

<template>
  <span class="inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-1 text-[10px] font-bold uppercase tracking-wider" :class="styles[status]">
    <span class="h-1.5 w-1.5 rounded-full bg-current" />{{ status.replace('_', ' ') }}
  </span>
</template>
