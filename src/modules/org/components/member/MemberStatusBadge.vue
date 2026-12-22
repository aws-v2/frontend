<script setup lang="ts">
import type { MemberStatus } from '../../store/memberStore'

defineProps<{ status: MemberStatus }>()

const styles: Record<MemberStatus, { wrap: string; dot: string }> = {
    active: { wrap: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
    pending: { wrap: 'text-amber-700 bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
    suspended: { wrap: 'text-red-700 bg-red-50 border-red-200', dot: 'bg-red-500' },
}
</script>

<template>
    <span class="inline-flex items-center gap-2 px-2.5 py-1 border text-[9px] font-black uppercase tracking-widest"
        :class="styles[status].wrap">
        <span class="w-1.5 h-1.5 rounded-full" :class="styles[status].dot"></span>
        {{ status }}
    </span>
</template>