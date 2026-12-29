<script setup lang="ts">
import { computed } from 'vue'
import { accessMeta } from '@/modules/org/utils/storageFormat'
import type { BucketAccessLevel } from '@/modules/org/types/storage'

const props = defineProps<{ level: string }>()

const meta = computed(
  () =>
    accessMeta[props.level as BucketAccessLevel] ?? {
      label: props.level,
      badge: 'bg-gray-100 text-gray-700',
    },
)
</script>

<template>
  <span class="rounded-full px-2.5 py-1 text-xs font-medium" :class="meta.badge">
    {{ meta.label }}
  </span>
</template>