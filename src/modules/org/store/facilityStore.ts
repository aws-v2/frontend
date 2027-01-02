import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { FacilityKey } from '../config/facility'
import { useOrgStore } from './orgStore'

export type LedgerType = 'ALLOCATION' | 'RESERVATION' | 'CONSUMPTION' | 'RELEASE' | 'ADJUSTMENT' | 'EXPIRATION' | 'REVERSAL'

export interface MemberBudgetRow {
    memberId: string
    name: string
    type: 'founder' | 'associate'
    /** null = no per-member budget (founders draw from the unallocated reserve) */
    budget: number | null
    used: number
}
export interface TopUp { amount: number; expiresAt: string; ref?: string }

export interface Facility {
    key: FacilityKey
    base: number
    topUps: TopUp[]
    consumed: number
    reserved: number
    resetsAt: string
    alerts: number[]
    members: MemberBudgetRow[]
}

export interface LedgerEntry {
    id: string
    key: FacilityKey
    type: LedgerType
    /** Signed effect on the available balance */
    amount: number
    note: string
    memberName?: string
    ref?: string
    at: string
}

export interface Reservation {
    id: string
    key: FacilityKey
    memberName: string
    resource: string
    amount: number
    since: string
}

/* ---------- derived values ---------- */
export const totalAllowance = (f: Facility) =>
    f.base + f.topUps.filter(t => +new Date(t.expiresAt) > Date.now()).reduce((s, t) => s + t.amount, 0)
export const availableOf = (f: Facility) => Math.max(0, totalAllowance(f) - f.consumed - f.reserved)
export const committedPct = (f: Facility) => {
    const t = totalAllowance(f)
    return t ? ((f.consumed + f.reserved) / t) * 100 : 0
}

/* ---------- api ---------- */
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

/* ---------- store ---------- */
export const useFacilityStore = defineStore('orgFacilities', () => {
    const orgStore = useOrgStore()

    const facilities = ref<Record<FacilityKey, Facility> | null>(null)
    const ledger = ref<LedgerEntry[]>([])
    const reservations = ref<Reservation[]>([])
    const loading = ref(false)
    const error = ref<string | null>(null)

    let latestRequest = 0
    let loadedOrgId: string | null = null

    const basePath = (orgId: string) => `/api/orgs/${encodeURIComponent(orgId)}`

    function clear() {
        facilities.value = null
        ledger.value = []
        reservations.value = []
        loadedOrgId = null
    }

    async function fetchFacilities() {
        const requestId = ++latestRequest
        const orgId = orgStore.activeOrg?.id
        error.value = null

        // Never show one organization's figures under another's name
        if (orgId !== loadedOrgId) clear()
        if (!orgId) {
            loading.value = false
            return
        }

        loading.value = true
        try {
            const [f, l, r] = await Promise.all([
                api<Record<FacilityKey, Facility>>(`${basePath(orgId)}/facilities`),
                api<LedgerEntry[]>(`${basePath(orgId)}/ledger?limit=100`),
                api<Reservation[]>(`${basePath(orgId)}/reservations`),
            ])
            if (requestId !== latestRequest) return
            facilities.value = f
            ledger.value = l.sort((a, b) => b.at.localeCompare(a.at))
            reservations.value = r
            loadedOrgId = orgId
        } catch (e) {
            if (requestId !== latestRequest) return
            error.value = e instanceof Error ? e.message : 'Could not load facilities.'
        } finally {
            if (requestId === latestRequest) loading.value = false
        }
    }

    async function saveAlerts(key: FacilityKey, thresholds: number[]) {
        const orgId = orgStore.activeOrg?.id
        if (!orgId) return
        const updated = await api<Facility>(`${basePath(orgId)}/facilities/${key}/alerts`, {
            method: 'PUT',
            body: JSON.stringify({ thresholds }),
        })
        if (facilities.value && loadedOrgId === orgId) facilities.value[key] = updated
    }

    return { facilities, ledger, reservations, loading, error, fetchFacilities, saveAlerts }
})