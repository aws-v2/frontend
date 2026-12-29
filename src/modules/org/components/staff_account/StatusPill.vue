<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ status: string }>()

const map: Record<string, { label: string; wrap: string; dot: string; pulse?: boolean }> = {
    pending: { label: 'Pending approval', wrap: 'text-amber-700 bg-amber-50 border-amber-200', dot: 'bg-amber-500', pulse: true },
    approved: { label: 'Approved', wrap: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
    rejected: { label: 'Rejected', wrap: 'text-red-700 bg-red-50 border-red-200', dot: 'bg-red-500' },
    provisioning: { label: 'Provisioning', wrap: 'text-blue-700 bg-blue-50 border-blue-200', dot: 'bg-blue-500', pulse: true },
    completed: { label: 'Completed', wrap: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
    queued: { label: 'Queued', wrap: 'text-[#545b64] bg-[#fafafa] border-[#eaeded]', dot: 'bg-[#879196]' },
    failed: { label: 'Failed', wrap: 'text-red-700 bg-red-50 border-red-200', dot: 'bg-red-500' },
    running: { label: 'Running', wrap: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
    stopped: { label: 'Stopped', wrap: 'text-[#545b64] bg-[#fafafa] border-[#eaeded]', dot: 'bg-[#879196]' },
    starting: { label: 'Starting', wrap: 'text-blue-700 bg-blue-50 border-blue-200', dot: 'bg-blue-500', pulse: true },
    stopping: { label: 'Stopping', wrap: 'text-amber-700 bg-amber-50 border-amber-200', dot: 'bg-amber-500', pulse: true },
    available: { label: 'Online', wrap: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
    maintenance: { label: 'Maintenance', wrap: 'text-amber-700 bg-amber-50 border-amber-200', dot: 'bg-amber-500', pulse: true },
    creating: { label: 'Creating', wrap: 'text-blue-700 bg-blue-50 border-blue-200', dot: 'bg-blue-500', pulse: true },
}

const s = computed(() => map[props.status] ?? {
    label: props.status.replace(/_/g, ' '),
    wrap: 'text-[#545b64] bg-[#fafafa] border-[#eaeded]',
    dot: 'bg-[#879196]',
})
</script>

<template>
    <span class="inline-flex items-center gap-2 px-2.5 py-1 border text-[9px] font-black uppercase tracking-widest whitespace-nowrap" :class="s.wrap">
        <span class="w-1.5 h-1.5 rounded-full" :class="[s.dot, s.pulse ? 'animate-pulse' : '']"></span>
        {{ s.label }}
    </span>
</template>saveAndFlush