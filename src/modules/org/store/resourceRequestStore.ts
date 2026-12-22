import { defineStore } from 'pinia'
import { ref } from 'vue'
import { facilityDefs, type FacilityKey } from '../config/facility'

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

/* ---------------- mock data ---------------- */
const ago = (days: number, hours = 0) => new Date(Date.now() - days * 864e5 - hours * 36e5).toISOString()
const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const seed = (): ResourceRequest[] => [
    {
        id: 'rq-4', ref: 'REQ-1004', term: 'recurring', requestedBy: 'john', status: 'pending', createdAt: ago(2),
        items: [{ key: 'gpu_hours', requested: 500 }, { key: 'cpu_hours', requested: 1000 }],
        justification: 'We are starting nightly training runs for the player-churn model and need more GPU capacity every month.',
        events: [{ at: ago(2), label: 'Submitted' }, { at: ago(1, 6), label: 'Under review' }],
    },
    {
        id: 'rq-3', ref: 'REQ-1003', term: 'one_time', requestedBy: 'john', status: 'approved', createdAt: ago(20), decidedAt: ago(19),
        items: [{ key: 'storage_gb', requested: 500, approved: 500 }],
        justification: 'One-off import of historical game build archives.',
        decisionNote: 'Approved as requested.',
        events: [{ at: ago(20), label: 'Submitted' }, { at: ago(19, 12), label: 'Under review' }, { at: ago(19), label: 'Approved', note: 'Approved as requested.' }],
    },
    {
        id: 'rq-2', ref: 'REQ-1002', term: 'recurring', requestedBy: 'john', status: 'approved', createdAt: ago(45), decidedAt: ago(42),
        items: [{ key: 'gpu_hours', requested: 300, approved: 200 }],
        justification: 'Extra GPU hours for the game-server load testing programme.',
        decisionNote: 'Approved for 200 hours. Request again with usage figures if you need more.',
        events: [{ at: ago(45), label: 'Submitted' }, { at: ago(43), label: 'Under review' }, { at: ago(42), label: 'Approved', note: 'Approved for 200 hours. Request again with usage figures if you need more.' }],
    },
    {
        id: 'rq-1', ref: 'REQ-1001', term: 'recurring', requestedBy: 'john', status: 'rejected', createdAt: ago(70), decidedAt: ago(68),
        items: [{ key: 'lambda_hours', requested: 100 }],
        justification: 'Planned migration of matchmaking jobs to functions.',
        decisionNote: 'Current Lambda allowance is not yet fully used.',
        events: [{ at: ago(70), label: 'Submitted' }, { at: ago(68), label: 'Declined', note: 'Current Lambda allowance is not yet fully used.' }],
    },
    {
        id: 'rq-0', ref: 'REQ-1000', term: 'one_time', requestedBy: 'john', status: 'cancelled', createdAt: ago(90),
        items: [{ key: 'network_gb', requested: 200 }],
        justification: 'Launch event traffic. No longer needed.',
        events: [{ at: ago(90), label: 'Submitted' }, { at: ago(89), label: 'Cancelled by requester' }],
    },
]

const mockFacility = (): Record<FacilityKey, FacilityUsage> => ({
    cpu_hours: { allowance: 10000, used: 7420 },
    gpu_hours: { allowance: 1000, used: 824 },
    storage_gb: { allowance: 2000, used: 1310 },
    lambda_hours: { allowance: 500, used: 120 },
    network_gb: { allowance: 1000, used: 410 },
})

/* ---------------- store ---------------- */
export const useResourceRequestStore = defineStore('orgResourceRequests', () => {
    const requests = ref<ResourceRequest[]>([])
    const facility = ref<Record<FacilityKey, FacilityUsage>>(mockFacility())
    const loading = ref(false)
    const loaded = ref(false)

    async function fetchRequests() {
        loading.value = true
        try {
            // TODO: GET /api/orgs/:orgId/resource-requests and GET /api/orgs/:orgId/facility
            await delay(400)
            requests.value = seed()
            facility.value = mockFacility()
            loaded.value = true
        } finally {
            loading.value = false
        }
    }

    async function createRequest(p: NewRequestPayload): Promise<ResourceRequest> {
        // TODO: POST /api/orgs/:orgId/resource-requests
        await delay(600)
        const now = new Date().toISOString()
        const created: ResourceRequest = {
            id: crypto.randomUUID(),
            ref: `REQ-${1005 + requests.value.length}`,
            items: p.items,
            term: p.term,
            justification: p.justification,
            requestedBy: p.requestedBy,
            createdAt: now,
            status: 'pending',
            events: [{ at: now, label: 'Submitted' }],
        }
        requests.value.unshift(created)
        return created
    }

    async function cancelRequest(id: string) {
        // TODO: POST /api/orgs/:orgId/resource-requests/:id/cancel (only valid while pending)
        await delay(400)
        const r = requests.value.find(x => x.id === id)
        if (!r || r.status !== 'pending') throw new Error('Only pending requests can be cancelled.')
        r.status = 'cancelled'
        r.events.push({ at: new Date().toISOString(), label: 'Cancelled by requester' })
    }

    const byId = (id: string) => requests.value.find(r => r.id === id)

    return { requests, facility, loading, loaded, fetchRequests, createRequest, cancelRequest, byId }
})