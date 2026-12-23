
import { defineStore } from 'pinia'

export type StorageStatus = 'active' | 'inactive' | 'provisioning' | 'failed'

export interface StorageBucket {
  id: string
  organizationId: string
  name: string
  region: string
  status: StorageStatus
  storageUsedGb: number
  storageLimitGb: number
  objectCount: number
  accessLevel: 'private' | 'public' | 'restricted'
  createdAt: string
}

export const useMyStorageStore = defineStore('myStorage', {
  state: () => ({
    buckets: [] as StorageBucket[],
    loading: false,
    error: null as string | null,
    activeOrgId: null as string | null,
  }),

  getters: {
    activeBuckets: (state) =>
      state.buckets.filter((bucket) => bucket.status === 'active'),

    totalStorageUsed: (state) =>
      state.buckets.reduce((total, bucket) => total + bucket.storageUsedGb, 0),

    totalStorageLimit: (state) =>
      state.buckets.reduce((total, bucket) => total + bucket.storageLimitGb, 0),

    totalObjects: (state) =>
      state.buckets.reduce((total, bucket) => total + bucket.objectCount, 0),
  },

  actions: {
    async fetchBuckets(organizationId: string) {
      if (!organizationId) return

      this.loading = true
      this.error = null
      this.activeOrgId = organizationId

      try {
        // TODO:
        // GET /api/v1/orgs/{organizationId}/me/storage/buckets

        await new Promise((resolve) => setTimeout(resolve, 300))

        this.buckets = [
          {
            id: 'bucket-001',
            organizationId,
            name: 'application-assets',
            region: 'Nairobi',
            status: 'active',
            storageUsedGb: 12.6,
            storageLimitGb: 50,
            objectCount: 18420,
            accessLevel: 'private',
            createdAt: '2026-11-10T09:00:00Z',
          },
          {
            id: 'bucket-002',
            organizationId,
            name: 'report-exports',
            region: 'Nairobi',
            status: 'active',
            storageUsedGb: 4.2,
            storageLimitGb: 20,
            objectCount: 3250,
            accessLevel: 'restricted',
            createdAt: '2026-11-16T11:30:00Z',
          },
          {
            id: 'bucket-003',
            organizationId,
            name: 'archive-storage',
            region: 'Nairobi',
            status: 'inactive',
            storageUsedGb: 1.8,
            storageLimitGb: 100,
            objectCount: 920,
            accessLevel: 'private',
            createdAt: '2026-11-20T14:00:00Z',
          },
        ]
      } catch (error) {
        this.error = 'Unable to load your storage buckets.'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.buckets = []
      this.loading = false
      this.error = null
      this.activeOrgId = null
    },
  },
})
