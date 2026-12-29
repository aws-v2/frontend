<script setup lang="ts">
import { computed } from 'vue'
import type { StorageBucket } from '@/modules/org/types/storage'
import { accessMeta, avgObjectSize, formatDate, formatGb, usagePct, usageTone } from '@/modules/org/utils/storageFormat'

const props = defineProps<{ bucket: StorageBucket }>()
defineEmits<{ open: [bucket: StorageBucket] }>()

const pct = computed(() => usagePct(props.bucket.storageUsedGb, props.bucket.storageLimitGb))
const bar = { ok: 'bg-[#ff9900]', warn: 'bg-amber-600', critical: 'bg-red-600' }
</script>

<template>
  <button
    type="button"
    class="w-full border border-gray-200 bg-white p-5 text-left hover:border-[#ff9900] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff9900]"
    @click="$emit('open', bucket)"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="truncate text-sm font-extrabold uppercase tracking-wide text-[#232f3e]">{{ bucket.name }}</h3>
        <p class="mt-1 truncate text-[11px] font-semibold text-gray-400">{{ bucket.id }}</p>
      </div>
      <span class="border border-gray-200 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-600">
        {{ bucket.status }}
      </span>
    </div>

    <div class="mt-5 flex justify-between text-xs font-bold text-[#232f3e]">
      <span>{{ formatGb(bucket.storageUsedGb) }} of {{ formatGb(bucket.storageLimitGb) }}</span>
      <span>{{ Math.round(pct) }}%</span>
    </div>
    <div class="mt-2 h-2 bg-gray-100">
      <div class="h-full" :class="bar[usageTone(pct)]" :style="{ width: `${pct}%` }" />
    </div>

    <dl class="mt-5 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 text-xs font-bold text-[#232f3e] sm:grid-cols-4">
      <div><dt class="text-[10px] uppercase text-gray-400">Objects</dt><dd>{{ bucket.objectCount.toLocaleString() }}</dd></div>
      <div><dt class="text-[10px] uppercase text-gray-400">Avg size</dt><dd>{{ avgObjectSize(bucket) }}</dd></div>
      <div><dt class="text-[10px] uppercase text-gray-400">Access</dt><dd>{{ accessMeta[bucket.accessLevel].label }}</dd></div>
      <div><dt class="text-[10px] uppercase text-gray-400">Created</dt><dd>{{ formatDate(bucket.createdAt) }}</dd></div>
    </dl>
  </button>
</template>