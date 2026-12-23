
<script setup lang="ts">
import type { UserCategory } from '../../store/userDirectoryStore'

defineProps<{
  category: UserCategory
}>()

const styles: Record<UserCategory, string> = {
  admin: 'bg-violet-50 text-violet-700 border-violet-200',
  normal_user: 'bg-slate-100 text-slate-700 border-slate-200',
  org_admin: 'bg-blue-50 text-blue-700 border-blue-200',
  org_staff: 'bg-cyan-50 text-cyan-700 border-cyan-200'
}

const labels: Record<UserCategory, string> = {
  admin: 'Platform Admin',
  normal_user: 'Normal User',
  org_admin: 'Org Admin',
  org_staff: 'Org Staff'
}
</script>

<template>
  <span
    class="inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold"
    :class="styles[category]"
  >
    {{ labels[category] }}
  </span>
</template>
