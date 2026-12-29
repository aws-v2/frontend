<script setup lang="ts">
import { reactive, ref } from 'vue'
import { typeLabels, type NewRequest } from '@/modules/org/store/myRequestsStore'

defineProps<{ submitting: boolean; error: string }>()
const emit = defineEmits<{ submit: [payload: NewRequest]; close: [] }>()

const form = reactive<NewRequest>({ title: '', type: 'compute', description: '', requestedCapacity: '', justification: '' })
const invalid = ref(false)

function submit() {
  const payload: NewRequest = {
    title: form.title.trim(),
    type: form.type,
    description: form.description.trim(),
    requestedCapacity: form.requestedCapacity.trim(),
    justification: form.justification.trim(),
  }
  invalid.value = Object.values(payload).some((v) => !v)
  if (!invalid.value) emit('submit', payload)
}

const field = 'mt-2 block w-full border border-[#EAEDED] bg-white px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#232F3E] focus:border-[#FF9900] focus:outline-none'
const label = 'block text-[10px] font-bold uppercase tracking-[0.15em] text-[#232F3E]'
const button = 'px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] disabled:opacity-50'
</script>

<template>
  <form class="space-y-4 border border-[#EAEDED] bg-white p-5" @submit.prevent="submit">
    <h2 class="text-[10px] font-bold uppercase tracking-[0.15em] text-[#232F3E]">New resource request</h2>
    <div class="grid gap-4 md:grid-cols-2">
      <label :class="label">Title *<input v-model="form.title" maxlength="100" placeholder="e.g. Development VM" :class="field" /></label>
      <label :class="label">Category *
        <select v-model="form.type" :class="field">
          <option v-for="(text, value) in typeLabels" :key="value" :value="value">{{ text }}</option>
        </select>
      </label>
    </div>
    <label :class="label">Requested capacity *<input v-model="form.requestedCapacity" maxlength="150" placeholder="e.g. 4 vCPU, 8 GB RAM, 60 GB storage" :class="field" /></label>
    <label :class="label">Description *<textarea v-model="form.description" rows="2" maxlength="1000" :class="field" /></label>
    <label :class="label">Business justification *<textarea v-model="form.justification" rows="3" maxlength="2000" :class="field" /></label>

    <p v-if="invalid || error" role="alert" class="text-xs font-bold text-[#DC2626]">
      {{ invalid ? 'Complete all required fields before submitting.' : error }}
    </p>

    <div class="flex justify-end gap-2 border-t border-[#EAEDED] pt-4">
      <button type="button" :disabled="submitting" class="border border-[#EAEDED] text-[#232F3E]" :class="button" @click="emit('close')">Cancel</button>
      <button type="submit" :disabled="submitting" class="bg-[#FF9900] text-white" :class="button">{{ submitting ? 'Submitting…' : 'Submit request' }}</button>
    </div>
  </form>
</template>
