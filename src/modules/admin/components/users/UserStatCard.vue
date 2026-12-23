
<script setup lang="ts">
defineProps<{
  label: string
  value: number
  description: string
  icon: string
  tone?: 'blue' | 'green' | 'amber' | 'red' | 'violet'
}>()

const tones = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-rose-50 text-rose-600',
  violet: 'bg-violet-50 text-violet-600'
}
</script>

<template>
  <div class="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/50">
    <div class="flex items-center justify-between">
      <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {{ label }}
      </p>
      <span
        class="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black"
        :class="tones[tone || 'blue']"
      >
        {{ icon }}
      </span>
    </div>

    <p class="mt-4 text-3xl font-black tracking-tight text-slate-900">
      {{ value.toLocaleString() }}
    </p>

    <p class="mt-2 text-xs text-slate-500">
      {{ description }}
    </p>
  </div>
</template>
