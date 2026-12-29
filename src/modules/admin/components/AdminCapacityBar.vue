<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    used: number
    total: number
    unit?: string
    sublabel?: string
    tone?: 'auto' | 'blue' | 'green' | 'amber' | 'red' | 'violet'
  }>(),
  {
    unit: '',
    tone: 'auto',
  }
)

const percent = computed(() => {
  if (props.total <= 0) return 0
  return Math.min(100, Math.round((props.used / props.total) * 100))
})

const barClass = computed(() => {
  if (props.tone !== 'auto') {
    return {
      blue: 'bg-blue-600',
      green: 'bg-emerald-500',
      amber: 'bg-amber-500',
      red: 'bg-rose-500',
      violet: 'bg-violet-600',
    }[props.tone]
  }
  if (percent.value >= 85) return 'bg-rose-500'
  if (percent.value >= 70) return 'bg-amber-500'
  return 'bg-blue-600'
})
</script>

<template>
  <div>
    <div class="flex items-baseline justify-between gap-3">
      <span class="text-xs font-bold text-slate-700">{{ label }}</span>
      <span class="text-xs font-black text-slate-900">
        {{ used.toLocaleString() }}{{ unit }}
        <span class="font-semibold text-slate-400">
          / {{ total.toLocaleString() }}{{ unit }}
        </span>
        <span class="ml-1.5 text-[10px] font-bold text-slate-500">({{ percent }}%)</span>
      </span>
    </div>

    <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        class="h-full rounded-full transition-all duration-300"
        :class="barClass"
        :style="{ width: `${percent}%` }"
      ></div>
    </div>

    <p v-if="sublabel" class="mt-1.5 text-[11px] text-slate-500">
      {{ sublabel }}
    </p>
  </div>
</template>
