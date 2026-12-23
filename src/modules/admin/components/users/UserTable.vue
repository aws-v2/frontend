
<script setup lang="ts">
import type { UserRecord } from '../../store/userDirectoryStore'
import UserCategoryBadge from './UserCategoryBadge.vue'
import UserStatusBadge from './UserStatusBadge.vue'

defineProps<{
  users: UserRecord[]
  loading?: boolean
}>()

const emit = defineEmits<{
  select: [user: UserRecord]
}>()

function formatDate(value?: string) {
  if (!value) return 'Never'

  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function initials(user: UserRecord) {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
}
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
      <div>
        <h3 class="text-sm font-extrabold text-slate-900">Platform users</h3>
        <p class="mt-1 text-xs text-slate-500">Select a user to inspect their account.</p>
      </div>
      <span class="rounded-lg bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-500">
        {{ users.length }} displayed
      </span>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[900px] text-left">
        <thead class="border-b border-slate-100 bg-slate-50">
          <tr class="text-[9px] font-black uppercase tracking-widest text-slate-400">
            <th class="px-5 py-4">User</th>
            <th class="px-5 py-4">Category</th>
            <th class="px-5 py-4">Status</th>
            <th class="px-5 py-4">Organizations</th>
            <th class="px-5 py-4">Registered</th>
            <th class="px-5 py-4">Last login</th>
            <th class="px-5 py-4 text-right">Details</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100">
          <tr
            v-for="user in users"
            :key="user.id"
            @click="emit('select', user)"
            tabindex="0"
            @keydown.enter="emit('select', user)"
            class="cursor-pointer transition hover:bg-blue-50/50 focus:bg-blue-50/50 focus:outline-none"
          >
            <td class="px-5 py-4">
              <div class="flex items-center gap-3">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[10px] font-black text-slate-600">
                  {{ initials(user) }}
                </div>
                <div class="min-w-0">
                  <p class="truncate text-xs font-bold text-slate-900">
                    {{ user.firstName }} {{ user.lastName }}
                  </p>
                  <p class="mt-1 truncate text-[10px] text-slate-500">
                    {{ user.email }}
                  </p>
                  <p class="mt-1 font-mono text-[9px] text-slate-400">
                    {{ user.id }}
                  </p>
                </div>
              </div>
            </td>

            <td class="px-5 py-4">
              <UserCategoryBadge :category="user.category" />
            </td>

            <td class="px-5 py-4">
              <UserStatusBadge :status="user.status" />
            </td>

            <td class="px-5 py-4 text-xs font-semibold text-slate-600">
              {{ user.memberships.length }}
            </td>

            <td class="px-5 py-4 text-xs text-slate-500">
              {{ formatDate(user.registeredAt) }}
            </td>

            <td class="px-5 py-4 text-xs text-slate-500">
              {{ formatDate(user.lastLoginAt) }}
            </td>

            <td class="px-5 py-4 text-right">
              <span class="text-xs font-bold text-blue-600">View →</span>
            </td>
          </tr>

          <tr v-if="!loading && users.length === 0">
            <td colspan="7" class="px-5 py-16 text-center">
              <div class="text-2xl text-slate-300">⌕</div>
              <p class="mt-3 text-sm font-bold text-slate-700">No users found</p>
              <p class="mt-1 text-xs text-slate-500">
                Try changing your search or filter criteria.
              </p>
            </td>
          </tr>

          <tr v-if="loading">
            <td colspan="7" class="px-5 py-16 text-center text-xs text-slate-500">
              Loading user records...
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
