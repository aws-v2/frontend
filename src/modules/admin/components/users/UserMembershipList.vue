
<script setup lang="ts">
import type { OrganizationMembership } from '../../store/userDirectoryStore'

defineProps<{
  memberships: OrganizationMembership[]
}>()

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    <div class="border-b border-slate-100 p-5">
      <h3 class="text-sm font-extrabold text-slate-900">Organization memberships</h3>
      <p class="mt-1 text-xs text-slate-500">
        Organizations this user is associated with.
      </p>
    </div>

    <div v-if="memberships.length" class="divide-y divide-slate-100">
      <div
        v-for="membership in memberships"
        :key="membership.id"
        class="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
      >
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-sm font-black text-blue-600">
            {{ membership.organizationName.charAt(0) }}
          </div>
          <div>
            <p class="text-xs font-bold text-slate-900">
              {{ membership.organizationName }}
            </p>
            <p class="mt-1 text-[10px] text-slate-500">
              {{ membership.organizationId }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3 sm:justify-end">
          <div>
            <p class="text-[9px] font-bold uppercase tracking-wider text-slate-400">
              Organization role
            </p>
            <p class="mt-1 text-xs font-semibold text-slate-700">
              {{ membership.role }}
            </p>
          </div>

          <span
            class="rounded-full px-2.5 py-1 text-[9px] font-bold"
            :class="{
              'bg-emerald-50 text-emerald-700': membership.status === 'ACTIVE',
              'bg-amber-50 text-amber-700': membership.status === 'INVITED',
              'bg-rose-50 text-rose-700': membership.status === 'SUSPENDED'
            }"
          >
            {{ membership.status }}
          </span>

          <span class="text-[10px] text-slate-400">
            Joined {{ formatDate(membership.joinedAt) }}
          </span>
        </div>
      </div>
    </div>

    <div v-else class="p-10 text-center">
      <p class="text-sm font-bold text-slate-700">No organization memberships</p>
      <p class="mt-1 text-xs text-slate-500">
        This account is not currently associated with an organization.
      </p>
    </div>
  </div>
</template>
