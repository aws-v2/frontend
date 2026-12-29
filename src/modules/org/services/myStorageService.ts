import apiClient from '@/shared/api/apiClient'
import type { MyStoragePayload } from '@/modules/org/types/storage'

const USE_MOCKS =true

const mockPayload: MyStoragePayload = {
  allocation: { storageLimitGb: 50, bucketLimit: 5 },
  buckets: [
    {
      id: 'bkt-7f3a21', name: 'game-assets', status: 'active', region: 'nairobi-1',
      accessLevel: 'private', storageUsedGb: 21.4, storageLimitGb: 25, objectCount: 18234,
      createdAt: '2026-09-02T08:00:00Z', endpoint: 'https://s3.serwin.cloud/game-assets',
      versioning: true, encryption: true, lastActivityAt: new Date(Date.now() - 3600_000).toISOString(),
      createdBy: 'mike@nextgengames.com',
    },
    {
      id: 'bkt-2c9d10', name: 'build-artifacts', status: 'active', region: 'nairobi-1',
      accessLevel: 'restricted', storageUsedGb: 9.8, storageLimitGb: 20, objectCount: 4120,
      createdAt: '2026-10-11T08:00:00Z', endpoint: 'https://s3.serwin.cloud/build-artifacts',
      versioning: false, encryption: true, lastActivityAt: new Date(Date.now() - 86400_000 * 2).toISOString(),
      createdBy: 'mike@nextgengames.com',
    },
    {
      id: 'bkt-91be44', name: 'public-downloads', status: 'active', region: 'nairobi-1',
      accessLevel: 'public', storageUsedGb: 0.6, storageLimitGb: 5, objectCount: 36,
      createdAt: '2026-11-20T08:00:00Z', endpoint: 'https://s3.serwin.cloud/public-downloads',
      versioning: false, encryption: false, lastActivityAt: null, createdBy: 'mike@nextgengames.com',
    },
    {
      id: 'bkt-0a77c8', name: 'legacy-backups', status: 'suspended', region: 'nairobi-1',
      accessLevel: 'private', storageUsedGb: 1.2, storageLimitGb: 5, objectCount: 12,
      createdAt: '2026-06-15T08:00:00Z', versioning: true, encryption: true,
      lastActivityAt: new Date(Date.now() - 86400_000 * 40).toISOString(),
    },
  ],
}

export async function getMyStorage(organizationId: string): Promise<MyStoragePayload> {
  if (USE_MOCKS) {
    await new Promise((r) => setTimeout(r, 600))
    return structuredClone(mockPayload)
  }
  // Placeholder endpoint: defined in the backend step
  const { data } = await apiClient.get<MyStoragePayload>(`/orgs/${organizationId}/me/storage`)
  return data
}