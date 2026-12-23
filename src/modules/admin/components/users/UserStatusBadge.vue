
<script setup lang="ts">
import type { UserStatus } from '../../store/userDirectoryStore'

defineProps<{
  status: UserStatus
}>()

const styles: Record<UserStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  SUSPENDED: 'bg-rose-50 text-rose-700 border-rose-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200'
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold"
    :class="styles[status]"
  >
    <span
      class="h-1.5 w-1.5 rounded-full"
      :class="{
        'bg-emerald-500': status === 'ACTIVE',
        'bg-rose-500': status === 'SUSPENDED',
        'bg-amber-500': status === 'PENDING'
      }"
    ></span>
    {{ status }}
  </span>
</template>
