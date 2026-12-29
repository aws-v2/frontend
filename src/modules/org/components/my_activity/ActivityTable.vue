<script setup lang="ts">
import { computed, ref } from 'vue'
import { categoryLabels, type Activity, type ActivityCategory } from '@/modules/org/store/myActivityStore'
import ActivityCategoryTag from './ActivityCategoryTag.vue'

const props = defineProps<{ activities: Activity[] }>()

const tabs = ['all', ...Object.keys(categoryLabels)] as ('all' | ActivityCategory)[]
const active = ref<'all' | ActivityCategory>('all')
const search = ref('')

const rows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return props.activities.filter(
    (a) =>
      (active.value === 'all' || a.category === active.value) &&
      `${a.action} ${a.description} ${a.resourceName ?? ''} ${a.resourceId ?? ''}`.toLowerCase().includes(q),
  )
})

const date = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
const time = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <div class="border border-[#EAEDED] bg-white">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEDED] px-4 py-2">
      <div class="flex flex-wrap gap-5">
        <button
          v-for="t in tabs" :key="t" type="button" :aria-pressed="active === t"
          class="border-b-2 py-2 text-[10px] font-bold uppercase tracking-[0.15em]"
          :class="active === t ? 'border-[#FF9900] text-[#232F3E]' : 'border-transparent text-[#879196]'"
          @click="active = t"
        >{{ t === 'all' ? 'All' : categoryLabels[t] }}</button>
      </div>
      <input v-model="search" type="search" placeholder="Search activity" aria-label="Search activity" class="w-full border border-[#EAEDED] px-3 py-2 text-xs text-[#232F3E] focus:border-[#FF9900] focus:outline-none sm:w-56" />
    </div>
    <div class="overflow-x-auto">
      <table class="w-full min-w-[720px] text-left text-xs text-[#232F3E]">
        <thead class="bg-[#FAFAFA] text-[10px] uppercase tracking-[0.15em] text-[#879196]">
          <tr>
            <th v-for="h in ['Event', 'Category', 'Resource', 'Status']" :key="h" class="px-4 py-3 font-bold">{{ h }}</th>
            <th class="px-4 py-3 text-right font-bold">When</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in rows" :key="a.id" class="border-t border-[#EAEDED] hover:bg-[#FAFAFA]">
            <td class="px-4 py-3.5"><p class="font-bold">{{ a.action }}</p><p class="text-[11px] text-[#545B64]">{{ a.description }}</p></td>
            <td class="px-4 py-3.5"><ActivityCategoryTag :category="a.category" /></td>
            <td class="px-4 py-3.5">{{ a.resourceName || '—' }}<p v-if="a.resourceId" class="text-[11px] text-[#879196]">#{{ a.resourceId }}</p></td>
            <td class="px-4 py-3.5 uppercase">{{ a.status || '—' }}</td>
            <td class="whitespace-nowrap px-4 py-3.5 text-right">{{ date(a.occurredAt) }}<p class="text-[11px] text-[#879196]">{{ time(a.occurredAt) }}</p></td>
          </tr>
          <tr v-if="!rows.length"><td colspan="5" class="border-t border-[#EAEDED] p-8 text-center text-[#545B64]">No activity matches your filters.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
