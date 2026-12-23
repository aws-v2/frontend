
<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  description: string
  icon: string
  accent?: 'blue' | 'green' | 'amber' | 'red'
}>()

const accentClasses = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-rose-50 text-rose-600'
}
</script>

<template>
  <div class="group rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/60">
    <div class="flex items-start justify-between">
      <div>
        <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          {{ label }}
        </p>
        <p class="mt-3 text-3xl font-black tracking-tight text-slate-900">
          {{ value }}
        </p>
      </div>

      <div
        class="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-black"
        :class="accentClasses[accent || 'blue']"
      >
        {{ icon }}
      </div>
    </div>

    <p class="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
      {{ description }}
    </p>
  </div>
</template>
