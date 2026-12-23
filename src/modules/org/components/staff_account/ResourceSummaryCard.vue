
<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  detail?: string
}>()
</script>

<template>
  <div class="rounded-xl border border-gray-200 bg-white p-4">
    <p class="text-sm text-gray-500">{{ label }}</p>

    <p class="mt-2 text-2xl font-semibold text-gray-900">
      {{ value }}
    </p>

    <p v-if="detail" class="mt-1 text-xs text-gray-500">
      {{ detail }}
    </p>
  </div>
</template>
