
<script setup lang="ts">
import { computed, watch } from 'vue'

import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyStorageStore } from '@/modules/org/store/myStorageStore'

import ResourcePageHeader from '@/modules/org/components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import ResourceStatusBadge from '@/modules/org/components/staff_account/ResourceStatusBadge.vue'    

const orgStore = useOrgStore()
const storageStore = useMyStorageStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)

watch(
  activeOrgId,
  (organizationId) => {
    if (organizationId) {
      storageStore.fetchBuckets(organizationId)
    } else {
      storageStore.reset()
    }
  },
  { immediate: true },
)

function usagePercentage(used: number, limit: number) {
  if (!limit) return 0
  return Math.min((used / limit) * 100, 100)
}

function accessLabel(access: string) {
  const labels: Record<string, string> = {
    private: 'Private',
    public: 'Public',
    restricted: 'Restricted',
  }

  return labels[access] ?? access
}
</script>

<template>
  <div class="space-y-6">
    <ResourcePageHeader
      title="My Storage"
      description="View your assigned object storage buckets, storage consumption and access configuration."
      eyebrow="STORAGE"
    />

    <!-- Summary -->
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ResourceSummaryCard
        label="Buckets"
        :value="storageStore.buckets.length"
        detail="Assigned to you"
      />

      <ResourceSummaryCard
        label="Active buckets"
        :value="storageStore.activeBuckets.length"
        detail="Currently available"
      />

      <ResourceSummaryCard
        label="Storage used"
        :value="`${storageStore.totalStorageUsed.toFixed(1)} GB`"
        detail="Across your buckets"
      />

      <ResourceSummaryCard
        label="Objects"
        :value="storageStore.totalObjects.toLocaleString()"
        detail="Stored objects"
      />
    </div>

    <!-- Error -->
    <div
      v-if="storageStore.error"
      class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {{ storageStore.error }}
    </div>

    <!-- Loading -->
    <div
      v-if="storageStore.loading"
      class="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500"
    >
      Loading your storage buckets...
    </div>

    <!-- Empty -->
    <div
      v-else-if="!storageStore.buckets.length"
      class="rounded-xl border border-gray-200 bg-white p-10 text-center"
    >
      <h3 class="font-semibold text-gray-900">
        No storage buckets assigned
      </h3>

      <p class="mt-2 text-sm text-gray-500">
        You currently don't have any storage buckets assigned to you.
      </p>
    </div>

    <!-- Bucket list -->
    <div v-else class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="font-semibold text-gray-900">
          Your buckets
        </h2>

        <span class="text-xs text-gray-500">
          {{ storageStore.buckets.length }} buckets
        </span>
      </div>

      <div
        v-for="bucket in storageStore.buckets"
        :key="bucket.id"
        class="rounded-xl border border-gray-200 bg-white p-5"
      >
        <!-- Header -->
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <h3 class="font-semibold text-gray-900">
                {{ bucket.name }}
              </h3>

              <ResourceStatusBadge :status="bucket.status" />
            </div>

            <p class="mt-1 text-xs text-gray-500">
              {{ bucket.id }} · {{ bucket.region }}
            </p>
          </div>

          <span
            class="rounded-full px-2.5 py-1 text-xs font-medium"
            :class="{
              'bg-green-50 text-green-700': bucket.accessLevel === 'private',
              'bg-blue-50 text-blue-700': bucket.accessLevel === 'public',
              'bg-yellow-50 text-yellow-700': bucket.accessLevel === 'restricted',
            }"
          >
            {{ accessLabel(bucket.accessLevel) }}
          </span>
        </div>

        <!-- Storage usage -->
        <div class="mt-5 border-t border-gray-100 pt-4">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-gray-800">
              Storage consumption
            </p>

            <p class="text-xs text-gray-500">
              {{ bucket.storageUsedGb.toFixed(1) }} GB /
              {{ bucket.storageLimitGb }} GB
            </p>
          </div>

          <div class="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              class="h-full rounded-full bg-red-600 transition-all"
              :style="{
                width: `${usagePercentage(bucket.storageUsedGb, bucket.storageLimitGb)}%`,
              }"
            />
          </div>

          <p class="mt-2 text-xs text-gray-500">
            {{ usagePercentage(bucket.storageUsedGb, bucket.storageLimitGb).toFixed(1) }}%
            of allocated storage used
          </p>
        </div>

        <!-- Details -->
        <div class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <p class="text-xs text-gray-500">Objects</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ bucket.objectCount.toLocaleString() }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Region</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ bucket.region }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Created</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ new Date(bucket.createdAt).toLocaleDateString() }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
