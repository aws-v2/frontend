import { defineStore } from 'pinia'
import { ref } from 'vue'
import { allocationDefs, type AllocationKey } from '../config/allocations'

export type ResourceType = 'vm' | 'gpu' | 'database' | 'bucket' | 'lambda' | 'sagemaker'
export type ResourceStatus = 'running' | 'stopped' | 'available' | 'failed'

export interface MemberResource {
    id: string
    type: ResourceType
    name: string
    status: ResourceStatus
    detail: string
    createdAt: string
}

export interface UsagePoint {
    label: string
    cpuHours: number
    gpuHours: number
    storageGb: number
}

export interface AllocationState {
    limit: number
    used: number
    /** Most this member can be given: their limit plus what is still unallocated in the org pool */
    poolMax: number
}

export interface ChatMessage {
    id: string
    from: 'admin' | 'member'
    author: string
    body: string
    at: string
}

export interface MemberDetails {
    resources: MemberResource[]
    usage: UsagePoint[]
    allocations: Record<AllocationKey, AllocationState>
    messages: ChatMessage[]
}

/* ---------------- mock data (remove when the API exists) ---------------- */

const seeded = (seed: string) => {
    let h = 0
    for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
    return () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296 }
}

const USAGE_SCALE: Record<string, { cpu: number; gpu: number; storage: number }> = {
    'm-1': { cpu: 5, gpu: 0, storage: 8 },
    'm-2': { cpu: 12, gpu: 4, storage: 31 },
    'm-3': { cpu: 6, gpu: 0, storage: 14 },
    'm-4': { cpu: 2, gpu: 0, storage: 3 },
}

const buildUsage = (id: string): UsagePoint[] => {
    const scale = USAGE_SCALE[id] ?? { cpu: 0, gpu: 0, storage: 0 }
    const rnd = seeded(id)
    let storage = scale.storage * 0.6
    const out: UsagePoint[] = []
    for (let i = 29; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        storage += rnd() * scale.storage * 0.03
        out.push({
            label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
            cpuHours: +(rnd() * scale.cpu).toFixed(1),
            gpuHours: scale.gpu ? +(rnd() * scale.gpu).toFixed(1) : 0,
            storageGb: +storage.toFixed(1),
        })
    }
    return out
}

const R = (id: string, type: ResourceType, name: string, status: ResourceStatus, detail: string, createdAt: string): MemberResource =>
    ({ id, type, name, status, detail, createdAt })

const MOCK_RESOURCES: Record<string, MemberResource[]> = {
    'm-1': [
        R('r1', 'vm', 'admin-bastion', 'running', '2 vCPU · 4 GB', '2026-11-02'),
        R('r2', 'bucket', 'nextgen-assets', 'available', '6.1 GB', '2026-11-02'),
        R('r3', 'bucket', 'nextgen-backups', 'available', '1.9 GB', '2026-11-10'),
    ],
    'm-2': [
        R('r4', 'gpu', 'game-server-gpu-01', 'running', '8 vCPU · 32 GB · 1 GPU', '2026-12-01'),
        R('r5', 'gpu', 'training-gpu-02', 'stopped', '8 vCPU · 32 GB · 1 GPU', '2026-12-08'),
        R('r6', 'vm', 'build-runner', 'running', '4 vCPU · 8 GB', '2026-11-20'),
        R('r7', 'vm', 'staging-api', 'running', '2 vCPU · 4 GB', '2026-11-25'),
        R('r8', 'database', 'nextgen-dev-db', 'available', 'PostgreSQL · 12.4 GB', '2026-11-22'),
        R('r9', 'database', 'leaderboard-db', 'available', 'MySQL · 3.2 GB', '2026-12-03'),
        R('r10', 'bucket', 'game-builds', 'available', '14.8 GB', '2026-11-21'),
        R('r11', 'lambda', 'matchmaking-fn', 'available', 'python3.12 · 512 MB', '2026-12-05'),
        R('r12', 'sagemaker', 'player-churn-model', 'running', 'Pipeline · 3 steps', '2026-12-09'),
    ],
    'm-3': [
        R('r13', 'vm', 'reporting-vm', 'running', '2 vCPU · 4 GB', '2026-12-02'),
        R('r14', 'database', 'nextgen-production-db', 'available', 'PostgreSQL · 9.6 GB', '2026-11-18'),
        R('r15', 'bucket', 'analytics-exports', 'available', '4.4 GB', '2026-12-04'),
    ],
    'm-4': [
        R('r16', 'vm', 'sandbox-vm', 'failed', '2 vCPU · 4 GB', '2026-12-10'),
    ],
}

const MOCK_ALLOC: Record<string, Partial<Record<AllocationKey, [number, number]>>> = {
    'm-2': { cpu_hours: [300, 182], gpu_hours: [100, 64], active_vms: [5, 3], databases: [3, 2], storage_gb: [50, 31], sagemaker_projects: [2, 1] },
    'm-3': { cpu_hours: [150, 58], active_vms: [3, 1], databases: [2, 2], storage_gb: [100, 14] },
    'm-4': { cpu_hours: [20, 12], active_vms: [1, 0], storage_gb: [10, 3] },
}

// Mock: how much of each facility is still unallocated in the org pool
const POOL_SPARE: Record<AllocationKey, number> = {
    cpu_hours: 200, gpu_hours: 200, active_vms: 10, databases: 4, storage_gb: 400, sagemaker_projects: 3,
}

const buildAllocations = (id: string) =>
    Object.fromEntries(allocationDefs.map(d => {
        const [limit = 0, used = 0] = (MOCK_ALLOC[id]?.[d.key] ?? []) as number[]
        return [d.key, { limit, used, poolMax: limit + POOL_SPARE[d.key] }]
    })) as Record<AllocationKey, AllocationState>

const MOCK_MESSAGES: Record<string, ChatMessage[]> = {
    'm-2': [
        { id: 'c1', from: 'admin', author: 'john', body: 'Mike, please stop training-gpu-02 when you are not using it.', at: '2026-12-18T09:12:00Z' },
        { id: 'c2', from: 'member', author: 'mike', body: 'Done. Stopped it this morning.', at: '2026-12-18T09:40:00Z' },
    ],
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

/* ---------------- store ---------------- */

export const useMemberDetailsStore = defineStore('orgMemberDetails', () => {
    const details = ref<Record<string, MemberDetails>>({})
    const loading = ref(false)

    async function fetchDetails(memberId: string, force = false) {
        if (details.value[memberId] && !force) return
        loading.value = true
        try {
            // TODO: GET /api/orgs/:orgId/members/:id/details (resources, usage, allocations, messages)
            await delay(400)
            details.value[memberId] = {
                resources: MOCK_RESOURCES[memberId] ?? [],
                usage: buildUsage(memberId),
                allocations: buildAllocations(memberId),
                messages: MOCK_MESSAGES[memberId] ?? [],
            }
        } finally {
            loading.value = false
        }
    }

    async function saveAllocations(memberId: string, limits: Record<AllocationKey, number>) {
        // TODO: PUT /api/orgs/:orgId/members/:id/allocations. Backend re-checks the pool atomically.
        await delay(500)
        const d = details.value[memberId]
        if (!d) return
        for (const key of Object.keys(limits) as AllocationKey[]) d.allocations[key].limit = limits[key]
    }

    async function sendMessage(memberId: string, body: string, author: string) {
        // TODO: POST /api/orgs/:orgId/members/:id/messages (deliver via the notifications channel)
        await delay(250)
        details.value[memberId]?.messages.push({
            id: crypto.randomUUID(), from: 'admin', author, body, at: new Date().toISOString(),
        })
    }

    return { details, loading, fetchDetails, saveAllocations, sendMessage }
})