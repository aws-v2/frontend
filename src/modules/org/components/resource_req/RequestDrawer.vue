<script setup lang="ts">
import { ref, watch } from 'vue'
import { typeLabels, type ResourceRequest } from '@/modules/org/store/myRequestsStore'
import RequestStatusTag from './RequestStatusTag.vue'

const props = defineProps<{ request: ResourceRequest | null; error: string }>()
const emit = defineEmits<{ close: []; cancel: [id: string] }>()
const confirming = ref(false)
watch(() => props.request?.id, () => (confirming.value = false))

const heading = 'mt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#879196]'
const button = 'px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em]'
</script>

<template>
  <Teleport to="body">
    <div v-if="request" class="fixed inset-0 z-50 flex justify-end bg-[#232F3E]/40" @click.self="emit('close')" @keydown.esc="emit('close')">
      <aside class="h-full w-full max-w-md overflow-y-auto bg-white p-6 text-xs text-[#232F3E]" role="dialog" aria-modal="true" :aria-label="request.title">
        <div class="flex items-start justify-between gap-4">
          <h2 class="text-lg font-extrabold uppercase">{{ request.title }}</h2>
          <button type="button" autofocus class="border border-[#EAEDED]" :class="button" @click="emit('close')">Close</button>
        </div>
        <p class="mb-3 text-[#879196]">{{ request.id }} / {{ typeLabels[request.type] }}</p>
        <RequestStatusTag :status="request.status" />

        <h3 :class="heading">Requested capacity</h3><p class="mt-1 font-bold">{{ request.requestedCapacity }}</p>
        <h3 :class="heading">Description</h3><p class="mt-1 whitespace-pre-line">{{ request.description }}</p>
        <h3 :class="heading">Justification</h3><p class="mt-1 whitespace-pre-line">{{ request.justification }}</p>

        <div v-if="request.reviewNote" class="mt-5 border-l-4 border-[#FF9900] bg-[#FAFAFA] p-3">
          <p class="font-bold">Administrator feedback</p>
          <p class="mt-1">{{ request.reviewNote }}</p>
          <p v-if="request.reviewedAt" class="mt-2 text-[#879196]">
            Reviewed {{ new Date(request.reviewedAt).toLocaleString('en-GB') }}<template v-if="request.reviewedBy"> by {{ request.reviewedBy }}</template>
          </p>
        </div>

        <p v-if="error" role="alert" class="mt-4 font-bold text-[#DC2626]">{{ error }}</p>

        <div v-if="request.status === 'pending'" class="mt-6 flex flex-wrap gap-2 border-t border-[#EAEDED] pt-4">
          <button v-if="!confirming" type="button" class="border border-[#EAEDED] text-[#DC2626]" :class="button" @click="confirming = true">Cancel request</button>
          <template v-else>
            <button type="button" class="bg-[#DC2626] text-white" :class="button" @click="emit('cancel', request.id)">Yes, cancel it</button>
            <button type="button" class="border border-[#EAEDED]" :class="button" @click="confirming = false">Keep it</button>
          </template>
        </div>
      </aside>
    </div>
  </Teleport>
</template>
