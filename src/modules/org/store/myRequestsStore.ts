import { ref } from 'vue'
import { defineStore } from 'pinia'

export type RequestStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'cancelled'
export type RequestType = 'compute' | 'database' | 'storage' | 'ai_ml' | 'other'

export const typeLabels: Record<RequestType, string> = {
  compute: 'Compute', database: 'Database', storage: 'Storage', ai_ml: 'AI & ML', other: 'Other',
}

export interface NewRequest {
  title: string
  type: RequestType
  description: string
  requestedCapacity: string
  justification: string
}

export interface ResourceRequest extends NewRequest {
  id: string
  status: RequestStatus
  submittedAt: string
  reviewNote?: string | null
  reviewedAt?: string | null
  reviewedBy?: string | null
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  // TODO: use your existing API client or token source here
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.message || `Request failed (${res.status}).`)
  }
  return res.json()
}

const base = (orgId: string) => `/api/orgs/${encodeURIComponent(orgId)}/requests`
const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.')

export const useMyRequestsStore = defineStore('myRequests', () => {
  const requests = ref<ResourceRequest[]>([])
  const loading = ref(false)
  const submitting = ref(false)
  const error = ref<string | null>(null)
  let currentOrg: string | null = null
  let sequence = 0

  async function fetchRequests(orgId: string) {
    const call = ++sequence
    if (orgId !== currentOrg) requests.value = []
    currentOrg = orgId
    loading.value = true
    error.value = null
    try {
      const list = await api<ResourceRequest[]>(base(orgId))
      if (call === sequence) requests.value = list
    } catch (e) {
      if (call === sequence) error.value = message(e)
    } finally {
      if (call === sequence) loading.value = false
    }
  }

  async function submitRequest(orgId: string, payload: NewRequest) {
    submitting.value = true
    error.value = null
    try {
      const created = await api<ResourceRequest>(base(orgId), { method: 'POST', body: JSON.stringify(payload) })
      if (orgId === currentOrg) requests.value.unshift(created)
    } catch (e) {
      error.value = message(e)
      throw e
    } finally {
      submitting.value = false
    }
  }

  async function cancelRequest(requestId: string) {
    if (!currentOrg) return
    const updated = await api<ResourceRequest>(
      `${base(currentOrg)}/${encodeURIComponent(requestId)}/cancel`, { method: 'PATCH' })
    requests.value = requests.value.map((r) => (r.id === updated.id ? updated : r))
  }

  function reset() {
    sequence++
    currentOrg = null
    requests.value = []
    loading.value = false
    error.value = null
  }

  return { requests, loading, submitting, error, fetchRequests, submitRequest, cancelRequest, reset }
})