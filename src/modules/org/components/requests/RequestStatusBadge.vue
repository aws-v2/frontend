<script setup lang="ts">
import { computed } from 'vue'
import type { RequestStatus } from '../../store/resourceRequestStore'

const props = defineProps<{ status: RequestStatus; partial?: boolean }>()

const styles: Record<RequestStatus, { wrap: string; dot: string; label: string }> = {
    pending: { wrap: 'text-amber-700 bg-amber-50 border-amber-200', dot: 'bg-amber-500', label: 'Pending' },
    approved: { wrap: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500', label: 'Approved' },
    rejected: { wrap: 'text-red-700 bg-red-50 border-red-200', dot: 'bg-red-500', label: 'Declined' },
    cancelled: { wrap: 'text-[#545b64] bg-[#fafafa] border-[#eaeded]', dot: 'bg-[#879196]', label: 'Cancelled' },
}
const s = computed(() => styles[props.status])
</script>

<template>
    <span class="inline-flex items-center gap-2 px-2.5 py-1 border text-[9px] font-black uppercase tracking-widest whitespace-nowrap" :class="s.wrap">
        <span class="w-1.5 h-1.5 rounded-full" :class="s.dot"></span>
        {{ partial ? 'Partially approved' : s.label }}
    </span>
</template>