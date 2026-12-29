import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type ServiceHealthStatus = 'HEALTHY' | 'DEGRADED' | 'OUTAGE' | 'UNKNOWN'
export type IssueSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
export type IssueStatus = 'OPEN' | 'INVESTIGATING' | 'IDENTIFIED' | 'RESOLVED'
export type IssueModule =
  | 'compute'
  | 'storage'
  | 'databases'
  | 'functions'
  | 'ai_ml'
  | 'hosts'
  | 'auth'
  | 'billing'

export interface ServiceHealthRecord {
  id: string
  name: string
  module: IssueModule
  status: ServiceHealthStatus
  telemetryAvailable: boolean
  endpointNote: string
  latencyMs: number | null
  lastCheckedAt: string | null
  summary: string
}

export interface IssueEvent {
  id: string
  timestamp: string
  author: string
  note: string
}

export interface SystemIssueRecord {
  id: string
  title: string
  description: string
  severity: IssueSeverity
  module: IssueModule
  status: IssueStatus
  firstObserved: string
  lastObserved: string
  errorCount: number
  affectedResource: string
  affectedHostIds: string[]
  suggestedAction: string
  events: IssueEvent[]
}

// Clearly labeled mock preview data.
// Services explicitly indicate whether real telemetry is connected.
const mockServices: ServiceHealthRecord[] = [
  {
    id: 'svc-compute',
    name: 'Compute Control Plane',
    module: 'compute',
    status: 'UNKNOWN',
    telemetryAvailable: false,
    endpointNote: 'GET /api/v1/admin/health/compute (not connected)',
    latencyMs: null,
    lastCheckedAt: null,
    summary: 'Live health probe not connected. Status cannot be confirmed.',
  },
  {
    id: 'svc-storage',
    name: 'Object Storage Gateway',
    module: 'storage',
    status: 'UNKNOWN',
    telemetryAvailable: false,
    endpointNote: 'GET /api/v1/admin/health/storage (not connected)',
    latencyMs: null,
    lastCheckedAt: null,
    summary: 'Live health probe not connected. Status cannot be confirmed.',
  },
  {
    id: 'svc-db',
    name: 'Managed Database Controller',
    module: 'databases',
    status: 'UNKNOWN',
    telemetryAvailable: false,
    endpointNote: 'GET /api/v1/admin/health/databases (not connected)',
    latencyMs: null,
    lastCheckedAt: null,
    summary: 'Live health probe not connected. Status cannot be confirmed.',
  },
  {
    id: 'svc-lambda',
    name: 'Serverless Runtime',
    module: 'functions',
    status: 'DEGRADED',
    telemetryAvailable: false,
    endpointNote: 'Mock preview record — not live telemetry',
    latencyMs: 620,
    lastCheckedAt: '2026-12-23T02:18:00Z',
    summary: 'Preview sample: elevated cold-start latency observed in af-south-1.',
  },
  {
    id: 'svc-ai',
    name: 'AI & ML Scheduler',
    module: 'ai_ml',
    status: 'UNKNOWN',
    telemetryAvailable: false,
    endpointNote: 'GET /api/v1/admin/health/ai-ml (not connected)',
    latencyMs: null,
    lastCheckedAt: null,
    summary: 'Live health probe not connected. Status cannot be confirmed.',
  },
  {
    id: 'svc-hosts',
    name: 'Host Telemetry Aggregator',
    module: 'hosts',
    status: 'DEGRADED',
    telemetryAvailable: false,
    endpointNote: 'Mock preview record — not live telemetry',
    latencyMs: 410,
    lastCheckedAt: '2026-12-23T02:15:00Z',
    summary: 'Preview sample: 1 host heartbeat stale beyond threshold.',
  },
  {
    id: 'svc-auth',
    name: 'Identity & Auth Service',
    module: 'auth',
    status: 'UNKNOWN',
    telemetryAvailable: false,
    endpointNote: 'GET /api/v1/admin/health/auth (not connected)',
    latencyMs: null,
    lastCheckedAt: null,
    summary: 'Live health probe not connected. Status cannot be confirmed.',
  },
  {
    id: 'svc-billing',
    name: 'Usage & Allocation Metering',
    module: 'billing',
    status: 'OUTAGE',
    telemetryAvailable: false,
    endpointNote: 'Mock preview record — not live telemetry',
    latencyMs: null,
    lastCheckedAt: '2026-12-20T07:30:00Z',
    summary: 'Preview sample: metering API key expired (swk_live_7b4e0a91).',
  },
]

const mockIssues: SystemIssueRecord[] = [
  {
    id: 'ISS-2041',
    title: 'Host heartbeat missing on hv-nbo-04',
    description:
      'Virtualization host hv-nbo-04 has not transmitted an agent heartbeat for over 18 minutes. Running customer workloads may be unreachable or experiencing degraded scheduling.',
    severity: 'CRITICAL',
    module: 'hosts',
    status: 'INVESTIGATING',
    firstObserved: '2026-12-23T02:02:00Z',
    lastObserved: '2026-12-23T02:20:00Z',
    errorCount: 14,
    affectedResource: 'hv-nbo-04 (10.20.1.14)',
    affectedHostIds: ['host-004'],
    suggestedAction: 'Check host network reachability, verify serwin-agent daemon status and inspect BMC/IPMI console.',
    events: [
      { id: 'ev-1', timestamp: '2026-12-23T02:02:00Z', author: 'Alert Engine (mock)', note: 'Heartbeat missed for 3 consecutive intervals.' },
      { id: 'ev-2', timestamp: '2026-12-23T02:09:00Z', author: 'Platform Ops (mock)', note: 'Escalated to infrastructure on-call for rack inspection.' },
    ],
  },
  {
    id: 'ISS-2040',
    title: 'Usage metering API credential expired',
    description:
      'The hourly usage sync pipeline failed authentication because system API key swk_live_7b4e0a91 expired on 2026-12-20.',
    severity: 'HIGH',
    module: 'billing',
    status: 'OPEN',
    firstObserved: '2026-12-20T08:00:00Z',
    lastObserved: '2026-12-23T02:00:00Z',
    errorCount: 66,
    affectedResource: 'billing-usage-sync',
    affectedHostIds: [],
    suggestedAction: 'Rotate credential under System API Keys once live key management backend is connected.',
    events: [
      { id: 'ev-3', timestamp: '2026-12-20T08:00:00Z', author: 'Billing Engine (mock)', note: 'Received HTTP 401 on hourly usage flush.' },
    ],
  },
  {
    id: 'ISS-2038',
    title: 'Elevated Lambda cold-start latency in af-south-1',
    description:
      'P95 function cold-start duration rose from 420 ms to 1,180 ms following increased burst invocation traffic.',
    severity: 'MEDIUM',
    module: 'functions',
    status: 'IDENTIFIED',
    firstObserved: '2026-12-22T15:30:00Z',
    lastObserved: '2026-12-23T01:50:00Z',
    errorCount: 28,
    affectedResource: 'lambda-runtime-pool-a',
    affectedHostIds: ['host-002'],
    suggestedAction: 'Increase pre-warmed sandbox workers or rebalance runtime pool capacity.',
    events: [
      { id: 'ev-4', timestamp: '2026-12-22T16:05:00Z', author: 'Runtime SRE (mock)', note: 'Identified contention on container image unpack cache.' },
    ],
  },
  {
    id: 'ISS-2035',
    title: 'High memory utilization warning on bm-nbo-03',
    description:
      'Physical host bm-nbo-03 sustained memory usage above 88% for more than 45 minutes.',
    severity: 'HIGH',
    module: 'compute',
    status: 'OPEN',
    firstObserved: '2026-12-22T22:10:00Z',
    lastObserved: '2026-12-23T02:18:00Z',
    errorCount: 9,
    affectedResource: 'bm-nbo-03 (10.20.1.13)',
    affectedHostIds: ['host-003'],
    suggestedAction: 'Pause new VM placements on bm-nbo-03 and plan live workload rebalance to bm-nbo-01.',
    events: [
      { id: 'ev-5', timestamp: '2026-12-22T22:10:00Z', author: 'Host Monitor (mock)', note: 'Memory threshold (85%) breached.' },
    ],
  },
  {
    id: 'ISS-2031',
    title: 'Intermittent S3 multipart upload retries',
    description:
      'Client retries increased briefly during gateway rolling reload. All uploads completed successfully after backoff.',
    severity: 'LOW',
    module: 'storage',
    status: 'RESOLVED',
    firstObserved: '2026-12-21T09:12:00Z',
    lastObserved: '2026-12-21T09:44:00Z',
    errorCount: 11,
    affectedResource: 's3-gateway-02',
    affectedHostIds: ['host-005'],
    suggestedAction: 'Verify graceful drain timeout configuration during gateway deploys.',
    events: [
      { id: 'ev-6', timestamp: '2026-12-21T09:48:00Z', author: 'Storage Team (mock)', note: 'Error rate returned to baseline after reload completed.' },
    ],
  },
  {
    id: 'ISS-2029',
    title: 'Automated RDS snapshot delayed by 6 minutes',
    description:
      'Scheduled daily snapshot for org-001 analytics cluster exceeded its soft window due to disk I/O contention.',
    severity: 'LOW',
    module: 'databases',
    status: 'RESOLVED',
    firstObserved: '2026-12-20T03:00:00Z',
    lastObserved: '2026-12-20T03:19:00Z',
    errorCount: 2,
    affectedResource: 'rds-pg-analytics-01',
    affectedHostIds: ['host-005'],
    suggestedAction: 'Stagger backup windows across storage nodes.',
    events: [
      { id: 'ev-7', timestamp: '2026-12-20T03:20:00Z', author: 'DB Ops (mock)', note: 'Snapshot completed with integrity check passed.' },
    ],
  },
]

export const useMonitoringStore = defineStore('admin-monitoring', () => {
  const backendConnected = ref(false)
  const services = ref<ServiceHealthRecord[]>([])
  const issues = ref<SystemIssueRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const searchQuery = ref('')
  const severityFilter = ref<'ALL' | IssueSeverity>('ALL')
  const moduleFilter = ref<'ALL' | IssueModule>('ALL')
  const statusFilter = ref<'ALL' | IssueStatus>('ALL')
  const selectedIssueId = ref<string | null>(null)

  const filteredIssues = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return issues.value.filter((issue) => {
      const matchesSeverity =
        severityFilter.value === 'ALL' || issue.severity === severityFilter.value
      const matchesModule = moduleFilter.value === 'ALL' || issue.module === moduleFilter.value
      const matchesStatus = statusFilter.value === 'ALL' || issue.status === statusFilter.value
      const matchesSearch =
        !q ||
        issue.id.toLowerCase().includes(q) ||
        issue.title.toLowerCase().includes(q) ||
        issue.description.toLowerCase().includes(q) ||
        issue.affectedResource.toLowerCase().includes(q)
      return matchesSeverity && matchesModule && matchesStatus && matchesSearch
    })
  })

  const selectedIssue = computed(() =>
    issues.value.find((i) => i.id === selectedIssueId.value) ?? null
  )

  const stats = computed(() => ({
    unresolved: issues.value.filter((i) => i.status !== 'RESOLVED').length,
    critical: issues.value.filter((i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED').length,
    high: issues.value.filter((i) => i.severity === 'HIGH' && i.status !== 'RESOLVED').length,
    resolved: issues.value.filter((i) => i.status === 'RESOLVED').length,
    unknownServices: services.value.filter((s) => s.status === 'UNKNOWN').length,
    degradedOrOutageServices: services.value.filter(
      (s) => s.status === 'DEGRADED' || s.status === 'OUTAGE'
    ).length,
  }))

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      // TODO: Replace with live backend endpoints:
      // GET /api/v1/admin/monitoring/services
      // GET /api/v1/admin/monitoring/issues
      await new Promise((resolve) => setTimeout(resolve, 160))
      services.value = mockServices.map((s) => ({ ...s }))
      issues.value = mockIssues.map((i) => ({
        ...i,
        affectedHostIds: [...i.affectedHostIds],
        events: i.events.map((e) => ({ ...e })),
      }))
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to load monitoring data.'
    } finally {
      loading.value = false
    }
  }

  function clearFilters() {
    searchQuery.value = ''
    severityFilter.value = 'ALL'
    moduleFilter.value = 'ALL'
    statusFilter.value = 'ALL'
  }

  function updateIssueStatusLocal(issueId: string, status: IssueStatus, note: string) {
    const issue = issues.value.find((i) => i.id === issueId)
    if (!issue) return
    // TODO: Persist via PATCH /api/v1/admin/monitoring/issues/{issueId}
    issue.status = status
    issue.lastObserved = new Date().toISOString()
    issue.events.unshift({
      id: `ev-${Date.now()}`,
      timestamp: new Date().toISOString(),
      author: 'System Admin (local preview)',
      note: note.trim() || `Status updated to ${status} (mock preview only).`,
    })
  }

  return {
    backendConnected,
    services,
    issues,
    filteredIssues,
    selectedIssueId,
    selectedIssue,
    loading,
    error,
    searchQuery,
    severityFilter,
    moduleFilter,
    statusFilter,
    stats,
    fetchAll,
    clearFilters,
    updateIssueStatusLocal,
  }
})
