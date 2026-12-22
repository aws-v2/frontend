<script setup lang="ts">
import type { LedgerType } from '../../store/facilityStore'

defineProps<{ type: LedgerType }>()

const styles: Record<LedgerType, string> = {
    ALLOCATION: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    RELEASE: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    RESERVATION: 'text-[#b36b00] bg-[#fff4e0] border-[#ffd699]',
    CONSUMPTION: 'text-[#232f3e] bg-[#fafafa] border-[#eaeded]',
    ADJUSTMENT: 'text-blue-700 bg-blue-50 border-blue-200',
    EXPIRATION: 'text-red-700 bg-red-50 border-red-200',
    REVERSAL: 'text-purple-700 bg-purple-50 border-purple-200',
}
</script>

<template>
    <span class="inline-block px-2 py-1 border text-[9px] font-black uppercase tracking-widest" :class="styles[type]">{{ type }}</span>
</template>