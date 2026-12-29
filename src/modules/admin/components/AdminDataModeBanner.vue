<script setup lang="ts">
import { Database, Info, TriangleAlert, Unplug } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    mode?: 'mock' | 'unavailable' | 'partial'
    title?: string
    description: string
    endpoint?: string
  }>(),
  {
    mode: 'mock',
  }
)

const config = {
  mock: {
    container: 'border-amber-200 bg-amber-50/80 text-amber-900',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
    icon: Database,
    iconClass: 'text-amber-600',
    label: 'Mock Preview Data',
  },
  unavailable: {
    container: 'border-slate-300 bg-slate-100/80 text-slate-800',
    badge: 'bg-white text-slate-700 border-slate-300',
    icon: Unplug,
    iconClass: 'text-slate-600',
    label: 'Live Feed Unavailable',
  },
  partial: {
    container: 'border-blue-200 bg-blue-50/80 text-blue-900',
    badge: 'bg-blue-100 text-blue-800 border-blue-300',
    icon: Info,
    iconClass: 'text-blue-600',
    label: 'Partial Integration',
  },
}
</script>

<template>
  <div
    class="flex flex-col gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    :class="config[mode].container"
  >
    <div class="flex items-start gap-3">
      <component
        :is="config[mode].icon"
        class="mt-0.5 h-4 w-4 shrink-0"
        :class="config[mode].iconClass"
      />
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            :class="config[mode].badge"
          >
            <TriangleAlert v-if="mode === 'mock'" class="h-2.5 w-2.5" />
            {{ config[mode].label }}
          </span>
          <span v-if="title" class="text-xs font-bold">{{ title }}</span>
        </div>
        <p class="mt-1 text-xs leading-relaxed opacity-90">
          {{ description }}
        </p>
      </div>
    </div>

    <div
      v-if="endpoint"
      class="shrink-0 rounded-lg border border-black/10 bg-white/70 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-slate-700"
    >
      TODO: {{ endpoint }}
    </div>
  </div>
</template>
