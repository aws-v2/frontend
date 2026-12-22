import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type InfrastructureService = 'EC2' | 'RDS' | 'S3' | 'Lambda' | 'SageMaker'
export type InfrastructureStatus = 'Healthy' | 'Degraded' | 'Provisioning' | 'Stopped'

export interface ResourceRecord {
  id: string
  name: string
  service: InfrastructureService
  owner: string
  status: InfrastructureStatus
  cpu?: number
  memoryGb?: number
  gpu?: number
  storageGb?: number
  networkGb?: number
  region: string
  updatedAt: string
}

export const useOrganizationInfrastructureStore = defineStore('org-infrastructure', () => {
  const period = ref<'1h' | '24h' | '7d' | '30d'>('24h')
  const selectedService = ref<'All' | InfrastructureService>('All')

  // Illustrative telemetry snapshots, not live host measurements.
  const capacity = ref({
    cpu: { totalCores: 160, allocatedCores: 72, observedPercent: 46, peakPercent: 71 },
    memory: { totalGb: 512, allocatedGb: 286, observedGb: 214, peakGb: 338 },
    gpu: { totalSlices: 8, allocatedSlices: 3, observedPercent: 38, peakPercent: 62 },
    storage: { totalGb: 10000, usedGb: 3260, reservedGb: 1200 },
    network: { inboundGb: 184, outboundGb: 612, egressLimitGb: 2000 },
  })

  const services = ref([
    { name: 'EC2 Compute', key: 'EC2' as InfrastructureService, state: 'Healthy' as InfrastructureStatus, resources: 8, note: '8 running · 2 stopped' },
    { name: 'RDS Databases', key: 'RDS' as InfrastructureService, state: 'Healthy' as InfrastructureStatus, resources: 3, note: '3 available · 0 failing over' },
    { name: 'S3 Object Storage', key: 'S3' as InfrastructureService, state: 'Healthy' as InfrastructureStatus, resources: 4, note: '4 buckets · 0 policy errors' },
    { name: 'Lambda Functions', key: 'Lambda' as InfrastructureService, state: 'Healthy' as InfrastructureStatus, resources: 12, note: '12 deployed · 0 failed deployments' },
    { name: 'SageMaker Projects', key: 'SageMaker' as InfrastructureService, state: 'Degraded' as InfrastructureStatus, resources: 2, note: '1 training queue delayed' },
  ])

  const resources = ref<ResourceRecord[]>([
    { id: 'vm-1042', name: 'game-api-prod-01', service: 'EC2', owner: 'Mike', status: 'Healthy', cpu: 4, memoryGb: 16, storageGb: 80, networkGb: 42, region: 'KE-N1', updatedAt: '2 min ago' },
    { id: 'vm-1038', name: 'matchmaking-worker', service: 'EC2', owner: 'Sarah', status: 'Healthy', cpu: 8, memoryGb: 32, storageGb: 120, networkGb: 86, region: 'KE-N1', updatedAt: '5 min ago' },
    { id: 'vm-1051', name: 'gpu-inference-test', service: 'EC2', owner: 'Sarah', status: 'Provisioning', cpu: 8, memoryGb: 32, gpu: 1, storageGb: 100, networkGb: 0, region: 'KE-N1', updatedAt: '1 min ago' },
    { id: 'db-0021', name: 'game_sessions', service: 'RDS', owner: 'John', status: 'Healthy', memoryGb: 4, storageGb: 250, networkGb: 118, region: 'KE-N1', updatedAt: '8 min ago' },
    { id: 'db-0024', name: 'player_profiles', service: 'RDS', owner: 'Mike', status: 'Healthy', memoryGb: 8, storageGb: 420, networkGb: 64, region: 'KE-N1', updatedAt: '11 min ago' },
    { id: 's3-0014', name: 'player-assets', service: 'S3', owner: 'Mike', status: 'Healthy', storageGb: 214, networkGb: 176, region: 'KE-N1', updatedAt: '14 min ago' },
    { id: 'fn-0082', name: 'thumbnail-worker', service: 'Lambda', owner: 'Sarah', status: 'Healthy', networkGb: 12, region: 'KE-N1', updatedAt: '18 min ago' },
    { id: 'sm-0007', name: 'recommendation-model-v2', service: 'SageMaker', owner: 'John', status: 'Degraded', gpu: 2, memoryGb: 48, storageGb: 310, networkGb: 22, region: 'KE-N1', updatedAt: '23 min ago' },
  ])

  const filteredResources = computed(() => selectedService.value === 'All'
    ? resources.value
    : resources.value.filter(resource => resource.service === selectedService.value))

  const totalStoragePercent = computed(() => capacity.value.storage.totalGb
    ? capacity.value.storage.usedGb / capacity.value.storage.totalGb * 100 : 0)
  const egressPercent = computed(() => capacity.value.network.egressLimitGb
    ? capacity.value.network.outboundGb / capacity.value.network.egressLimitGb * 100 : 0)

  function format(value: number, digits = 0) {
    return new Intl.NumberFormat('en-KE', { maximumFractionDigits: digits }).format(value)
  }

  return { period, selectedService, capacity, services, resources, filteredResources, totalStoragePercent, egressPercent, format }
})
