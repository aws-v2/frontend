import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type HostType = 'PHYSICAL' | 'VIRTUALIZATION'
export type HostRole = 'compute-node' | 'hypervisor' | 'storage-node' | 'gpu-node'
export type HostStatus = 'ONLINE' | 'DEGRADED' | 'MAINTENANCE' | 'OFFLINE'
export type HostHealth = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'UNKNOWN'
export type MetricsTimeframe = '1h' | '6h' | '24h' | '7d'

export interface HostWorkload {
  id: string
  name: string
  orgName: string
  type: 'VM' | 'Container' | 'DB Node' | 'AI Job'
  vcpu: number
  memoryGb: number
  status: 'RUNNING' | 'STOPPED' | 'DEGRADED'
}

export interface HostMetricsSnapshot {
  labels: string[]
  cpuPercent: number[]
  memoryPercent: number[]
  diskIoMbps: number[]
  networkRxMbps: number[]
  networkTxMbps: number[]
  loadAverage: number[]
  workloadCount: number[]
}

export interface HostRecord {
  id: string
  hostname: string
  nodeId: string
  ipAddress: string
  privateIp: string
  region: string
  zone: string
  rack: string
  hostType: HostType
  role: HostRole
  environment: 'production' | 'staging'
  status: HostStatus
  health: HostHealth
  os: string
  kernelVersion: string
  architecture: string
  cpuModel: string
  agentVersion: string
  cpu: {
    totalCores: number
    allocatedCores: number
    usagePercent: number
    loadAverage: [number, number, number]
  }
  memory: {
    totalGb: number
    allocatedGb: number
    usagePercent: number
  }
  disk: {
    totalTb: number
    usedTb: number
    usagePercent: number
    iopsRead: number
    iopsWrite: number
  }
  network: {
    interfaceName: string
    rxMbps: number
    txMbps: number
    packetLossPercent: number
  }
  gpu?: {
    model: string
    total: number
    allocated: number
  }
  runningWorkloads: number
  workloads: HostWorkload[]
  heartbeat: {
    lastSeenAt: string | null
    status: 'CURRENT' | 'STALE' | 'MISSING'
    intervalSec: number
  }
  labels: string[]
  registeredAt: string
  metrics: Record<MetricsTimeframe, HostMetricsSnapshot>
}

function buildMetrics(
  baseCpu: number,
  baseMem: number,
  baseDisk: number,
  baseRx: number,
  baseTx: number,
  baseLoad: number,
  workloads: number
): Record<MetricsTimeframe, HostMetricsSnapshot> {
  const wave = (base: number, deltas: number[], min = 0, max = 100) =>
    deltas.map((d) => Math.min(max, Math.max(min, Number((base + d).toFixed(1)))))

  return {
    '1h': {
      labels: ['55m', '45m', '35m', '25m', '15m', '5m', 'Now'],
      cpuPercent: wave(baseCpu, [-4, -1, 3, 2, -2, 1, 0]),
      memoryPercent: wave(baseMem, [-1, -1, 0, 1, 0, 0, 0]),
      diskIoMbps: wave(baseDisk, [-12, 5, 18, 8, -6, 10, 2], 0, 2000),
      networkRxMbps: wave(baseRx, [-20, 14, 38, 12, -10, 15, 0], 0, 10000),
      networkTxMbps: wave(baseTx, [-15, 10, 22, 16, -8, 11, 0], 0, 10000),
      loadAverage: wave(baseLoad, [-0.3, -0.1, 0.4, 0.2, -0.2, 0.1, 0], 0, 64),
      workloadCount: wave(workloads, [0, 0, 1, 1, 0, 0, 0], 0, 200),
    },
    '6h': {
      labels: ['-6h', '-5h', '-4h', '-3h', '-2h', '-1h', 'Now'],
      cpuPercent: wave(baseCpu, [-8, -5, 4, 7, 3, -1, 0]),
      memoryPercent: wave(baseMem, [-3, -2, 0, 2, 1, 0, 0]),
      diskIoMbps: wave(baseDisk, [-24, -10, 28, 35, 12, 4, 0], 0, 2000),
      networkRxMbps: wave(baseRx, [-40, -18, 45, 60, 22, 10, 0], 0, 10000),
      networkTxMbps: wave(baseTx, [-32, -12, 34, 48, 18, 6, 0], 0, 10000),
      loadAverage: wave(baseLoad, [-0.8, -0.4, 0.5, 0.9, 0.3, 0.1, 0], 0, 64),
      workloadCount: wave(workloads, [-1, -1, 0, 1, 1, 0, 0], 0, 200),
    },
    '24h': {
      labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'],
      cpuPercent: wave(baseCpu, [-14, -18, -2, 9, 12, 5, 0]),
      memoryPercent: wave(baseMem, [-5, -6, -1, 3, 4, 1, 0]),
      diskIoMbps: wave(baseDisk, [-45, -60, 12, 48, 56, 20, 0], 0, 2000),
      networkRxMbps: wave(baseRx, [-85, -105, 18, 72, 96, 35, 0], 0, 10000),
      networkTxMbps: wave(baseTx, [-65, -80, 14, 58, 74, 28, 0], 0, 10000),
      loadAverage: wave(baseLoad, [-1.4, -1.8, -0.2, 1.1, 1.4, 0.5, 0], 0, 64),
      workloadCount: wave(workloads, [-2, -3, -1, 1, 2, 1, 0], 0, 200),
    },
    '7d': {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      cpuPercent: wave(baseCpu, [-6, 1, 5, 8, 10, -9, 0]),
      memoryPercent: wave(baseMem, [-4, -2, 0, 2, 3, -1, 0]),
      diskIoMbps: wave(baseDisk, [-20, 8, 25, 34, 42, -35, 0], 0, 2000),
      networkRxMbps: wave(baseRx, [-35, 15, 42, 68, 84, -60, 0], 0, 10000),
      networkTxMbps: wave(baseTx, [-28, 12, 35, 52, 65, -48, 0], 0, 10000),
      loadAverage: wave(baseLoad, [-0.5, 0.2, 0.6, 0.9, 1.2, -0.9, 0], 0, 64),
      workloadCount: wave(workloads, [-3, -2, -1, 0, 1, -1, 0], 0, 200),
    },
  }
}

// Mock preview infrastructure fleet.
// Clearly distinct from customer virtual machines!
const mockHosts: HostRecord[] = [
  {
    id: 'host-001',
    hostname: 'bm-nbo-01',
    nodeId: 'node-af-south-1a-001',
    ipAddress: '102.68.12.101',
    privateIp: '10.20.1.11',
    region: 'af-south-1',
    zone: 'af-south-1a',
    rack: 'RACK-A04',
    hostType: 'PHYSICAL',
    role: 'compute-node',
    environment: 'production',
    status: 'ONLINE',
    health: 'HEALTHY',
    os: 'Ubuntu 24.04.1 LTS',
    kernelVersion: '6.8.0-49-generic',
    architecture: 'x86_64',
    cpuModel: 'AMD EPYC 9554 (64-Core)',
    agentVersion: 'serwin-agent v2.4.1',
    cpu: { totalCores: 128, allocatedCores: 86, usagePercent: 54, loadAverage: [4.2, 4.0, 3.8] },
    memory: { totalGb: 512, allocatedGb: 320, usagePercent: 63 },
    disk: { totalTb: 16, usedTb: 7.4, usagePercent: 46, iopsRead: 14200, iopsWrite: 6800 },
    network: { interfaceName: 'ens3f0 (10GbE)', rxMbps: 420, txMbps: 310, packetLossPercent: 0 },
    runningWorkloads: 19,
    workloads: [
      { id: 'vm-101', name: 'ngg-game-eu-01', orgName: 'NextGen Gaming', type: 'VM', vcpu: 8, memoryGb: 32, status: 'RUNNING' },
      { id: 'vm-102', name: 'cloud-etl-worker', orgName: 'Cloud Analytics Ltd', type: 'VM', vcpu: 16, memoryGb: 64, status: 'RUNNING' },
      { id: 'vm-103', name: 'paygrid-api-prod', orgName: 'PayGrid Kenya', type: 'VM', vcpu: 4, memoryGb: 16, status: 'RUNNING' },
    ],
    heartbeat: { lastSeenAt: '2026-12-23T02:21:00Z', status: 'CURRENT', intervalSec: 30 },
    labels: ['tier:bare-metal', 'kvm', 'nvme'],
    registeredAt: '2026-01-14T08:00:00Z',
    metrics: buildMetrics(54, 63, 210, 420, 310, 4.2, 19),
  },
  {
    id: 'host-002',
    hostname: 'hv-nbo-02',
    nodeId: 'node-af-south-1a-002',
    ipAddress: '102.68.12.102',
    privateIp: '10.20.1.12',
    region: 'af-south-1',
    zone: 'af-south-1a',
    rack: 'RACK-A05',
    hostType: 'VIRTUALIZATION',
    role: 'hypervisor',
    environment: 'production',
    status: 'ONLINE',
    health: 'HEALTHY',
    os: 'Debian 12 (Bookworm)',
    kernelVersion: '6.1.0-28-amd64',
    architecture: 'x86_64',
    cpuModel: 'Intel Xeon Gold 6448Y (32-Core)',
    agentVersion: 'serwin-agent v2.4.1',
    cpu: { totalCores: 64, allocatedCores: 48, usagePercent: 61, loadAverage: [5.1, 4.8, 4.4] },
    memory: { totalGb: 256, allocatedGb: 184, usagePercent: 72 },
    disk: { totalTb: 8, usedTb: 4.9, usagePercent: 61, iopsRead: 9800, iopsWrite: 5100 },
    network: { interfaceName: 'eth0 (10GbE)', rxMbps: 340, txMbps: 295, packetLossPercent: 0.01 },
    runningWorkloads: 26,
    workloads: [
      { id: 'vm-201', name: 'lambda-pool-a1', orgName: 'Platform System', type: 'Container', vcpu: 8, memoryGb: 16, status: 'RUNNING' },
      { id: 'vm-202', name: 'agritech-portal', orgName: 'AgriTech Solutions', type: 'VM', vcpu: 4, memoryGb: 8, status: 'RUNNING' },
    ],
    heartbeat: { lastSeenAt: '2026-12-23T02:21:10Z', status: 'CURRENT', intervalSec: 30 },
    labels: ['tier:hypervisor', 'lambda-pool'],
    registeredAt: '2026-03-08T10:30:00Z',
    metrics: buildMetrics(61, 72, 165, 340, 295, 5.1, 26),
  },
  {
    id: 'host-003',
    hostname: 'bm-nbo-03',
    nodeId: 'node-af-south-1b-003',
    ipAddress: '102.68.12.103',
    privateIp: '10.20.1.13',
    region: 'af-south-1',
    zone: 'af-south-1b',
    rack: 'RACK-B02',
    hostType: 'PHYSICAL',
    role: 'compute-node',
    environment: 'production',
    status: 'DEGRADED',
    health: 'WARNING',
    os: 'Ubuntu 24.04.1 LTS',
    kernelVersion: '6.8.0-49-generic',
    architecture: 'x86_64',
    cpuModel: 'AMD EPYC 9354 (32-Core)',
    agentVersion: 'serwin-agent v2.4.0',
    cpu: { totalCores: 96, allocatedCores: 88, usagePercent: 84, loadAverage: [11.4, 10.9, 9.7] },
    memory: { totalGb: 384, allocatedGb: 356, usagePercent: 91 },
    disk: { totalTb: 12, usedTb: 9.2, usagePercent: 77, iopsRead: 22100, iopsWrite: 11400 },
    network: { interfaceName: 'ens3f0 (10GbE)', rxMbps: 615, txMbps: 540, packetLossPercent: 0.08 },
    runningWorkloads: 24,
    workloads: [
      { id: 'vm-301', name: 'finops-db-primary', orgName: 'PayGrid Kenya', type: 'DB Node', vcpu: 16, memoryGb: 96, status: 'RUNNING' },
      { id: 'vm-302', name: 'ngg-matchmaking-02', orgName: 'NextGen Gaming', type: 'VM', vcpu: 8, memoryGb: 32, status: 'DEGRADED' },
    ],
    heartbeat: { lastSeenAt: '2026-12-23T02:20:45Z', status: 'CURRENT', intervalSec: 30 },
    labels: ['tier:bare-metal', 'high-density'],
    registeredAt: '2026-04-22T12:00:00Z',
    metrics: buildMetrics(84, 91, 410, 615, 540, 11.4, 24),
  },
  {
    id: 'host-004',
    hostname: 'hv-nbo-04',
    nodeId: 'node-af-south-1b-004',
    ipAddress: '102.68.12.104',
    privateIp: '10.20.1.14',
    region: 'af-south-1',
    zone: 'af-south-1b',
    rack: 'RACK-B03',
    hostType: 'VIRTUALIZATION',
    role: 'hypervisor',
    environment: 'production',
    status: 'OFFLINE',
    health: 'CRITICAL',
    os: 'Debian 12 (Bookworm)',
    kernelVersion: '6.1.0-26-amd64',
    architecture: 'x86_64',
    cpuModel: 'Intel Xeon Gold 6338 (32-Core)',
    agentVersion: 'serwin-agent v2.3.9',
    cpu: { totalCores: 64, allocatedCores: 28, usagePercent: 0, loadAverage: [0, 0, 0] },
    memory: { totalGb: 256, allocatedGb: 112, usagePercent: 0 },
    disk: { totalTb: 8, usedTb: 3.1, usagePercent: 39, iopsRead: 0, iopsWrite: 0 },
    network: { interfaceName: 'eth0 (10GbE)', rxMbps: 0, txMbps: 0, packetLossPercent: 100 },
    runningWorkloads: 0,
    workloads: [
      { id: 'vm-401', name: 'dev-sandbox-07', orgName: 'Cloud Analytics Ltd', type: 'VM', vcpu: 4, memoryGb: 16, status: 'STOPPED' },
    ],
    heartbeat: { lastSeenAt: '2026-12-23T02:02:00Z', status: 'MISSING', intervalSec: 30 },
    labels: ['tier:hypervisor', 'needs-inspection'],
    registeredAt: '2026-06-03T09:15:00Z',
    metrics: buildMetrics(0, 0, 0, 0, 0, 0, 0),
  },
  {
    id: 'host-005',
    hostname: 'st-nbo-05',
    nodeId: 'node-af-south-1a-005',
    ipAddress: '102.68.12.105',
    privateIp: '10.20.1.15',
    region: 'af-south-1',
    zone: 'af-south-1a',
    rack: 'RACK-C01',
    hostType: 'PHYSICAL',
    role: 'storage-node',
    environment: 'production',
    status: 'ONLINE',
    health: 'HEALTHY',
    os: 'Ubuntu 24.04.1 LTS',
    kernelVersion: '6.8.0-49-generic',
    architecture: 'x86_64',
    cpuModel: 'AMD EPYC 9124 (16-Core)',
    agentVersion: 'serwin-agent v2.4.1',
    cpu: { totalCores: 32, allocatedCores: 16, usagePercent: 31, loadAverage: [1.8, 1.9, 1.7] },
    memory: { totalGb: 192, allocatedGb: 118, usagePercent: 58 },
    disk: { totalTb: 64, usedTb: 38.4, usagePercent: 60, iopsRead: 31200, iopsWrite: 19600 },
    network: { interfaceName: 'ens3f0 (25GbE)', rxMbps: 920, txMbps: 1140, packetLossPercent: 0 },
    runningWorkloads: 6,
    workloads: [
      { id: 'vm-501', name: 's3-gateway-02', orgName: 'Platform System', type: 'Container', vcpu: 4, memoryGb: 16, status: 'RUNNING' },
      { id: 'vm-502', name: 'rds-pg-analytics-01', orgName: 'NextGen Gaming', type: 'DB Node', vcpu: 8, memoryGb: 64, status: 'RUNNING' },
    ],
    heartbeat: { lastSeenAt: '2026-12-23T02:21:08Z', status: 'CURRENT', intervalSec: 30 },
    labels: ['tier:storage', 'zfs', 's3-backend'],
    registeredAt: '2026-07-19T14:40:00Z',
    metrics: buildMetrics(31, 58, 680, 920, 1140, 1.8, 6),
  },
  {
    id: 'host-006',
    hostname: 'gpu-nbo-06',
    nodeId: 'node-af-south-1c-006',
    ipAddress: '102.68.12.106',
    privateIp: '10.20.1.16',
    region: 'af-south-1',
    zone: 'af-south-1c',
    rack: 'RACK-G01',
    hostType: 'PHYSICAL',
    role: 'gpu-node',
    environment: 'production',
    status: 'ONLINE',
    health: 'HEALTHY',
    os: 'Ubuntu 22.04.5 LTS',
    kernelVersion: '5.15.0-125-generic',
    architecture: 'x86_64',
    cpuModel: 'AMD EPYC 9654 (96-Core)',
    agentVersion: 'serwin-agent v2.4.1',
    cpu: { totalCores: 96, allocatedCores: 64, usagePercent: 69, loadAverage: [6.4, 6.2, 5.9] },
    memory: { totalGb: 768, allocatedGb: 512, usagePercent: 67 },
    disk: { totalTb: 24, usedTb: 11.2, usagePercent: 47, iopsRead: 18400, iopsWrite: 9200 },
    network: { interfaceName: 'ens5f0 (40GbE)', rxMbps: 1450, txMbps: 980, packetLossPercent: 0 },
    gpu: { model: 'NVIDIA A100 80GB', total: 8, allocated: 6 },
    runningWorkloads: 8,
    workloads: [
      { id: 'vm-601', name: 'train-llm-v2', orgName: 'Savannah AI Labs', type: 'AI Job', vcpu: 32, memoryGb: 256, status: 'RUNNING' },
      { id: 'vm-602', name: 'vision-infer-api', orgName: 'AgriTech Solutions', type: 'AI Job', vcpu: 16, memoryGb: 96, status: 'RUNNING' },
    ],
    heartbeat: { lastSeenAt: '2026-12-23T02:21:05Z', status: 'CURRENT', intervalSec: 30 },
    labels: ['tier:gpu', 'cuda-12', 'ai-ml'],
    registeredAt: '2026-11-05T11:20:00Z',
    metrics: buildMetrics(69, 67, 340, 1450, 980, 6.4, 8),
  },
  {
    id: 'host-007',
    hostname: 'hv-stg-01',
    nodeId: 'node-eu-west-1a-007',
    ipAddress: '102.68.14.201',
    privateIp: '10.30.1.11',
    region: 'eu-west-1',
    zone: 'eu-west-1a',
    rack: 'RACK-S01',
    hostType: 'VIRTUALIZATION',
    role: 'hypervisor',
    environment: 'staging',
    status: 'MAINTENANCE',
    health: 'UNKNOWN',
    os: 'Ubuntu 24.04.1 LTS',
    kernelVersion: '6.8.0-49-generic',
    architecture: 'arm64',
    cpuModel: 'Ampere Altra Max (64-Core)',
    agentVersion: 'serwin-agent v2.4.2-rc1',
    cpu: { totalCores: 64, allocatedCores: 8, usagePercent: 12, loadAverage: [0.5, 0.7, 0.9] },
    memory: { totalGb: 128, allocatedGb: 24, usagePercent: 19 },
    disk: { totalTb: 4, usedTb: 1.3, usagePercent: 33, iopsRead: 1200, iopsWrite: 800 },
    network: { interfaceName: 'eth0 (10GbE)', rxMbps: 42, txMbps: 28, packetLossPercent: 0 },
    runningWorkloads: 2,
    workloads: [
      { id: 'vm-701', name: 'staging-smoke-runner', orgName: 'Platform System', type: 'VM', vcpu: 4, memoryGb: 8, status: 'RUNNING' },
    ],
    heartbeat: { lastSeenAt: '2026-12-23T02:11:00Z', status: 'STALE', intervalSec: 30 },
    labels: ['env:staging', 'arm64', 'maintenance'],
    registeredAt: '2026-12-10T16:00:00Z',
    metrics: buildMetrics(12, 19, 30, 42, 28, 0.5, 2),
  },
]

export const useHostInfrastructureStore = defineStore('admin-host-infrastructure', () => {
  const backendConnected = ref(false)
  const hosts = ref<HostRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const searchQuery = ref('')
  const typeFilter = ref<'ALL' | HostType>('ALL')
  const statusFilter = ref<'ALL' | HostStatus>('ALL')
  const regionFilter = ref<'ALL' | string>('ALL')
  const sortBy = ref<'hostname' | 'cpu' | 'memory' | 'registeredAt'>('hostname')

  const selectedMetricsHostId = ref<string>('host-001')
  const metricsTimeframe = ref<MetricsTimeframe>('24h')

  const regions = computed(() => Array.from(new Set(hosts.value.map((h) => h.region))))

  const fleetSummary = computed(() => {
    const all = hosts.value
    const online = all.filter((h) => h.status === 'ONLINE')
    const totalCpuCores = all.reduce((sum, h) => sum + h.cpu.totalCores, 0)
    const allocatedCpuCores = all.reduce((sum, h) => sum + h.cpu.allocatedCores, 0)
    const totalMemoryGb = all.reduce((sum, h) => sum + h.memory.totalGb, 0)
    const allocatedMemoryGb = all.reduce((sum, h) => sum + h.memory.allocatedGb, 0)
    const totalDiskTb = all.reduce((sum, h) => sum + h.disk.totalTb, 0)
    const usedDiskTb = Number(all.reduce((sum, h) => sum + h.disk.usedTb, 0).toFixed(1))

    return {
      totalHosts: all.length,
      onlineHosts: online.length,
      degradedHosts: all.filter((h) => h.status === 'DEGRADED').length,
      maintenanceHosts: all.filter((h) => h.status === 'MAINTENANCE').length,
      offlineHosts: all.filter((h) => h.status === 'OFFLINE').length,
      attentionHosts: all.filter(
        (h) =>
          h.status === 'OFFLINE' ||
          h.status === 'DEGRADED' ||
          h.heartbeat.status !== 'CURRENT' ||
          h.memory.usagePercent >= 85 ||
          h.cpu.usagePercent >= 85
      ),
      physicalCount: all.filter((h) => h.hostType === 'PHYSICAL').length,
      virtualizationCount: all.filter((h) => h.hostType === 'VIRTUALIZATION').length,
      totalCpuCores,
      allocatedCpuCores,
      availableCpuCores: Math.max(0, totalCpuCores - allocatedCpuCores),
      totalMemoryGb,
      allocatedMemoryGb,
      availableMemoryGb: Math.max(0, totalMemoryGb - allocatedMemoryGb),
      totalDiskTb,
      usedDiskTb,
      totalWorkloads: all.reduce((sum, h) => sum + h.runningWorkloads, 0),
      avgCpuUsage: online.length
        ? Math.round(online.reduce((sum, h) => sum + h.cpu.usagePercent, 0) / online.length)
        : 0,
      avgMemoryUsage: online.length
        ? Math.round(online.reduce((sum, h) => sum + h.memory.usagePercent, 0) / online.length)
        : 0,
    }
  })

  const filteredHosts = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    const list = hosts.value.filter((h) => {
      const matchesType = typeFilter.value === 'ALL' || h.hostType === typeFilter.value
      const matchesStatus = statusFilter.value === 'ALL' || h.status === statusFilter.value
      const matchesRegion = regionFilter.value === 'ALL' || h.region === regionFilter.value
      const matchesSearch =
        !q ||
        h.hostname.toLowerCase().includes(q) ||
        h.nodeId.toLowerCase().includes(q) ||
        h.ipAddress.toLowerCase().includes(q) ||
        h.privateIp.toLowerCase().includes(q) ||
        h.cpuModel.toLowerCase().includes(q) ||
        h.labels.some((l) => l.toLowerCase().includes(q))
      return matchesType && matchesStatus && matchesRegion && matchesSearch
    })

    return [...list].sort((a, b) => {
      if (sortBy.value === 'cpu') return b.cpu.usagePercent - a.cpu.usagePercent
      if (sortBy.value === 'memory') return b.memory.usagePercent - a.memory.usagePercent
      if (sortBy.value === 'registeredAt') {
        return new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()
      }
      return a.hostname.localeCompare(b.hostname)
    })
  })

  const recentlyRegisteredHosts = computed(() =>
    [...hosts.value]
      .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime())
      .slice(0, 4)
  )

  const selectedMetricsHost = computed(
    () => hosts.value.find((h) => h.id === selectedMetricsHostId.value) ?? hosts.value[0] ?? null
  )

  async function fetchHosts() {
    loading.value = true
    error.value = null
    try {
      // TODO: Replace with live backend request:
      // GET /api/v1/admin/hosts
      await new Promise((resolve) => setTimeout(resolve, 150))
      hosts.value = structuredClone(mockHosts)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to load host inventory.'
    } finally {
      loading.value = false
    }
  }

  function clearFilters() {
    searchQuery.value = ''
    typeFilter.value = 'ALL'
    statusFilter.value = 'ALL'
    regionFilter.value = 'ALL'
    sortBy.value = 'hostname'
  }

  function updateHostStatusLocal(hostId: string, status: HostStatus) {
    const target = hosts.value.find((h) => h.id === hostId)
    if (!target) return
    // TODO: Persist via PATCH /api/v1/admin/hosts/{hostId}/status
    target.status = status
    if (status === 'MAINTENANCE') target.health = 'UNKNOWN'
    else if (status === 'ONLINE') target.health = 'HEALTHY'
  }

  function getHostById(hostId: string) {
    return hosts.value.find((h) => h.id === hostId) ?? null
  }

  return {
    backendConnected,
    hosts,
    filteredHosts,
    recentlyRegisteredHosts,
    selectedMetricsHostId,
    selectedMetricsHost,
    metricsTimeframe,
    regions,
    fleetSummary,
    loading,
    error,
    searchQuery,
    typeFilter,
    statusFilter,
    regionFilter,
    sortBy,
    fetchHosts,
    clearFilters,
    updateHostStatusLocal,
    getHostById,
  }
})
