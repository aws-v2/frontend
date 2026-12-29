<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AiWorkload, WorkloadStatus, WorkloadType } from '@/modules/org/store/myAiMlStore'
import AiStatusBadge from './AiStatusBadge.vue'

const props = defineProps<{ workloads: AiWorkload[] }>()
defineEmits<{ select: [id: string] }>()

const tabs: ('all' | WorkloadType)[] = ['all', 'training', 'inference', 'notebook']
const statuses: WorkloadStatus[] = ['running', 'completed', 'queued', 'failed', 'stopped']
const search = ref('')
const type = ref<'all' | WorkloadType>('all')
const status = ref<'all' | WorkloadStatus>('all')

const rows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return props.workloads.filter(
    (w) =>
      (type.value === 'all' || w.type === type.value) &&
      (status.value === 'all' || w.status === status.value) &&
      `${w.name} ${w.id} ${w.model}`.toLowerCase().includes(q),
  )
})

const compute = (w: AiWorkload) => `${w.vcpu} vCPU / ${w.memoryGb} GB${w.gpu ? ` / ${w.gpu} GPU` : ''}`
const date = (iso: string) => new Date(iso).toLocaleDateString()
const field = 'border border-[#EAEDED] bg-white px-3 py-2 text-xs text-[#232F3E] focus:border-[#FF9900] focus:outline-none'
</script>

<template>
  <div class="border border-[#EAEDED] bg-white">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEDED] p-3">
      <input v-model="search" type="search" placeholder="Search workloads" aria-label="Search workloads" class="w-full sm:w-64" :class="field" />
      <div class="flex flex-wrap gap-4">
        <button
          v-for="t in tabs" :key="t" type="button" :aria-pressed="type === t"
          class="border-b-2 py-2 text-[10px] font-bold uppercase tracking-[0.15em]"
          :class="type === t ? 'border-[#FF9900] text-[#232F3E]' : 'border-transparent text-[#879196]'"
          @click="type = t"
        >{{ t }}</button>
      </div>
      <select v-model="status" aria-label="Filter by status" class="capitalize" :class="field">
        <option value="all">All statuses</option>
        <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
      </select>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[880px] text-left text-xs text-[#232F3E]">
        <thead class="bg-[#FAFAFA] text-[10px] uppercase tracking-[0.15em] text-[#879196]">
          <tr>
            <th v-for="h in ['Name', 'Type', 'Model', 'Framework']" :key="h" class="px-4 py-3 font-bold">{{ h }}</th>
            <th class="px-4 py-3 text-right font-bold">Compute</th>
            <th class="px-4 py-3 font-bold">Status</th>
            <th class="px-4 py-3 text-right font-bold">Updated</th>
            <th class="px-4 py-3 text-right font-bold">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="w in rows" :key="w.id" class="cursor-pointer border-t border-[#EAEDED] hover:bg-[#FAFAFA]" @click="$emit('select', w.id)">
            <td class="px-4 py-3.5"><p class="font-bold">{{ w.name }}</p><p class="text-[11px] text-[#879196]">{{ w.id }}</p></td>
            <td class="px-4 py-3.5 capitalize">{{ w.type }}</td>
            <td class="px-4 py-3.5">{{ w.model }}</td>
            <td class="px-4 py-3.5">{{ w.framework }}</td>
            <td class="whitespace-nowrap px-4 py-3.5 text-right">{{ compute(w) }}</td>
            <td class="px-4 py-3.5"><AiStatusBadge :status="w.status" /></td>
            <td class="px-4 py-3.5 text-right">{{ date(w.updatedAt) }}</td>
            <td class="px-4 py-3.5 text-right">
              <button type="button" class="text-[10px] font-bold uppercase tracking-wider text-[#FF9900]" :aria-label="`View ${w.name}`" @click.stop="$emit('select', w.id)">View →</button>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td colspan="8" class="border-t border-[#EAEDED] p-8 text-center text-[#545B64]">No workloads match your filters.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>