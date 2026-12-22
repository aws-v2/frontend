import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { FacilityKey } from '../config/facility'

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

/* ---------- mock data ---------- */
const ago = (d: number, h = 0) => new Date(Date.now() - d * 864e5 - h * 36e5).toISOString()
const inDays = (d: number) => new Date(Date.now() + d * 864e5).toISOString()
const nextReset = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth() + 1, 1).toISOString() }
const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const B = (memberId: string, name: string, type: 'founder' | 'associate', budget: number | null, used: number): MemberBudgetRow =>
    ({ memberId, name, type, budget, used })

const mockFacilities = (): Record<FacilityKey, Facility> => ({
    cpu_hours: {
        key: 'cpu_hours', base: 10000, topUps: [], consumed: 7420, reserved: 480, resetsAt: nextReset(), alerts: [75, 90, 100],
        members: [B('m-1', 'John', 'founder', null, 3300), B('m-2', 'Mike', 'associate', 3000, 2650),
                  B('m-3', 'Sarah', 'associate', 1500, 1100), B('m-4', 'Grace', 'associate', 500, 370)],
    },
    gpu_hours: {
        key: 'gpu_hours', base: 1000, topUps: [], consumed: 824, reserved: 100, resetsAt: nextReset(), alerts: [50, 75, 90, 100],
        members: [B('m-1', 'John', 'founder', null, 264), B('m-2', 'Mike', 'associate', 600, 560)],
    },
    storage_gb: {
        key: 'storage_gb', base: 1500, topUps: [{ amount: 500, expiresAt: inDays(25), ref: 'REQ-1003' }],
        consumed: 1310, reserved: 0, resetsAt: nextReset(), alerts: [75, 90, 100],
        members: [B('m-1', 'John', 'founder', null, 700), B('m-2', 'Mike', 'associate', 500, 400),
                  B('m-3', 'Sarah', 'associate', 300, 150), B('m-4', 'Grace', 'associate', 100, 60)],
    },
    lambda_hours: {
        key: 'lambda_hours', base: 500, topUps: [], consumed: 120, reserved: 0, resetsAt: nextReset(), alerts: [90, 100],
        members: [B('m-1', 'John', 'founder', null, 90), B('m-2', 'Mike', 'associate', null, 30)],
    },
    network_gb: {
        key: 'network_gb', base: 1000, topUps: [], consumed: 410, reserved: 0, resetsAt: nextReset(), alerts: [90, 100],
        members: [B('m-1', 'John', 'founder', null, 300), B('m-2', 'Mike', 'associate', null, 110)],
    },
})

const E = (key: FacilityKey, type: LedgerType, amount: number, d: number, h: number, note: string, memberName?: string, ref?: string): LedgerEntry =>
    ({ id: crypto.randomUUID(), key, type, amount, note, memberName, ref, at: ago(d, h) })

const mockLedger = (): LedgerEntry[] => [
    E('gpu_hours', 'CONSUMPTION', -12.5, 0, 3, 'game-server-gpu-01 usage', 'Mike'),
    E('gpu_hours', 'RESERVATION', -100, 2, 0, 'game-server-gpu-01 reserved for the next renewal period', 'Mike'),
    E('gpu_hours', 'ALLOCATION', 200, 42, 0, 'Approved request, added to the monthly allowance', undefined, 'REQ-1002'),
    E('cpu_hours', 'CONSUMPTION', -38.4, 0, 5, 'build-runner usage', 'Mike'),
    E('cpu_hours', 'CONSUMPTION', -16, 0, 9, 'reporting-vm usage', 'Sarah'),
    E('cpu_hours', 'RESERVATION', -240, 1, 2, 'build-runner reserved', 'Mike'),
    E('cpu_hours', 'RESERVATION', -240, 3, 0, 'reporting-vm reserved', 'Sarah'),
    E('cpu_hours', 'RELEASE', 120, 4, 6, 'sandbox-vm stopped, unused reservation released', 'Grace'),
    E('cpu_hours', 'ADJUSTMENT', 50, 9, 0, 'Goodwill credit after a maintenance window', undefined),
    E('storage_gb', 'ALLOCATION', 500, 19, 0, 'Approved one-time top-up', undefined, 'REQ-1003'),
    E('storage_gb', 'CONSUMPTION', -14.8, 6, 0, 'game-builds bucket growth', 'Mike'),
    E('lambda_hours', 'CONSUMPTION', -4.2, 1, 7, 'matchmaking-fn invocations', 'Mike'),
    E('network_gb', 'CONSUMPTION', -22, 2, 4, 'Outbound transfer', 'John'),
    E('storage_gb', 'EXPIRATION', -200, 60, 0, 'Previous top-up expired unused'),
]

const mockReservations = (): Reservation[] => [
    { id: 'rs-1', key: 'cpu_hours', memberName: 'Mike', resource: 'build-runner', amount: 240, since: ago(1, 2) },
    { id: 'rs-2', key: 'cpu_hours', memberName: 'Sarah', resource: 'reporting-vm', amount: 240, since: ago(3) },
    { id: 'rs-3', key: 'gpu_hours', memberName: 'Mike', resource: 'game-server-gpu-01', amount: 100, since: ago(2) },
]

/* ---------- store ---------- */
export const useFacilityStore = defineStore('orgFacilities', () => {
    const facilities = ref<Record<FacilityKey, Facility> | null>(null)
    const ledger = ref<LedgerEntry[]>([])
    const reservations = ref<Reservation[]>([])
    const loading = ref(false)

    async function fetchFacilities() {
        loading.value = true
        try {
            // TODO: GET /api/orgs/:orgId/facilities, /ledger, /reservations
            await delay(400)
            facilities.value = mockFacilities()
            ledger.value = mockLedger().sort((a, b) => b.at.localeCompare(a.at))
            reservations.value = mockReservations()
        } finally {
            loading.value = false
        }
    }

    async function saveAlerts(key: FacilityKey, thresholds: number[]) {
        // TODO: PUT /api/orgs/:orgId/facilities/:key/alerts
        await delay(400)
        if (facilities.value) facilities.value[key].alerts = [...thresholds].sort((a, b) => a - b)
    }

    return { facilities, ledger, reservations, loading, fetchFacilities, saveAlerts }
})