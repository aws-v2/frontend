<script setup lang="ts">
import { computed, ref } from 'vue'
import { typeLabels, type RequestStatus, type ResourceRequest } from '@/modules/org/store/myRequestsStore'
import RequestStatusTag from './RequestStatusTag.vue'

const props = defineProps<{ requests: ResourceRequest[] }>()
defineEmits<{ select: [id: string] }>()

const tabs: ('all' | RequestStatus)[] = ['all', 'pending', 'under_review', 'approved', 'rejected', 'cancelled']
const active = ref<'all' | RequestStatus>('all')
const rows = computed(() => props.requests.filter((r) => active.value === 'all' || r.status === active.value))
const date = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
</script>

<template>
  <div class="border border-[#EAEDED] bg-white">
    <div class="flex flex-wrap gap-5 border-b border-[#EAEDED] px-4">
      <button
        v-for="t in tabs" :key="t" type="button" :aria-pressed="active === t"
        class="border-b-2 py-3 text-[10px] font-bold uppercase tracking-[0.15em]"
        :class="active === t ? 'border-[#FF9900] text-[#232F3E]' : 'border-transparent text-[#879196]'"
        @click="active = t"
      >{{ t.replace('_', ' ') }}</button>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full min-w-[640px] text-left text-xs text-[#232F3E]">
        <thead class="bg-[#FAFAFA] text-[10px] uppercase tracking-[0.15em] text-[#879196]">
          <tr><th v-for="h in ['Request', 'Category', 'Capacity', 'Status', 'Submitted']" :key="h" class="px-4 py-3 font-bold">{{ h }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="cursor-pointer border-t border-[#EAEDED] hover:bg-[#FAFAFA]" @click="$emit('select', r.id)">
            <td class="px-4 py-3.5">
              <button type="button" class="text-left font-bold" @click.stop="$emit('select', r.id)">{{ r.title }}</button>
              <p class="text-[11px] text-[#879196]">{{ r.id }}</p>
            </td>
            <td class="px-4 py-3.5">{{ typeLabels[r.type] }}</td>
            <td class="max-w-[220px] truncate px-4 py-3.5">{{ r.requestedCapacity }}</td>
            <td class="px-4 py-3.5"><RequestStatusTag :status="r.status" /></td>
            <td class="whitespace-nowrap px-4 py-3.5">{{ date(r.submittedAt) }}</td>
          </tr>
          <tr v-if="!rows.length"><td colspan="5" class="border-t border-[#EAEDED] p-8 text-center text-[#545B64]">No requests with this status.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
