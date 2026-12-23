
<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description: string
  badge?: string
}>()
</script>

<template>
  <div class="mb-8 flex flex-col justify-between gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end">
    <div>
      <p class="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">
        {{ eyebrow }}
      </p>
      <div class="flex flex-wrap items-center gap-3">
        <h2 class="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
          {{ title }}
        </h2>
        <span
          v-if="badge"
          class="rounded-full border border-slate-200 bg-white px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-500"
        >
          {{ badge }}
        </span>
      </div>
      <p class="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
        {{ description }}
      </p>
    </div>

    <slot name="actions" />
  </div>
</template>
