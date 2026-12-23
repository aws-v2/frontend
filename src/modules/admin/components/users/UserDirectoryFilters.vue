
<script setup lang="ts">
import type {
  UserCategoryFilter,
  UserStatusFilter
} from '../../store/userDirectoryStore'

defineProps<{
  search: string
  category: UserCategoryFilter
  status: UserStatusFilter
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  'update:category': [value: UserCategoryFilter]
  'update:status': [value: UserStatusFilter]
  clear: []
}>()
</script>

<template>
  <div class="rounded-2xl border border-slate-200 bg-white p-4">
    <div class="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_190px_170px_auto]">
      <div class="relative">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          ⌕
        </span>
        <input
          :value="search"
          @input="emit('update:search', ($event.target as HTMLInputElement).value)"
          type="search"
          placeholder="Search name, email or user ID..."
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-4 text-xs outline-none transition focus:border-blue-500 focus:bg-white"
        />
      </div>

      <select
        :value="category"
        @change="emit('update:category', ($event.target as HTMLSelectElement).value as UserCategoryFilter)"
        class="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-600 outline-none focus:border-blue-500"
      >
        <option value="ALL">All categories</option>
        <option value="admin">Platform Admin</option>
        <option value="normal_user">Normal User</option>
        <option value="org_admin">Org Admin</option>
        <option value="org_staff">Org Staff</option>
      </select>

      <select
        :value="status"
        @change="emit('update:status', ($event.target as HTMLSelectElement).value as UserStatusFilter)"
        class="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-600 outline-none focus:border-blue-500"
      >
        <option value="ALL">All statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="SUSPENDED">Suspended</option>
        <option value="PENDING">Pending</option>
      </select>

      <button
        @click="emit('clear')"
        class="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-500 transition hover:border-slate-400 hover:text-slate-900"
      >
        Clear filters
      </button>
    </div>
  </div>
</template>
