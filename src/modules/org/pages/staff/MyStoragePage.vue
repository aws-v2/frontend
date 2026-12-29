<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyStorageStore } from '@/modules/org/store/myStorageStore'

import ResourcePageHeader from '../../components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '../../components/staff_account/ResourceSummaryCard.vue'
import StorageAllocationCard from '../../components/storage/StorageAllocationCard.vue'
import BucketToolbar from '../../components/storage/BucketToolbar.vue'
import BucketCard from '../../components/storage/BucketCard.vue'
import BucketDetailDrawer from '../../components/storage/BucketDetailDrawer.vue'

import type { BucketFilters, StorageBucket } from '@/modules/org/types/storage'
import { formatGb, usagePct } from '@/modules/org/utils/storageFormat'

// TODO: set to the real path of the staff "Resource requests" page
const REQUESTS_PATH = '/org/requests'

const router = useRouter()
const orgStore = useOrgStore()
const storageStore = useMyStorageStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)

watch(
  activeOrgId,
  (organizationId) => {
    if (organizationId) storageStore.fetchBuckets(organizationId)
    else storageStore.reset()
  },
  { immediate: true },
)

function refresh() {
  if (activeOrgId.value) storageStore.fetchBuckets(activeOrgId.value, { force: true })
}

const defaultFilters = (): BucketFilters => ({ search: '', status: 'all', access: 'all', sort: 'usage' })
const filters = ref<BucketFilters>(defaultFilters())

const filteredBuckets = computed(() => {
  const q = filters.value.search.trim().toLowerCase()

  const list = storageStore.buckets.filter((b) => {
    if (q && !b.name.toLowerCase().includes(q) && !b.id.toLowerCase().includes(q)) return false
    const isActive = b.status?.toLowerCase() === 'active'
    if (filters.value.status === 'active' && !isActive) return false
    if (filters.value.status === 'inactive' && isActive) return false
    if (filters.value.access !== 'all' && b.accessLevel !== filters.value.access) return false
    return true
  })

  const sorters: Record<BucketFilters['sort'], (a: StorageBucket, b: StorageBucket) => number> = {
    usage: (a, b) =>
      usagePct(b.storageUsedGb, b.storageLimitGb) - usagePct(a.storageUsedGb, a.storageLimitGb),
    name: (a, b) => a.name.localeCompare(b.name),
    objects: (a, b) => b.objectCount - a.objectCount,
    created: (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  }
  return [...list].sort(sorters[filters.value.sort])
})

const hasActiveFilters = computed(
  () => !!filters.value.search || filters.value.status !== 'all' || filters.value.access !== 'all',
)

const selectedId = ref<string | null>(null)
const selectedBucket = computed(
  () => storageStore.buckets.find((b) => b.id === selectedId.value) ?? null,
)

function goToRequests() {
  selectedId.value = null
  router.push(REQUESTS_PATH)
}

const primaryBtn =
  'bg-[#ff9900] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#e68a00]'
const secondaryBtn =
  'border border-gray-200 bg-white px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#232f3e] hover:bg-gray-50 disabled:opacity-50'
</script>

<template>
  <div class="space-y-6">
    <ResourcePageHeader
      title="Storage"
      description="Your assigned object storage buckets, how much you have used and who can access them."
      eyebrow="My infrastructure"
    >
      <template #actions>
        <button type="button" :class="secondaryBtn" :disabled="storageStore.loading" @click="refresh">
          {{ storageStore.loading ? 'Refreshing…' : 'Refresh' }}
        </button>
        <button type="button" :class="primaryBtn" @click="goToRequests">Request storage</button>
      </template>
    </ResourcePageHeader>

    <div
      v-if="storageStore.error"
      class="flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700"
      role="alert"
    >
      <span>{{ storageStore.error }}</span>
      <button type="button" class="font-bold underline" @click="refresh">Try again</button>
    </div>

    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ResourceSummaryCard
        highlight
        label="My buckets"
        :value="storageStore.buckets.length"
        :detail="`${storageStore.activeBuckets.length} active`"
      />
      <ResourceSummaryCard
        label="Storage used"
        :value="formatGb(storageStore.totalStorageUsed)"
        :detail="`of ${formatGb(storageStore.allocationLimitGb)} allocated`"
      />
      <ResourceSummaryCard label="Remaining" :value="formatGb(storageStore.remainingGb)" detail="Available to you" />
      <ResourceSummaryCard label="Objects" :value="storageStore.totalObjects.toLocaleString()" detail="Stored objects" />
    </div>

    <div v-if="storageStore.loading && !storageStore.buckets.length" class="space-y-4" aria-busy="true">
      <div class="h-24 animate-pulse border border-gray-200 bg-gray-100" />
      <div class="grid gap-4 lg:grid-cols-2">
        <div v-for="n in 4" :key="n" class="h-56 animate-pulse border border-gray-200 bg-gray-100" />
      </div>
    </div>

    <div
      v-else-if="!storageStore.buckets.length && !storageStore.error"
      class="border border-gray-200 bg-white p-12 text-center"
    >
      <h3 class="text-sm font-extrabold uppercase tracking-[0.15em] text-[#232f3e]">No storage buckets yet</h3>
      <p class="mx-auto mt-2 max-w-sm text-xs font-semibold text-gray-500">
        Buckets your admin assigns to you will show up here. You can ask for one now.
      </p>
      <button type="button" class="mt-5" :class="primaryBtn" @click="goToRequests">Request storage</button>
    </div>

    <template v-else-if="storageStore.buckets.length">
      <div
        v-if="storageStore.nearCapacityBuckets.length"
        class="flex flex-wrap items-center justify-between gap-3 border border-gray-200 border-l-[6px] border-l-[#ff9900] bg-white p-4"
      >
        <div class="text-xs text-[#232f3e]">
          <p class="font-bold uppercase tracking-wider">
            {{ storageStore.nearCapacityBuckets.length }}
            {{ storageStore.nearCapacityBuckets.length === 1 ? 'bucket is' : 'buckets are' }} nearly full
          </p>
          <p class="mt-1 font-semibold text-gray-500">
            {{ storageStore.nearCapacityBuckets.map((b) => b.name).join(', ') }}
          </p>
        </div>
        <button type="button" :class="secondaryBtn" @click="goToRequests">Request more storage</button>
      </div>

      <StorageAllocationCard
        :buckets="storageStore.buckets"
        :used-gb="storageStore.totalStorageUsed"
        :limit-gb="storageStore.allocationLimitGb"
        :bucket-limit="storageStore.allocation?.bucketLimit"
      />

      <BucketToolbar
        v-model="filters"
        :result-count="filteredBuckets.length"
        :total="storageStore.buckets.length"
      />

      <div v-if="!filteredBuckets.length" class="border border-dashed border-gray-300 p-10 text-center">
        <h3 class="text-xs font-bold text-[#232f3e]">No buckets match your filters</h3>
        <p class="mt-2 text-xs font-semibold text-gray-500">Try a different search term or clear the filters.</p>
        <button
          v-if="hasActiveFilters"
          type="button"
          class="mt-4"
          :class="secondaryBtn"
          @click="filters = defaultFilters()"
        >
          Clear filters
        </button>
      </div>

      <div v-else class="grid gap-4 lg:grid-cols-2">
        <BucketCard
          v-for="bucket in filteredBuckets"
          :key="bucket.id"
          :bucket="bucket"
          @open="selectedId = $event.id"
        />
      </div>
    </template>

    <BucketDetailDrawer
      :bucket="selectedBucket"
      @close="selectedId = null"
      @request-storage="goToRequests"
    />
  </div>
</template>