import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type ApiKeyStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED'

export interface SystemApiKeyRecord {
  id: string
  name: string
  keyIdentifier: string
  maskedPrefix: string
  service: string
  purpose: string
  scopes: string[]
  createdBy: string
  createdAt: string
  expiresAt: string | null
  lastUsedAt: string | null
  status: ApiKeyStatus
  revokedAt?: string | null
  revokedReason?: string | null
}

export interface CreateApiKeyPayload {
  name: string
  service: string
  purpose: string
  scopes: string[]
  expiresInDays: number | null
}

export interface ApiActionResult<T = void> {
  ok: boolean
  data?: T
  error?: string
}

export const AVAILABLE_SYSTEM_SCOPES = [
  { key: 'telemetry:write', label: 'Write host telemetry', description: 'Submit agent heartbeats and host metrics.' },
  { key: 'hosts:read', label: 'Read host inventory', description: 'Query registered infrastructure hosts.' },
  { key: 'hosts:register', label: 'Register hosts', description: 'Enroll new physical or virtualization nodes.' },
  { key: 'monitoring:read', label: 'Read monitoring events', description: 'Inspect health checks and incident logs.' },
  { key: 'billing:sync', label: 'Sync billing usage', description: 'Submit aggregated usage records.' },
  { key: 'notifications:send', label: 'Send system alerts', description: 'Dispatch platform-wide operational alerts.' },
]

// Mock preview inventory ONLY.
// Contains identifiers and masked prefixes — NEVER full API secrets.
const mockApiKeys: SystemApiKeyRecord[] = [
  {
    id: 'key-sys-001',
    name: 'Host Agent Collector — af-south-1',
    keyIdentifier: 'swk_live_9f2a4c18',
    maskedPrefix: 'swk_live_9f2a...c18e',
    service: 'Host Telemetry Agent',
    purpose: 'Collects heartbeats, CPU/RAM/disk metrics and running workload counts from compute hosts.',
    scopes: ['telemetry:write', 'hosts:read'],
    createdBy: 'john@serwin.cloud',
    createdAt: '2026-08-14T09:00:00Z',
    expiresAt: '2027-08-14T09:00:00Z',
    lastUsedAt: '2026-12-23T02:20:00Z',
    status: 'ACTIVE',
  },
  {
    id: 'key-sys-002',
    name: 'Node Auto-Registration Service',
    keyIdentifier: 'swk_live_3c8d1b72',
    maskedPrefix: 'swk_live_3c8d...b72a',
    service: 'Provisioning Controller',
    purpose: 'Enrolls newly imaged bare-metal and virtualization hosts into Serwin inventory.',
    scopes: ['hosts:register', 'hosts:read'],
    createdBy: 'john@serwin.cloud',
    createdAt: '2026-09-02T14:15:00Z',
    expiresAt: '2027-03-02T14:15:00Z',
    lastUsedAt: '2026-12-19T11:42:00Z',
    status: 'ACTIVE',
  },
  {
    id: 'key-sys-003',
    name: 'Usage Metering Pipeline',
    keyIdentifier: 'swk_live_7b4e0a91',
    maskedPrefix: 'swk_live_7b4e...a91f',
    service: 'Billing & Allocation Engine',
    purpose: 'Aggregates hourly compute, storage and database usage for organization facility accounting.',
    scopes: ['billing:sync', 'monitoring:read'],
    createdBy: 'john@serwin.cloud',
    createdAt: '2026-06-21T07:30:00Z',
    expiresAt: '2026-12-20T07:30:00Z',
    lastUsedAt: '2026-12-19T23:55:00Z',
    status: 'EXPIRED',
  },
  {
    id: 'key-sys-004',
    name: 'Legacy Alert Webhook Bridge',
    keyIdentifier: 'swk_live_1d6f8e20',
    maskedPrefix: 'swk_live_1d6f...e20c',
    service: 'Notification Relay',
    purpose: 'Forwarded critical monitoring events to the legacy operations channel.',
    scopes: ['notifications:send'],
    createdBy: 'john@serwin.cloud',
    createdAt: '2025-11-10T10:00:00Z',
    expiresAt: null,
    lastUsedAt: '2026-10-03T16:12:00Z',
    status: 'REVOKED',
    revokedAt: '2026-10-05T08:00:00Z',
    revokedReason: 'Replaced by internal event bus integration.',
  },
]

export const useSystemApiKeysStore = defineStore('admin-system-api-keys', () => {
  // Security guardrail: backend integration is NOT connected yet.
  // Never fabricate secrets or pretend creation/revocation succeeded.
  const backendConnected = ref(false)
  const dataSource = computed<'live' | 'mock'>(() => (backendConnected.value ? 'live' : 'mock'))

  const keys = ref<SystemApiKeyRecord[]>([])
  const loading = ref(false)
  const mutating = ref(false)
  const error = ref<string | null>(null)

  const searchQuery = ref('')
  const statusFilter = ref<'ALL' | ApiKeyStatus>('ALL')

  // Held in memory ONLY right after a real backend creation response,
  // and cleared immediately when the one-time dialog is dismissed.
  const oneTimeSecret = ref<{ keyIdentifier: string; name: string; secret: string } | null>(null)

  const filteredKeys = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return keys.value.filter((k) => {
      const matchesStatus = statusFilter.value === 'ALL' || k.status === statusFilter.value
      const matchesSearch =
        !q ||
        k.name.toLowerCase().includes(q) ||
        k.keyIdentifier.toLowerCase().includes(q) ||
        k.service.toLowerCase().includes(q) ||
        k.purpose.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  })

  const stats = computed(() => ({
    total: keys.value.length,
    active: keys.value.filter((k) => k.status === 'ACTIVE').length,
    expired: keys.value.filter((k) => k.status === 'EXPIRED').length,
    revoked: keys.value.filter((k) => k.status === 'REVOKED').length,
  }))

  async function fetchKeys() {
    loading.value = true
    error.value = null

    try {
      // TODO: Integrate live backend endpoint:
      // GET /api/v1/admin/system/api-keys
      // Backend must NEVER return plaintext secrets — only id, name,
      // keyIdentifier, maskedPrefix, scopes, timestamps, and status.
      await new Promise((resolve) => setTimeout(resolve, 150))
      keys.value = mockApiKeys.map((item) => ({ ...item, scopes: [...item.scopes] }))
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to load system API keys.'
    } finally {
      loading.value = false
    }
  }

  async function createKey(
    payload: CreateApiKeyPayload
  ): Promise<ApiActionResult<{ key: SystemApiKeyRecord; secret: string }>> {
    if (!payload.name.trim() || !payload.service.trim() || !payload.purpose.trim()) {
      return { ok: false, error: 'Key name, service, and purpose are required.' }
    }

    if (!payload.scopes.length) {
      return { ok: false, error: 'Select at least one explicit permission scope.' }
    }

    mutating.value = true
    error.value = null

    try {
      // Security requirement: NEVER invent a fake API key or silently
      // simulate successful key creation when the backend is unavailable.
      if (!backendConnected.value) {
        return {
          ok: false,
          error:
            'Key creation is unavailable because POST /api/v1/admin/system/api-keys is not connected. No API key was created and no secret was generated.',
        }
      }

      // TODO: Replace with live API call when backend endpoint exists:
      // const res = await apiClient.post('/api/v1/admin/system/api-keys', payload)
      // Store res.data.secret ONLY in `oneTimeSecret` for single display,
      // push res.data.key (without secret) into `keys.value`.
      return {
        ok: false,
        error: 'Live API key creation handler is not yet configured.',
      }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Backend rejected API key creation request.',
      }
    } finally {
      mutating.value = false
    }
  }

  async function revokeKey(keyId: string, reason: string): Promise<ApiActionResult> {
    if (!reason.trim()) {
      return { ok: false, error: 'Provide a revocation reason for the audit log.' }
    }

    const target = keys.value.find((k) => k.id === keyId)
    if (!target) {
      return { ok: false, error: 'API key record not found.' }
    }

    mutating.value = true
    error.value = null

    try {
      // Security requirement: NEVER silently simulate revocation if the API is unavailable.
      if (!backendConnected.value) {
        return {
          ok: false,
          error: `Revocation of "${target.keyIdentifier}" was not performed because POST /api/v1/admin/system/api-keys/${target.id}/revoke is not connected. The key state has NOT been modified.`,
        }
      }

      // TODO: Replace with live API call:
      // await apiClient.post(`/api/v1/admin/system/api-keys/${keyId}/revoke`, { reason })
      return {
        ok: false,
        error: 'Live API key revocation handler is not yet configured.',
      }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Backend rejected API key revocation request.',
      }
    } finally {
      mutating.value = false
    }
  }

  function clearOneTimeSecret() {
    oneTimeSecret.value = null
  }

  function clearFilters() {
    searchQuery.value = ''
    statusFilter.value = 'ALL'
  }

  return {
    backendConnected,
    dataSource,
    keys,
    filteredKeys,
    loading,
    mutating,
    error,
    searchQuery,
    statusFilter,
    stats,
    oneTimeSecret,
    fetchKeys,
    createKey,
    revokeKey,
    clearOneTimeSecret,
    clearFilters,
  }
})
