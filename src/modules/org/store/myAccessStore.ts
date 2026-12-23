import { defineStore } from 'pinia'
import { ref } from 'vue'
import { allocationDefs, type AllocationKey } from '../config/allocations'
import type { MemberStatus } from './memberStore'

export interface MyAllocation { limit: number; used: number }

export interface MyAccess {
    status: MemberStatus
    permissions: string[]
    allocations: Record<AllocationKey, MyAllocation>
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

// Mock: mirrors Mike's data from the admin side. He has an AI & ML allocation but no
// permission for it, which shows the "needs permission" note.
const MOCK_PERMISSIONS = [
    'ec2.vm.provision', 'ec2.vm.gpu.provision', 'ec2.vm.start', 'ec2.vm.stop',
    'rds.database.provision', 's3.bucket.provision',
]
const MOCK_ALLOC: Partial<Record<AllocationKey, [number, number]>> = {
    cpu_hours: [300, 182], gpu_hours: [100, 64], active_vms: [5, 3],
    databases: [3, 2], storage_gb: [50, 31], sagemaker_projects: [2, 1],
}

export const useMyAccessStore = defineStore('orgMyAccess', () => {
    const access = ref<MyAccess | null>(null)
    const loading = ref(false)

    async function fetchAccess() {
        loading.value = true
        try {
            // TODO: GET /api/orgs/:orgId/me/access (status, permissions, allocation limits and usage)
            await delay(400)
            access.value = {
                status: 'active',
                permissions: MOCK_PERMISSIONS,
                allocations: Object.fromEntries(allocationDefs.map(d => {
                    const [limit = 0, used = 0] = MOCK_ALLOC[d.key] ?? []
                    return [d.key, { limit, used }]
                })) as Record<AllocationKey, MyAllocation>,
            }
        } finally {
            loading.value = false
        }
    }

    return { access, loading, fetchAccess }
})