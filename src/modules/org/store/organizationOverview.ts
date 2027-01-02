import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useOrgStore } from './orgStore'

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

export interface OverviewActivity {
  id: string
  time: string
  actor: string
  action: string
  target: string
  detail: string
  level: 'info' | 'warning' | 'security'
}

export interface Checkpoint {
  tone: 'ok' | 'warning'
  title: string
  detail: string
  route: string
  action: string
}

interface OverviewResponse {
  organization: {
    name: string
    legalName: string
    facilityReference: string
    facilityRenewsAt: string | null
    verification: string
    environment: string
  }
  capacity: ReturnType<typeof emptyCapacity>
  workloads: OverviewWorkload[]
  requests: ResourceRequest[]
  pendingRequests: number
  activity: OverviewActivity[]
  checkpoints: Checkpoint[]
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

const emptyOrganization = () => ({
  name: '', legalName: '', facilityReference: '', facilityRenewsAt: '—', verification: '—', environment: '',
})

const emptyCapacity = () => ({
  cpuHoursUsed: 0, cpuHoursAllocated: 0,
  gpuHoursUsed: 0, gpuHoursAllocated: 0,
  activeVms: 0, vmLimit: 0,
  databases: 0, databaseLimit: 0,
  storageUsedGb: 0, storageLimitGb: 0,
})

const timeAgo = (iso: string) => {
  const mins = Math.max(0, Math.floor((Date.now() - +new Date(iso)) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  if (mins < 1440) return `${Math.floor(mins / 60)} h ago`
  return `${Math.floor(mins / 1440)} d ago`
}

/** Time of day for today's events, otherwise the date */
const eventTime = (iso: string) => {
  const d = new Date(iso)
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString('en-GB')
    : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

const longDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

export const useOrganizationOverviewStore = defineStore('org-overview', () => {
  const orgStore = useOrgStore()

  const organization = ref(emptyOrganization())
  const capacity = ref(emptyCapacity())
  const workloads = ref<OverviewWorkload[]>([])
  const requests = ref<ResourceRequest[]>([])
  const pendingRequests = ref(0)
  const activity = ref<OverviewActivity[]>([])
  const checkpoints = ref<Checkpoint[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  let latestRequest = 0
  let loadedOrgId: string | null = null

  async function fetchOverview() {
    const requestId = ++latestRequest
    const orgId = orgStore.activeOrg?.id
    error.value = null

    // Never show one organization's position under another's name
    if (orgId !== loadedOrgId) {
      organization.value = emptyOrganization()
      capacity.value = emptyCapacity()
      workloads.value = []
      requests.value = []
      pendingRequests.value = 0
      activity.value = []
      checkpoints.value = []
      loadedOrgId = null
    }
    if (!orgId) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      const data = await api<OverviewResponse>(`/api/orgs/${encodeURIComponent(orgId)}/overview`)
      if (requestId !== latestRequest) return
      organization.value = { ...data.organization, facilityRenewsAt: longDate(data.organization.facilityRenewsAt) }
      capacity.value = data.capacity
      workloads.value = data.workloads.map(w => ({ ...w, updatedAt: timeAgo(w.updatedAt) }))
      requests.value = data.requests.map(r => ({ ...r, requestedAt: timeAgo(r.requestedAt) }))
      pendingRequests.value = data.pendingRequests
      activity.value = data.activity.map(a => ({ ...a, time: eventTime(a.time) }))
      checkpoints.value = data.checkpoints
      loadedOrgId = orgId
    } catch (e) {
      if (requestId !== latestRequest) return
      error.value = e instanceof Error ? e.message : 'Could not load the overview.'
    } finally {
      if (requestId === latestRequest) loading.value = false
    }
  }

  const cpuPercent = computed(() => capacity.value.cpuHoursAllocated ? capacity.value.cpuHoursUsed / capacity.value.cpuHoursAllocated * 100 : 0)
  const gpuPercent = computed(() => capacity.value.gpuHoursAllocated ? capacity.value.gpuHoursUsed / capacity.value.gpuHoursAllocated * 100 : 0)

  function formatNumber(value: number) {
    return new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 }).format(value)
  }

  // Loads on first use, and again when the organization changes
  watch(() => orgStore.activeOrg?.id, fetchOverview, { immediate: true })

  return {
    organization, capacity, workloads, requests, pendingRequests, activity, checkpoints, loading, error,
    cpuPercent, gpuPercent, formatNumber, fetchOverview,
  }
})