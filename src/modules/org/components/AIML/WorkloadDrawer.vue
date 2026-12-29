<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { AiWorkload } from '@/modules/org/store/myAiMlStore'
import AiStatusBadge from './AiStatusBadge.vue'

const props = defineProps<{ workload: AiWorkload | null }>()
const emit = defineEmits<{ close: [] }>()
const copyLabel = ref('Copy')

watch(() => props.workload?.id, () => (copyLabel.value = 'Copy'))

async function copy(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    copyLabel.value = 'Copied'
  } catch {
    copyLabel.value = 'Copy failed'
  }
}

const onKey = (e: KeyboardEvent) => e.key === 'Escape' && emit('close')
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div v-if="workload" class="fixed inset-0 z-50 flex justify-end bg-[#232F3E]/40" @click.self="emit('close')">
      <aside class="h-full w-full max-w-md overflow-y-auto border-l border-[#EAEDED] bg-white p-6" role="dialog" aria-modal="true" :aria-label="workload.name">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="text-lg font-extrabold uppercase text-[#232F3E]">{{ workload.name }}</h2>
            <p class="text-[11px] text-[#879196]">{{ workload.id }}</p>
          </div>
          <button type="button" class="border border-[#EAEDED] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#232F3E]" @click="emit('close')">Close</button>
        </div>

        <AiStatusBadge class="mt-4" :status="workload.status" />

        <dl class="mt-6 text-xs text-[#232F3E]">
          <div
            v-for="[label, value] in [
              ['Type', workload.type],
              ['Model', workload.model],
              ['Framework', workload.framework],
              ['vCPUs', workload.vcpu],
              ['Memory', `${workload.memoryGb} GB`],
              ['GPUs', workload.gpu],
              ['Updated', new Date(workload.updatedAt).toLocaleString()],
            ]"
            :key="label"
            class="flex justify-between border-b border-[#EAEDED] py-3"
          >
            <dt class="text-[#879196]">{{ label }}</dt>
            <dd class="font-bold">{{ value }}</dd>
          </div>
        </dl>

        <h3 class="mt-6 text-[10px] font-bold uppercase tracking-[0.15em] text-[#879196]">Endpoint URL</h3>
        <div v-if="workload.endpointUrl" class="mt-2 flex border border-[#EAEDED]">
          <code class="min-w-0 flex-1 break-all p-3 text-xs text-[#232F3E]">{{ workload.endpointUrl }}</code>
          <button type="button" class="bg-[#FF9900] px-4 text-[10px] font-bold uppercase tracking-[0.15em] text-white" @click="copy(workload.endpointUrl)">{{ copyLabel }}</button>
        </div>
        <p v-else class="mt-2 text-xs text-[#545B64]">This workload has no endpoint.</p>
      </aside>
    </div>
  </Teleport>
</template>