<script setup lang="ts">
import type { BucketFilters } from '@/modules/org/types/storage'

const props = defineProps<{ modelValue: BucketFilters; resultCount: number; total: number }>()
const emit = defineEmits<{ 'update:modelValue': [value: BucketFilters] }>()

function patch(partial: Partial<BucketFilters>) {
  emit('update:modelValue', { ...props.modelValue, ...partial })
}

const statuses: { value: BucketFilters['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]
</script>

<template>
  <div class="rounded-xl border border-gray-200 bg-white p-3">
    <div class="flex flex-wrap items-center gap-3">
      <!-- Search -->
      <div class="relative min-w-[200px] flex-1">
        <svg
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"
        >
          <circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" stroke-linecap="round" />
        </svg>
        <input
          :value="modelValue.search"
          type="search"
          placeholder="Search buckets by name or ID"
          class="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
          @input="patch({ search: ($event.target as HTMLInputElement).value })"
        />
      </div>

      <!-- Status segmented control -->
      <div class="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5" role="group" aria-label="Filter by status">
        <button
          v-for="s in statuses"
          :key="s.value"
          type="button"
          class="rounded-md px-3 py-1.5 text-xs font-medium transition"
          :class="modelValue.status === s.value
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-500 hover:text-gray-800'"
          :aria-pressed="modelValue.status === s.value"
          @click="patch({ status: s.value })"
        >
          {{ s.label }}
        </button>
      </div>

      <select
        :value="modelValue.access"
        aria-label="Filter by access level"
        class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
        @change="patch({ access: ($event.target as HTMLSelectElement).value as BucketFilters['access'] })"
      >
        <option value="all">All access levels</option>
        <option value="private">Private</option>
        <option value="restricted">Restricted</option>
        <option value="public">Public</option>
      </select>

      <select
        :value="modelValue.sort"
        aria-label="Sort buckets"
        class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
        @change="patch({ sort: ($event.target as HTMLSelectElement).value as BucketFilters['sort'] })"
      >
        <option value="usage">Sort: Highest usage</option>
        <option value="name">Sort: Name</option>
        <option value="objects">Sort: Most objects</option>
        <option value="created">Sort: Newest</option>
      </select>
    </div>

    <p class="mt-2 px-1 text-xs text-gray-500">
      Showing {{ resultCount }} of {{ total }} buckets
    </p>
  </div>
</template>