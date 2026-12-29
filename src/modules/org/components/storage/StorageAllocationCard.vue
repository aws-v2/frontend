<script setup lang="ts">
import { computed } from 'vue'
import type { StorageBucket } from '@/modules/org/types/storage'
import { formatGb, usagePct, usageTone } from '@/modules/org/utils/storageFormat'

const props = defineProps<{
  buckets: StorageBucket[]
  usedGb: number
  limitGb: number
  bucketLimit?: number | null
}>()

const pct = computed(() => usagePct(props.usedGb, props.limitGb))
const bar = { ok: 'bg-[#ff9900]', warn: 'bg-amber-600', critical: 'bg-red-600' }
</script>

<template>
  <section>
    <h2 class="text-[11px] font-bold uppercase tracking-[0.18em] text-[#232f3e]">My storage allocation</h2>
    <p class="mt-1 text-[11px] font-semibold text-gray-400">What you can store, and how much you have used.</p>

    <div class="mt-3 border border-gray-200 bg-white p-5">
      <div class="flex flex-wrap justify-between gap-2 text-xs font-bold text-[#232f3e]">
        <span>{{ formatGb(usedGb) }} of {{ formatGb(limitGb) }} used</span>
        <span>{{ buckets.length }}<template v-if="bucketLimit"> of {{ bucketLimit }}</template> buckets</span>
      </div>
      <div
        class="mt-3 h-2 bg-gray-100"
        role="progressbar"
        aria-label="Storage used"
        :aria-valuenow="Math.round(pct)"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div class="h-full" :class="bar[usageTone(pct)]" :style="{ width: `${pct}%` }" />
      </div>
    </div>
  </section>
</template>