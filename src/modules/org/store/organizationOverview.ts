import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type WorkloadState = 'Running' | 'Provisioning' | 'Stopped' | 'Degraded'
export type RequestState = 'Pending' | 'Approved' | 'Rejected'

export interface OverviewWorkload {
  id: string
  name: string
  service: 'EC2' | 'RDS' | 'S3' | 'Lambda' | 'SageMaker'
  owner: string
  state: WorkloadState
  usage: string
  updatedAt: string
}

export interface ResourceRequest {
  id: string
  requester: string
  summary: string
  requestedAt: string
  state: RequestState
  impact: 'Standard' | 'High'
}

export const useOrganizationOverviewStore = defineStore('org-overview', () => {
  const organization = ref({
    name: 'NextGen Gaming',
    legalName: 'NextGen Gaming Limited',
    facilityReference: 'SF-NGG-2026-001',
    facilityRenewsAt: '01 Jan 2027',
    verification: 'In review',
    environment: 'Production',
  })

  // Demonstration values. Replace with organization, billing and IAM API responses.
  const capacity = ref({
    cpuHoursUsed: 4820,
    cpuHoursAllocated: 10000,
    gpuHoursUsed: 324,
    gpuHoursAllocated: 1000,
    activeVms: 8,
    vmLimit: 20,
    databases: 3,
    databaseLimit: 8,
    storageUsedGb: 680,
    storageLimitGb: 2000,
  })

  const workloads = ref<OverviewWorkload[]>([
    { id: 'vm-1042', name: 'game-api-prod-01', service: 'EC2', owner: 'Mike', state: 'Running', usage: '4 vCPU · 16 GB RAM', updatedAt: '2 min ago' },
    { id: 'vm-1038', name: 'matchmaking-worker', service: 'EC2', owner: 'Sarah', state: 'Running', usage: '8 vCPU · 32 GB RAM', updatedAt: '5 min ago' },
    { id: 'db-0021', name: 'game_sessions', service: 'RDS', owner: 'John', state: 'Running', usage: 'PostgreSQL · 4 GB RAM', updatedAt: '8 min ago' },
    { id: 's3-0014', name: 'player-assets', service: 'S3', owner: 'Mike', state: 'Running', usage: '214 GB stored', updatedAt: '14 min ago' },
    { id: 'vm-1051', name: 'gpu-inference-test', service: 'EC2', owner: 'Sarah', state: 'Provisioning', usage: '1 GPU slice · 8 vCPU', updatedAt: '1 min ago' },
  ])

  const requests = ref<ResourceRequest[]>([
    { id: 'REQ-208', requester: 'Peter', summary: 'VM · 8 vCPU, 16 GB RAM', requestedAt: '12 min ago', state: 'Pending', impact: 'High' },
    { id: 'REQ-205', requester: 'Grace', summary: 'RDS · PostgreSQL database', requestedAt: '46 min ago', state: 'Pending', impact: 'Standard' },
    { id: 'REQ-201', requester: 'Mike', summary: 'GPU VM · 1 GPU slice', requestedAt: 'Yesterday', state: 'Approved', impact: 'High' },
  ])

  const activity = ref([
    { id: 'a1', time: '09:42:18', actor: 'Mike', action: 'Provisioned VM', target: 'game-api-prod-01', detail: '4 vCPU · 16 GB RAM', level: 'info' },
    { id: 'a2', time: '09:36:02', actor: 'Sarah', action: 'Started VM', target: 'matchmaking-worker', detail: 'vm-1038', level: 'info' },
    { id: 'a3', time: '09:18:44', actor: 'System', action: 'GPU allocation threshold', target: 'GPU facility', detail: '32.4% of monthly allocation used', level: 'warning' },
    { id: 'a4', time: '08:51:09', actor: 'John', action: 'Granted permission', target: 'Peter', detail: 'rds.database.provision', level: 'security' },
  ])

  const cpuPercent = computed(() => capacity.value.cpuHoursAllocated ? capacity.value.cpuHoursUsed / capacity.value.cpuHoursAllocated * 100 : 0)
  const gpuPercent = computed(() => capacity.value.gpuHoursAllocated ? capacity.value.gpuHoursUsed / capacity.value.gpuHoursAllocated * 100 : 0)
  const pendingRequests = computed(() => requests.value.filter(item => item.state === 'Pending').length)

  function formatNumber(value: number) {
    return new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 }).format(value)
  }

  return { organization, capacity, workloads, requests, activity, cpuPercent, gpuPercent, pendingRequests, formatNumber }
})
