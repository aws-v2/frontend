<script setup lang="ts">
import { AlertCircle, Inbox, Loader2 } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    state?: 'empty' | 'loading' | 'error'
    title?: string
    description?: string
    actionLabel?: string
  }>(),
  {
    state: 'empty',
  }
)

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center"
    :class="state === 'error'
      ? 'border-rose-200 bg-rose-50/50'
      : 'border-slate-300 bg-slate-50/60'"
  >
    <div
      class="flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm"
      :class="state === 'error' ? 'bg-rose-100 text-rose-600' : 'bg-white text-slate-400'"
    >
      <Loader2 v-if="state === 'loading'" class="h-5 w-5 animate-spin text-blue-600" />
      <AlertCircle v-else-if="state === 'error'" class="h-5 w-5" />
      <Inbox v-else class="h-5 w-5" />
    </div>

    <h4 class="mt-4 text-sm font-extrabold text-slate-800">
      {{
        title ||
        (state === 'loading'
          ? 'Loading records...'
          : state === 'error'
            ? 'Unable to load data'
            : 'No records found')
      }}
    </h4>

    <p v-if="description" class="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
      {{ description }}
    </p>

    <button
      v-if="actionLabel"
      type="button"
      @click="emit('action')"
      class="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-600"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>
