import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { FacilityKey } from '../config/facility'
import { totalAllowance, type Facility } from './facilityStore'
import { useOrgStore } from './orgStore'

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'
export type RequestTerm = 'one_time' | 'recurring'

export interface RequestItem { key: FacilityKey; requested: number; approved?: number }
export interface RequestEvent { at: string; label: string; note?: string }

export interface ResourceRequest {
    id: string
    ref: string
    items: RequestItem[]
    term: RequestTerm
    justification: string
    requestedBy: string
    createdAt: string
    status: RequestStatus
    decidedAt?: string
    decisionNote?: string
    events: RequestEvent[]
}

export interface FacilityUsage { allowance: number; used: number }

export interface NewRequestPayload {
    items: { key: FacilityKey; requested: number }[]
    term: RequestTerm
    justification: string
    requestedBy: string
}

/** Approved, but for less than was asked */
export const isPartial = (r: ResourceRequest) =>
    r.status === 'approved' && r.items.some(i => (i.approved ?? 0) < i.requested)

/* ---------------- api ---------------- */
const API_URL = import.meta.env.VITE_API_URL ?? ''

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
    // Change this if your app keeps the token somewhere else
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    })
    if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.message ?? `Request failed (${res.status})`)
    }
    return res.json() as Promise<T>
}

const emptyFacility = (): Record<FacilityKey, FacilityUsage> => ({
    cpu_hours: { allowance: 0, used: 0 },
    gpu_hours: { allowance: 0, used: 0 },
    storage_gb: { allowance: 0, used: 0 },
    lambda_hours: { allowance: 0, used: 0 },
    network_gb: { allowance: 0, used: 0 },
})

/* ---------------- store ---------------- */
export const useResourceRequestStore = defineStore('orgResourceRequests', () => {
    const orgStore = useOrgStore()

    const requests = ref<ResourceRequest[]>([])
    const facility = ref(emptyFacility())
    const loading = ref(false)
    const loaded = ref(false)
    const error = ref<string | null>(null)

    let latestRequest = 0
    let loadedOrgId: string | null = null

    const orgPath = (orgId: string) => `/api/orgs/${encodeURIComponent(orgId)}`

    function activeOrgId(): string {
        const orgId = orgStore.activeOrg?.id
        if (!orgId) throw new Error('No organization selected.')
        return orgId
    }

    /** Insert or replace, ignoring answers for an organization no longer on screen */
    function upsert(orgId: string, r: ResourceRequest) {
        if (orgId !== orgStore.activeOrg?.id) return
        const i = requests.value.findIndex(x => x.id === r.id)
        if (i === -1) requests.value.unshift(r)
        else requests.value[i] = r
    }

    async function fetchRequests() {
        const requestId = ++latestRequest
        const orgId = orgStore.activeOrg?.id
        error.value = null

        // Never show one organization's requests under another's name
        if (orgId !== loadedOrgId) {
            requests.value = []
            facility.value = emptyFacility()
            loaded.value = false
            loadedOrgId = null
        }
        if (!orgId) {
            loading.value = false
            return
        }

        loading.value = true
        try {
            const [list, facilities] = await Promise.all([
                api<ResourceRequest[]>(`${orgPath(orgId)}/resource-requests`),
                api<Record<FacilityKey, Facility>>(`${orgPath(orgId)}/facilities`),
            ])
            if (requestId !== latestRequest) return

            const usage = emptyFacility()
            for (const key of Object.keys(usage) as FacilityKey[]) {
                const f = facilities[key]
                usage[key] = { allowance: totalAllowance(f), used: f.consumed + f.reserved }
            }
            requests.value = list
            facility.value = usage
            loaded.value = true
            loadedOrgId = orgId
        } catch (e) {
            if (requestId !== latestRequest) return
            error.value = e instanceof Error ? e.message : 'Could not load requests.'
        } finally {
            if (requestId === latestRequest) loading.value = false
        }
    }

    async function createRequest(p: NewRequestPayload): Promise<ResourceRequest> {
        const orgId = activeOrgId()
        // The server takes the requester from the signed-in user
        const { items, term, justification } = p
        const created = await api<ResourceRequest>(`${orgPath(orgId)}/resource-requests`, {
            method: 'POST',
            body: JSON.stringify({ items, term, justification }),
        })
        upsert(orgId, created)
        return created
    }

    async function cancelRequest(id: string) {
        const orgId = activeOrgId()
        const updated = await api<ResourceRequest>(
            `${orgPath(orgId)}/resource-requests/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
        upsert(orgId, updated)
    }

    const byId = (id: string) => requests.value.find(r => r.id === id)

    return { requests, facility, loading, loaded, error, fetchRequests, createRequest, cancelRequest, byId }
})