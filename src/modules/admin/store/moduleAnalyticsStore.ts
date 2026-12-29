import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type TimeRange = '24h' | '7d' | '30d' | '90d'
export type ModuleKey = 'compute' | 'storage' | 'databases' | 'functions' | 'ai_ml'

export interface ModuleMetricSummary {
  key: ModuleKey
  name: string
  serviceCode: string
  description: string
  resourceCount: number
  resourceLabel: string
  primaryUsageValue: string
  primaryUsageLabel: string
  provisioningCount: number
  failedOperations: number
  changePercent: number
  accent: string
  highlights: Array<{ label: string; value: string }>
  trend: number[]
  failedTrend: number[]
}

export interface TimeRangeDataset {
  labels: string[]
  modules: ModuleMetricSummary[]
}

// Clearly labeled mock preview data for UI verification only.
// Do NOT present these values as live production telemetry.
const MOCK_DATASETS: Record<TimeRange, TimeRangeDataset> = {
  '24h': {
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'],
    modules: [
      {
        key: 'compute',
        name: 'Compute',
        serviceCode: 'EC2',
        description: 'Customer virtual machines, instance provisioning and vCPU allocation.',
        resourceCount: 142,
        resourceLabel: 'Active instances',
        primaryUsageValue: '584 vCPU',
        primaryUsageLabel: 'Allocated compute',
        provisioningCount: 19,
        failedOperations: 2,
        changePercent: 4.1,
        accent: '#2563eb',
        highlights: [
          { label: 'Running VMs', value: '126' },
          { label: 'Stopped VMs', value: '16' },
          { label: 'Avg VM CPU (mock)', value: '41%' },
        ],
        trend: [128, 130, 135, 139, 141, 140, 142],
        failedTrend: [0, 0, 1, 0, 1, 0, 0],
      },
      {
        key: 'storage',
        name: 'Storage',
        serviceCode: 'S3',
        description: 'Object storage buckets, stored data volume and API request activity.',
        resourceCount: 84,
        resourceLabel: 'Total buckets',
        primaryUsageValue: '18.4 TB',
        primaryUsageLabel: 'Stored objects',
        provisioningCount: 7,
        failedOperations: 1,
        changePercent: 2.3,
        accent: '#059669',
        highlights: [
          { label: 'GET requests (mock)', value: '240K' },
          { label: 'PUT requests (mock)', value: '38K' },
          { label: 'Object count (mock)', value: '1.2M' },
        ],
        trend: [17.9, 18.0, 18.1, 18.2, 18.2, 18.3, 18.4],
        failedTrend: [0, 1, 0, 0, 0, 0, 0],
      },
      {
        key: 'databases',
        name: 'Databases',
        serviceCode: 'RDS',
        description: 'Managed relational database instances, connections and backups.',
        resourceCount: 31,
        resourceLabel: 'Database instances',
        primaryUsageValue: '642 conn',
        primaryUsageLabel: 'Peak connections',
        provisioningCount: 3,
        failedOperations: 0,
        changePercent: 1.4,
        accent: '#7c3aed',
        highlights: [
          { label: 'PostgreSQL', value: '21' },
          { label: 'MySQL', value: '10' },
          { label: 'Snapshots taken', value: '31' },
        ],
        trend: [480, 410, 520, 610, 642, 590, 540],
        failedTrend: [0, 0, 0, 0, 0, 0, 0],
      },
      {
        key: 'functions',
        name: 'Functions',
        serviceCode: 'Lambda',
        description: 'Serverless function deployments, invocations and execution errors.',
        resourceCount: 58,
        resourceLabel: 'Deployed functions',
        primaryUsageValue: '118K',
        primaryUsageLabel: 'Invocations',
        provisioningCount: 11,
        failedOperations: 9,
        changePercent: 6.8,
        accent: '#d97706',
        highlights: [
          { label: 'Avg duration (mock)', value: '142 ms' },
          { label: 'Cold starts (mock)', value: '4.2%' },
          { label: 'Error rate (mock)', value: '0.08%' },
        ],
        trend: [11, 9, 16, 22, 24, 19, 17],
        failedTrend: [1, 0, 2, 3, 2, 1, 0],
      },
      {
        key: 'ai_ml',
        name: 'AI & ML',
        serviceCode: 'SageMaker',
        description: 'Training jobs, GPU allocations and model-serving endpoints.',
        resourceCount: 12,
        resourceLabel: 'Active workloads',
        primaryUsageValue: '16 GPU',
        primaryUsageLabel: 'GPU hours (mock)',
        provisioningCount: 4,
        failedOperations: 1,
        changePercent: 9.2,
        accent: '#e11d48',
        highlights: [
          { label: 'Training jobs', value: '5' },
          { label: 'Serving endpoints', value: '7' },
          { label: 'Queued jobs', value: '3' },
        ],
        trend: [8, 9, 10, 14, 16, 15, 16],
        failedTrend: [0, 0, 0, 1, 0, 0, 0],
      },
    ],
  },
  '7d': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    modules: [
      {
        key: 'compute',
        name: 'Compute',
        serviceCode: 'EC2',
        description: 'Customer virtual machines, instance provisioning and vCPU allocation.',
        resourceCount: 142,
        resourceLabel: 'Active instances',
        primaryUsageValue: '612 vCPU',
        primaryUsageLabel: 'Peak allocated',
        provisioningCount: 86,
        failedOperations: 7,
        changePercent: 6.4,
        accent: '#2563eb',
        highlights: [
          { label: 'Running VMs', value: '126' },
          { label: 'Terminated (7d)', value: '41' },
          { label: 'Avg VM CPU (mock)', value: '44%' },
        ],
        trend: [122, 127, 132, 136, 141, 138, 142],
        failedTrend: [1, 0, 2, 1, 2, 1, 0],
      },
      {
        key: 'storage',
        name: 'Storage',
        serviceCode: 'S3',
        description: 'Object storage buckets, stored data volume and API request activity.',
        resourceCount: 84,
        resourceLabel: 'Total buckets',
        primaryUsageValue: '18.4 TB',
        primaryUsageLabel: 'Stored objects',
        provisioningCount: 22,
        failedOperations: 3,
        changePercent: 5.1,
        accent: '#059669',
        highlights: [
          { label: 'GET requests (mock)', value: '1.7M' },
          { label: 'PUT requests (mock)', value: '295K' },
          { label: 'New objects (mock)', value: '84K' },
        ],
        trend: [17.1, 17.3, 17.5, 17.8, 18.0, 18.2, 18.4],
        failedTrend: [0, 1, 0, 1, 1, 0, 0],
      },
      {
        key: 'databases',
        name: 'Databases',
        serviceCode: 'RDS',
        description: 'Managed relational database instances, connections and backups.',
        resourceCount: 31,
        resourceLabel: 'Database instances',
        primaryUsageValue: '710 conn',
        primaryUsageLabel: 'Peak connections',
        provisioningCount: 9,
        failedOperations: 1,
        changePercent: 3.2,
        accent: '#7c3aed',
        highlights: [
          { label: 'PostgreSQL', value: '21' },
          { label: 'MySQL', value: '10' },
          { label: 'Snapshots taken', value: '217' },
        ],
        trend: [510, 560, 625, 690, 710, 540, 520],
        failedTrend: [0, 0, 1, 0, 0, 0, 0],
      },
      {
        key: 'functions',
        name: 'Functions',
        serviceCode: 'Lambda',
        description: 'Serverless function deployments, invocations and execution errors.',
        resourceCount: 58,
        resourceLabel: 'Deployed functions',
        primaryUsageValue: '842K',
        primaryUsageLabel: 'Invocations',
        provisioningCount: 34,
        failedOperations: 38,
        changePercent: 11.4,
        accent: '#d97706',
        highlights: [
          { label: 'Avg duration (mock)', value: '138 ms' },
          { label: 'Cold starts (mock)', value: '3.9%' },
          { label: 'Error rate (mock)', value: '0.05%' },
        ],
        trend: [98, 118, 129, 134, 141, 112, 110],
        failedTrend: [4, 6, 7, 8, 6, 4, 3],
      },
      {
        key: 'ai_ml',
        name: 'AI & ML',
        serviceCode: 'SageMaker',
        description: 'Training jobs, GPU allocations and model-serving endpoints.',
        resourceCount: 12,
        resourceLabel: 'Active workloads',
        primaryUsageValue: '112 GPU-h',
        primaryUsageLabel: 'Compute hours',
        provisioningCount: 15,
        failedOperations: 2,
        changePercent: 14.5,
        accent: '#e11d48',
        highlights: [
          { label: 'Completed jobs', value: '19' },
          { label: 'Serving endpoints', value: '7' },
          { label: 'Queued jobs', value: '3' },
        ],
        trend: [12, 14, 18, 17, 21, 16, 14],
        failedTrend: [0, 0, 1, 0, 1, 0, 0],
      },
    ],
  },
  '30d': {
    labels: ['W1', 'W2', 'W3', 'W4'],
    modules: [
      {
        key: 'compute',
        name: 'Compute',
        serviceCode: 'EC2',
        description: 'Customer virtual machines, instance provisioning and vCPU allocation.',
        resourceCount: 142,
        resourceLabel: 'Active instances',
        primaryUsageValue: '648 vCPU',
        primaryUsageLabel: 'Peak allocated',
        provisioningCount: 312,
        failedOperations: 21,
        changePercent: 12.8,
        accent: '#2563eb',
        highlights: [
          { label: 'Running VMs', value: '126' },
          { label: 'Org-owned VMs', value: '94' },
          { label: 'Personal VMs', value: '48' },
        ],
        trend: [110, 121, 134, 142],
        failedTrend: [6, 5, 6, 4],
      },
      {
        key: 'storage',
        name: 'Storage',
        serviceCode: 'S3',
        description: 'Object storage buckets, stored data volume and API request activity.',
        resourceCount: 84,
        resourceLabel: 'Total buckets',
        primaryUsageValue: '18.4 TB',
        primaryUsageLabel: 'Stored objects',
        provisioningCount: 68,
        failedOperations: 9,
        changePercent: 9.7,
        accent: '#059669',
        highlights: [
          { label: 'GET requests (mock)', value: '7.4M' },
          { label: 'PUT requests (mock)', value: '1.1M' },
          { label: 'Egress (mock)', value: '2.9 TB' },
        ],
        trend: [15.4, 16.3, 17.5, 18.4],
        failedTrend: [3, 2, 2, 2],
      },
      {
        key: 'databases',
        name: 'Databases',
        serviceCode: 'RDS',
        description: 'Managed relational database instances, connections and backups.',
        resourceCount: 31,
        resourceLabel: 'Database instances',
        primaryUsageValue: '790 conn',
        primaryUsageLabel: 'Peak connections',
        provisioningCount: 18,
        failedOperations: 3,
        changePercent: 7.4,
        accent: '#7c3aed',
        highlights: [
          { label: 'PostgreSQL', value: '21' },
          { label: 'MySQL', value: '10' },
          { label: 'Storage used', value: '2.8 TB' },
        ],
        trend: [610, 680, 740, 790],
        failedTrend: [1, 1, 0, 1],
      },
      {
        key: 'functions',
        name: 'Functions',
        serviceCode: 'Lambda',
        description: 'Serverless function deployments, invocations and execution errors.',
        resourceCount: 58,
        resourceLabel: 'Deployed functions',
        primaryUsageValue: '3.6M',
        primaryUsageLabel: 'Invocations',
        provisioningCount: 124,
        failedOperations: 142,
        changePercent: 18.2,
        accent: '#d97706',
        highlights: [
          { label: 'Avg duration (mock)', value: '145 ms' },
          { label: 'Cold starts (mock)', value: '4.1%' },
          { label: 'Throttled (mock)', value: '11' },
        ],
        trend: [720, 860, 980, 1040],
        failedTrend: [41, 36, 39, 26],
      },
      {
        key: 'ai_ml',
        name: 'AI & ML',
        serviceCode: 'SageMaker',
        description: 'Training jobs, GPU allocations and model-serving endpoints.',
        resourceCount: 12,
        resourceLabel: 'Active workloads',
        primaryUsageValue: '460 GPU-h',
        primaryUsageLabel: 'Compute hours',
        provisioningCount: 44,
        failedOperations: 6,
        changePercent: 22.0,
        accent: '#e11d48',
        highlights: [
          { label: 'Completed jobs', value: '62' },
          { label: 'Serving endpoints', value: '7' },
          { label: 'Avg GPU util (mock)', value: '67%' },
        ],
        trend: [88, 105, 129, 138],
        failedTrend: [2, 1, 2, 1],
      },
    ],
  },
  '90d': {
    labels: ['Oct', 'Nov', 'Dec'],
    modules: [
      {
        key: 'compute',
        name: 'Compute',
        serviceCode: 'EC2',
        description: 'Customer virtual machines, instance provisioning and vCPU allocation.',
        resourceCount: 142,
        resourceLabel: 'Active instances',
        primaryUsageValue: '648 vCPU',
        primaryUsageLabel: 'Peak allocated',
        provisioningCount: 840,
        failedOperations: 54,
        changePercent: 29.1,
        accent: '#2563eb',
        highlights: [
          { label: 'Running VMs', value: '126' },
          { label: 'Peak VMs (90d)', value: '149' },
          { label: 'Avg uptime (mock)', value: '—' },
        ],
        trend: [98, 122, 142],
        failedTrend: [22, 19, 13],
      },
      {
        key: 'storage',
        name: 'Storage',
        serviceCode: 'S3',
        description: 'Object storage buckets, stored data volume and API request activity.',
        resourceCount: 84,
        resourceLabel: 'Total buckets',
        primaryUsageValue: '18.4 TB',
        primaryUsageLabel: 'Stored objects',
        provisioningCount: 175,
        failedOperations: 24,
        changePercent: 34.0,
        accent: '#059669',
        highlights: [
          { label: 'GET requests (mock)', value: '21.3M' },
          { label: 'PUT requests (mock)', value: '3.2M' },
          { label: 'Buckets created', value: '29' },
        ],
        trend: [12.8, 15.6, 18.4],
        failedTrend: [10, 8, 6],
      },
      {
        key: 'databases',
        name: 'Databases',
        serviceCode: 'RDS',
        description: 'Managed relational database instances, connections and backups.',
        resourceCount: 31,
        resourceLabel: 'Database instances',
        primaryUsageValue: '790 conn',
        primaryUsageLabel: 'Peak connections',
        provisioningCount: 41,
        failedOperations: 7,
        changePercent: 19.2,
        accent: '#7c3aed',
        highlights: [
          { label: 'PostgreSQL', value: '21' },
          { label: 'MySQL', value: '10' },
          { label: 'Snapshots taken', value: '2,790' },
        ],
        trend: [540, 665, 790],
        failedTrend: [3, 2, 2],
      },
      {
        key: 'functions',
        name: 'Functions',
        serviceCode: 'Lambda',
        description: 'Serverless function deployments, invocations and execution errors.',
        resourceCount: 58,
        resourceLabel: 'Deployed functions',
        primaryUsageValue: '10.1M',
        primaryUsageLabel: 'Invocations',
        provisioningCount: 318,
        failedOperations: 390,
        changePercent: 41.5,
        accent: '#d97706',
        highlights: [
          { label: 'Avg duration (mock)', value: '151 ms' },
          { label: 'Cold starts (mock)', value: '4.4%' },
          { label: 'Error rate (mock)', value: '0.04%' },
        ],
        trend: [2.7, 3.3, 4.1],
        failedTrend: [148, 134, 108],
      },
      {
        key: 'ai_ml',
        name: 'AI & ML',
        serviceCode: 'SageMaker',
        description: 'Training jobs, GPU allocations and model-serving endpoints.',
        resourceCount: 12,
        resourceLabel: 'Active workloads',
        primaryUsageValue: '1,280 GPU-h',
        primaryUsageLabel: 'Compute hours',
        provisioningCount: 109,
        failedOperations: 14,
        changePercent: 52.3,
        accent: '#e11d48',
        highlights: [
          { label: 'Completed jobs', value: '164' },
          { label: 'Serving endpoints', value: '7' },
          { label: 'Avg GPU util (mock)', value: '64%' },
        ],
        trend: [290, 420, 570],
        failedTrend: [6, 5, 3],
      },
    ],
  },
}

export const useModuleAnalyticsStore = defineStore('admin-module-analytics', () => {
  const isMockData = ref(true)
  const timeRange = ref<TimeRange>('7d')
  const selectedModule = ref<'all' | ModuleKey>('all')
  const loading = ref(false)
  const error = ref<string | null>(null)

  const currentDataset = computed(() => MOCK_DATASETS[timeRange.value])

  const visibleModules = computed(() => {
    if (selectedModule.value === 'all') return currentDataset.value.modules
    return currentDataset.value.modules.filter((m) => m.key === selectedModule.value)
  })

  const totals = computed(() => {
    const mods = currentDataset.value.modules
    return {
      resources: mods.reduce((sum, m) => sum + m.resourceCount, 0),
      provisioning: mods.reduce((sum, m) => sum + m.provisioningCount, 0),
      failedOps: mods.reduce((sum, m) => sum + m.failedOperations, 0),
      activeModules: mods.length,
    }
  })

  async function refresh() {
    loading.value = true
    error.value = null
    try {
      // TODO: Replace with live backend request:
      // GET /api/v1/admin/system/analytics?range={timeRange}
      await new Promise((resolve) => setTimeout(resolve, 180))
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to refresh analytics.'
    } finally {
      loading.value = false
    }
  }

  function setTimeRange(range: TimeRange) {
    timeRange.value = range
  }

  function setSelectedModule(mod: 'all' | ModuleKey) {
    selectedModule.value = mod
  }

  return {
    isMockData,
    timeRange,
    selectedModule,
    loading,
    error,
    currentDataset,
    visibleModules,
    totals,
    refresh,
    setTimeRange,
    setSelectedModule,
  }
})
