
<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description: string
    eyebrow?: string
  }>(),
  {
    eyebrow: 'MY RESOURCES',
  },
)
</script>

<template>
  <div class="mb-6">
    <p class="text-xs font-semibold tracking-wider text-red-600">
      {{ eyebrow }}
    </p>

    <h1 class="mt-2 text-2xl font-semibold text-gray-900">
      {{ title }}
    </h1>

    <p class="mt-1 max-w-2xl text-sm text-gray-500">
      {{ description }}
    </p>
  </div>
</template>
