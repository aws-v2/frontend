import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { getMyStorage } from '@/modules/org/services/myStorageService'
import type { StorageAllocation, StorageBucket } from '@/modules/org/types/storage'
import { usagePct } from '@/modules/org/utils/storageFormat'

const NEAR_CAPACITY_PCT = 85

export const useMyStorageStore = defineStore('myStorage', () => {
  const buckets = ref<StorageBucket[]>([])
  const allocation = ref<StorageAllocation | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastLoadedAt = ref<number | null>(null)

  // Guards against a slow response for org A overwriting data after switching to org B
  let requestSeq = 0

  const activeBuckets = computed(() =>
    buckets.value.filter((b) => b.status?.toLowerCase() === 'active'),
  )
  const totalStorageUsed = computed(() =>
    buckets.value.reduce((sum, b) => sum + b.storageUsedGb, 0),
  )
  const totalObjects = computed(() =>
    buckets.value.reduce((sum, b) => sum + b.objectCount, 0),
  )
  const totalBucketLimit = computed(() =>
    buckets.value.reduce((sum, b) => sum + b.storageLimitGb, 0),
  )

  /** Member allocation if the backend provides it, otherwise the sum of bucket limits. */
  const allocationLimitGb = computed(
    () => allocation.value?.storageLimitGb ?? totalBucketLimit.value,
  )
  const allocationPct = computed(() => usagePct(totalStorageUsed.value, allocationLimitGb.value))
  const remainingGb = computed(() =>
    Math.max(allocationLimitGb.value - totalStorageUsed.value, 0),
  )
  const nearCapacityBuckets = computed(() =>
    buckets.value.filter(
      (b) => usagePct(b.storageUsedGb, b.storageLimitGb) >= NEAR_CAPACITY_PCT,
    ),
  )

  async function fetchBuckets(organizationId: string, options: { force?: boolean } = {}) {
    if (!organizationId) return
    const seq = ++requestSeq
    loading.value = true
    error.value = null
    try {
      const payload = await getMyStorage(organizationId)
      if (seq !== requestSeq) return // a newer request superseded this one
      buckets.value = payload.buckets
      allocation.value = payload.allocation
      lastLoadedAt.value = Date.now()
    } catch (e) {
      if (seq !== requestSeq) return
      error.value = e instanceof Error ? e.message : 'Failed to load your storage buckets.'
    } finally {
      if (seq === requestSeq) loading.value = false
    }
    void options
  }

  function reset() {
    requestSeq++ // invalidate in-flight requests
    buckets.value = []
    allocation.value = null
    loading.value = false
    error.value = null
    lastLoadedAt.value = null
  }

  return {
    buckets, allocation, loading, error, lastLoadedAt,
    activeBuckets, totalStorageUsed, totalObjects,
    allocationLimitGb, allocationPct, remainingGb, nearCapacityBuckets,
    fetchBuckets, reset,
  }
})