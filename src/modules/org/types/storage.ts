export type BucketAccessLevel = 'private' | 'public' | 'restricted'
import type { ResourceStatus } from '@/modules/org/types/resourceStatus'

export interface StorageBucket {
  id: string
  name: string
    status: ResourceStatus
  region: string
  accessLevel: BucketAccessLevel
  storageUsedGb: number
  storageLimitGb: number
  objectCount: number
  createdAt: string
  // Optional: the backend can add these later without breaking the UI
  endpoint?: string
  versioning?: boolean
  encryption?: boolean
  lastActivityAt?: string | null
  createdBy?: string

}

/** What the organization has allocated to this member (not the sum of bucket limits). */
export interface StorageAllocation {
  storageLimitGb: number
  bucketLimit: number | null
}

export interface MyStoragePayload {
  buckets: StorageBucket[]
  allocation: StorageAllocation | null
}

export type BucketSort = 'usage' | 'name' | 'objects' | 'created'

export interface BucketFilters {
  search: string
  status: 'all' | 'active' | 'inactive'
  access: 'all' | BucketAccessLevel
  sort: BucketSort
}