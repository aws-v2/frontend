<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  detail?: string
  highlight?: boolean
}>()
</script>

<template>
  <div
    class="border p-5"
    :class="highlight
      ? 'border-[#232f3e] border-r-[6px] border-r-[#ff9900] bg-[#232f3e]'
      : 'border-gray-200 bg-white'"
  >
    <p class="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">{{ label }}</p>
    <p class="mt-3 text-3xl font-extrabold" :class="highlight ? 'text-white' : 'text-[#232f3e]'">
      {{ value }}
    </p>
    <p v-if="detail" class="mt-2 text-[11px] font-semibold" :class="highlight ? 'text-gray-300' : 'text-gray-400'">
      {{ detail }}
    </p>
  </div>
</template>