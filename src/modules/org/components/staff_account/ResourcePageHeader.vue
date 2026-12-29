<script setup lang="ts">
withDefaults(
  defineProps<{ title: string; description: string; eyebrow?: string }>(),
  { eyebrow: 'My resources' },
)
</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <p class="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400">{{ eyebrow }}</p>
      <h1 class="mt-2 text-3xl font-extrabold uppercase tracking-tight text-[#232f3e]">{{ title }}</h1>
      <p class="mt-1 max-w-2xl text-xs font-semibold text-gray-500">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>