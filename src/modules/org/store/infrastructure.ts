import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useOrgStore } from './orgStore'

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

export interface ServiceSummary {
  name: string
  key: InfrastructureService
  state: InfrastructureStatus
  resources: number
  note: string
}

/** null = the metric is not available, which is different from zero */
export interface Capacity {
  cpu: { totalCores: number; allocatedCores: number; observedPercent: number | null; peakPercent: number | null }
  memory: { totalGb: number; allocatedGb: number; observedGb: number | null; peakGb: number | null }
  gpu: { totalSlices: number; allocatedSlices: number; observedPercent: number | null; peakPercent: number | null }
  storage: { totalGb: number; usedGb: number; reservedGb: number }
  network: { inboundGb: number | null; outboundGb: number | null; egressLimitGb: number }
}

export interface Observation {
  tone: 'warning' | 'info'
  title: string
  text: string
}

interface InfrastructureResponse {
  capacity: Capacity
  services: ServiceSummary[]
  resources: ResourceRecord[]
  observations: Observation[]
}

const API_URL = import.meta.env.VITE_API_URL ?? ''

async function api<T>(path: string): Promise<T> {
  // Change this if your app keeps the token somewhere else
  const token = localStorage.getItem('token')
  const res = await fetch(`${API_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.message ?? `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

const emptyCapacity = (): Capacity => ({
  cpu: { totalCores: 0, allocatedCores: 0, observedPercent: null, peakPercent: null },
  memory: { totalGb: 0, allocatedGb: 0, observedGb: null, peakGb: null },
  gpu: { totalSlices: 0, allocatedSlices: 0, observedPercent: null, peakPercent: null },
  storage: { totalGb: 0, usedGb: 0, reservedGb: 0 },
  network: { inboundGb: null, outboundGb: null, egressLimitGb: 0 },
})

const timeAgo = (iso: string) => {
  const mins = Math.max(0, Math.floor((Date.now() - +new Date(iso)) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  if (mins < 1440) return `${Math.floor(mins / 60)} h ago`
  return `${Math.floor(mins / 1440)} d ago`
}

export const useOrganizationInfrastructureStore = defineStore('org-infrastructure', () => {
  const orgStore = useOrgStore()

  const period = ref<'1h' | '24h' | '7d' | '30d'>('24h')
  const selectedService = ref<'All' | InfrastructureService>('All')

  const capacity = ref<Capacity>(emptyCapacity())
  const services = ref<ServiceSummary[]>([])
  const resources = ref<ResourceRecord[]>([])
  const observations = ref<Observation[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  let latestRequest = 0
  let loadedOrgId: string | null = null

  async function fetchInfrastructure() {
    const requestId = ++latestRequest
    const orgId = orgStore.activeOrg?.id
    error.value = null

    // Never show one organization's resources under another's name
    if (orgId !== loadedOrgId) {
      capacity.value = emptyCapacity()
      services.value = []
      resources.value = []
      observations.value = []
      loadedOrgId = null
    }
    if (!orgId) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      const data = await api<InfrastructureResponse>(
        `/api/orgs/${encodeURIComponent(orgId)}/infrastructure?period=${period.value}`)
      if (requestId !== latestRequest) return
      capacity.value = data.capacity
      services.value = data.services
      resources.value = data.resources.map(r => ({ ...r, updatedAt: timeAgo(r.updatedAt) }))
      observations.value = data.observations
      loadedOrgId = orgId
    } catch (e) {
      if (requestId !== latestRequest) return
      error.value = e instanceof Error ? e.message : 'Could not load infrastructure.'
    } finally {
      if (requestId === latestRequest) loading.value = false
    }
  }

  const filteredResources = computed(() => selectedService.value === 'All'
    ? resources.value
    : resources.value.filter(resource => resource.service === selectedService.value))

  const totalStoragePercent = computed(() => capacity.value.storage.totalGb
    ? capacity.value.storage.usedGb / capacity.value.storage.totalGb * 100 : 0)
  const egressPercent = computed(() => capacity.value.network.egressLimitGb
    ? (capacity.value.network.outboundGb ?? 0) / capacity.value.network.egressLimitGb * 100 : 0)

  function format(value: number | null, digits = 0) {
    if (value === null || !Number.isFinite(value)) return '—'
    return new Intl.NumberFormat('en-KE', { maximumFractionDigits: digits }).format(value)
  }

  // Loads on first use, and again when the organization or telemetry window changes
  watch([() => orgStore.activeOrg?.id, period], fetchInfrastructure, { immediate: true })

  return {
    period, selectedService, capacity, services, resources, observations, loading, error,
    filteredResources, totalStoragePercent, egressPercent, format, fetchInfrastructure,
  }
})