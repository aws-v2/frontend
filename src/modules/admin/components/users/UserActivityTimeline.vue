
<script setup lang="ts">
import type { UserActivity } from '../../store/userDirectoryStore'

defineProps<{
  activities: UserActivity[]
  emptyMessage?: string
}>()

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function iconFor(type: UserActivity['type']) {
  const icons: Record<UserActivity['type'], string> = {
    account: 'U',
    authentication: 'A',
    security: 'S',
    organization: 'O',
    resource: 'R'
  }

  return icons[type]
}
</script>

<template>
  <div class="rounded-2xl border border-slate-200 bg-white">
    <div class="border-b border-slate-100 p-5">
      <h3 class="text-sm font-extrabold text-slate-900">Activity history</h3>
      <p class="mt-1 text-xs text-slate-500">
        Recorded events associated with this account.
      </p>
    </div>

    <div v-if="activities.length" class="p-5">
      <div
        v-for="(activity, index) in activities"
        :key="activity.id"
        class="relative flex gap-4 pb-7 last:pb-0"
      >
        <div
          v-if="index !== activities.length - 1"
          class="absolute bottom-0 left-[15px] top-9 w-px bg-slate-200"
        ></div>

        <div class="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[10px] font-black text-slate-600">
          {{ iconFor(activity.type) }}
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex flex-col justify-between gap-1 sm:flex-row sm:items-start">
            <p class="text-xs font-bold text-slate-900">
              {{ activity.title }}
            </p>
            <time class="text-[10px] text-slate-400">
              {{ formatDate(activity.timestamp) }}
            </time>
          </div>

          <p class="mt-1 text-xs leading-relaxed text-slate-500">
            {{ activity.description }}
          </p>

          <div
            v-if="activity.ipAddress || activity.location || activity.successful !== undefined"
            class="mt-2 flex flex-wrap gap-2"
          >
            <span v-if="activity.ipAddress" class="rounded-md bg-slate-50 px-2 py-1 font-mono text-[9px] text-slate-500">
              IP: {{ activity.ipAddress }}
            </span>
            <span v-if="activity.location" class="rounded-md bg-slate-50 px-2 py-1 text-[9px] text-slate-500">
              {{ activity.location }}
            </span>
            <span
              v-if="activity.successful !== undefined"
              class="rounded-md px-2 py-1 text-[9px] font-bold"
              :class="activity.successful
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'"
            >
              {{ activity.successful ? 'Successful' : 'Failed' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="p-10 text-center text-xs text-slate-500">
      {{ emptyMessage || 'No activity has been recorded.' }}
    </div>
  </div>
</template>
