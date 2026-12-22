<script setup lang="ts">
import { allocationDefs } from '../../config/allocations'
import type { OrgMember } from '../../store/memberStore'
import type { MemberDetails } from '../../store/memberDetailsStore'
import UsageMeter from '../UsageMeter.vue'

defineProps<{ member: OrgMember; details: MemberDetails }>()
</script>

<template>
    <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p class="text-xs font-bold text-[#545b64]">What {{ member.name }} is allowed to use, and how much they have used.</p>
            <router-link :to="{ name: 'org-member-allocations', params: { memberId: member.id } }"
                class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors text-center">
                Manage allocation
            </router-link>
        </div>

        <div class="bg-white border-2 border-[#eaeded] divide-y divide-[#eaeded]">
            <div v-for="d in allocationDefs" :key="d.key" class="grid lg:grid-cols-[1fr_1fr] gap-4 lg:gap-10 px-6 py-5 lg:items-center">
                <div>
                    <div class="text-xs font-black text-[#232f3e] uppercase tracking-wider">{{ d.label }}</div>
                    <div class="text-[10px] font-bold text-[#879196] mt-1">{{ d.hint }}</div>
                </div>
                <UsageMeter v-if="details.allocations[d.key].limit > 0" label="Used"
                    :used="details.allocations[d.key].used" :limit="details.allocations[d.key].limit" :unit="d.unit" />
                <span v-else class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Not allocated</span>
            </div>
        </div>
    </div>
</template>