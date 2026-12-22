import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { FacilityKey } from '../config/facility'

export interface UsageRecord { date: string; memberId: string; service: string; value: number }
export interface TopResource { name: string; owner: string; service: string; share: number }

export const usageMembers = [
    { id: 'm-1', name: 'John' }, { id: 'm-2', name: 'Mike' },
    { id: 'm-3', name: 'Sarah' }, { id: 'm-4', name: 'Grace' },
]

/** Storage is a level (GB held on a day). Everything else is consumed per day. */
export const isLevel = (k: FacilityKey) => k === 'storage_gb'

export const dayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/* ---------------- mock data ---------------- */
const DAYS = 100

const CFG: Record<FacilityKey, { rates: Record<string, number>; services: Record<string, number> }> = {
    cpu_hours: { rates: { 'm-1': 110, 'm-2': 88, 'm-3': 37, 'm-4': 12 }, services: { VMs: 0.7, Databases: 0.2, 'ML projects': 0.1 } },
    gpu_hours: { rates: { 'm-1': 9, 'm-2': 19 }, services: { 'GPU VMs': 0.75, 'ML projects': 0.25 } },
    storage_gb: { rates: { 'm-1': 700, 'm-2': 400, 'm-3': 150, 'm-4': 60 }, services: { Buckets: 0.55, Databases: 0.3, 'VM disks': 0.15 } },
    lambda_hours: { rates: { 'm-1': 3, 'm-2': 1 }, services: { Functions: 1 } },
    network_gb: { rates: { 'm-1': 10, 'm-2': 3.7 }, services: { Buckets: 0.5, VMs: 0.3, Databases: 0.2 } },
}

const TOP: Record<FacilityKey, TopResource[]> = {
    cpu_hours: [
        { name: 'build-runner', owner: 'Mike', service: 'VMs', share: 0.22 },
        { name: 'reporting-vm', owner: 'Sarah', service: 'VMs', share: 0.14 },
        { name: 'staging-api', owner: 'Mike', service: 'VMs', share: 0.12 },
        { name: 'nextgen-dev-db', owner: 'Mike', service: 'Databases', share: 0.1 },
        { name: 'admin-bastion', owner: 'John', service: 'VMs', share: 0.09 },
    ],
    gpu_hours: [
        { name: 'game-server-gpu-01', owner: 'Mike', service: 'GPU VMs', share: 0.5 },
        { name: 'player-churn-model', owner: 'Mike', service: 'ML projects', share: 0.2 },
        { name: 'training-gpu-02', owner: 'Mike', service: 'GPU VMs', share: 0.15 },
        { name: 'research-gpu', owner: 'John', service: 'GPU VMs', share: 0.15 },
    ],
    storage_gb: [
        { name: 'game-builds', owner: 'Mike', service: 'Buckets', share: 0.28 },
        { name: 'nextgen-assets', owner: 'John', service: 'Buckets', share: 0.22 },
        { name: 'nextgen-production-db', owner: 'Sarah', service: 'Databases', share: 0.15 },
        { name: 'nextgen-dev-db', owner: 'Mike', service: 'Databases', share: 0.1 },
        { name: 'nextgen-backups', owner: 'John', service: 'Buckets', share: 0.08 },
    ],
    lambda_hours: [
        { name: 'matchmaking-fn', owner: 'Mike', service: 'Functions', share: 0.6 },
        { name: 'leaderboard-sync', owner: 'John', service: 'Functions', share: 0.4 },
    ],
    network_gb: [
        { name: 'game-builds', owner: 'Mike', service: 'Buckets', share: 0.4 },
        { name: 'nextgen-assets', owner: 'John', service: 'Buckets', share: 0.35 },
        { name: 'staging-api', owner: 'Mike', service: 'VMs', share: 0.25 },
    ],
}

const IDLE: Record<FacilityKey, { name: string; owner: string; note: string }[]> = {
    cpu_hours: [{ name: 'sandbox-vm', owner: 'Grace', note: 'under 2% CPU for 6 days, still running' }],
    gpu_hours: [{ name: 'training-gpu-02', owner: 'Mike', note: 'no GPU load for 5 days, still running' }],
    storage_gb: [], lambda_hours: [], network_gb: [],
}

const seeded = (seed: string) => {
    let h = 0
    for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
    return () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296 }
}

const generate = (key: FacilityKey): UsageRecord[] => {
    const { rates, services } = CFG[key]
    const rnd = seeded('usage-' + key)
    const out: UsageRecord[] = []
    const today = new Date()
    for (let i = DAYS - 1; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
        const weekend = d.getDay() === 0 || d.getDay() === 6
        for (const [memberId, rate] of Object.entries(rates)) {
            const base = isLevel(key)
                ? rate * (0.88 + (0.12 * (DAYS - 1 - i)) / (DAYS - 1)) + (rnd() - 0.5) * rate * 0.01
                : rate * (0.65 + rnd() * 0.7) * (weekend ? 0.55 : 1)
            for (const [service, share] of Object.entries(services))
                out.push({ date: dayKey(d), memberId, service, value: +(base * share).toFixed(2) })
        }
    }
    return out
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

export const useUsageStore = defineStore('orgUsage', () => {
    const records = ref<Record<FacilityKey, UsageRecord[]> | null>(null)
    const loading = ref(false)

    async function fetchUsage() {
        loading.value = true
        try {
            // TODO: GET /api/orgs/:orgId/usage?resource=&from=&to=  (daily rows by member and service)
            await delay(400)
            records.value = Object.fromEntries(
                (Object.keys(CFG) as FacilityKey[]).map(k => [k, generate(k)])
            ) as Record<FacilityKey, UsageRecord[]>
        } finally {
            loading.value = false
        }
    }

    return { records, loading, fetchUsage, top: TOP, idle: IDLE }
})