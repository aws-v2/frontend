<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string
    tone?: 'green' | 'amber' | 'red' | 'blue' | 'slate' | 'violet'
    dot?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    tone: 'slate',
    dot: true,
    size: 'sm',
  }
)

const toneMap = {
  green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  red: 'border-rose-200 bg-rose-50 text-rose-700',
  blue: 'border-blue-200 bg-blue-50 text-blue-700',
  slate: 'border-slate-200 bg-slate-100 text-slate-600',
  violet: 'border-violet-200 bg-violet-50 text-violet-700',
}

const dotMap = {
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-rose-500',
  blue: 'bg-blue-500',
  slate: 'bg-slate-400',
  violet: 'bg-violet-500',
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-bold uppercase tracking-wider"
    :class="[
      toneMap[props.tone],
      props.size === 'sm' ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]',
    ]"
  >
    <span
      v-if="props.dot"
      class="h-1.5 w-1.5 rounded-full"
      :class="dotMap[props.tone]"
    ></span>
    {{ props.label }}
  </span>
</template>
