<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RefreshCw, Server } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminLineChart from '../../components/AdminLineChart.vue'
import AdminBarChart from '../../components/AdminBarChart.vue'

import {
  useHostInfrastructureStore,
  type HostStatus,
  type MetricsTimeframe,
} from '../../store/hostInfrastructureStore'

const store = useHostInfrastructureStore()

const timeframes: { value: MetricsTimeframe; label: string }[] = [
  { value: '1h', label: '1h' },
  { value: '6h', label: '6h' },
  { value: '24h', label: '24h' },
  { value: '7d', label: '7d' },
]

onMounted(() => {
  if (!store.hosts.length) {
    store.fetchHosts()
  }
})

const host = computed(() => store.selectedMetricsHost)
const snapshot = computed(() => host.value?.metrics[store.metricsTimeframe] ?? null)

const cpuMemSeries = computed(() => {
  if (!snapshot.value) return []
  return [
    { name: 'CPU Usage (%)', color: '#2563eb', values: snapshot.value.cpuPercent },
    { name: 'Memory Usage (%)', color: '#059669', values: snapshot.value.memoryPercent },
  ]
})

const networkSeries = computed(() => {
  if (!snapshot.value) return []
  return [
    { name: 'Inbound RX (Mbps)', color: '#2563eb', values: snapshot.value.networkRxMbps },
    { name: 'Outbound TX (Mbps)', color: '#7c3aed', values: snapshot.value.networkTxMbps },
  ]
})

const diskSeries = computed(() => {
  if (!snapshot.value) return []
  return [{ name: 'Disk I/O (MB/s)', color: '#d97706', values: snapshot.value.diskIoMbps }]
})

const loadSeries = computed(() => {
  if (!snapshot.value) return []
  return [{ name: 'Load Average (1m)', color: '#e11d48', values: snapshot.value.loadAverage }]
})

const workloadBars = computed(() => {
  if (!snapshot.value) return []
  return snapshot.value.labels.map((label, idx) => ({
    label,
    value: snapshot.value?.workloadCount[idx] ?? 0,
  }))
})

function statusTone(status: HostStatus): 'green' | 'amber' | 'red' | 'slate' {
  if (status === 'ONLINE') return 'green'
  if (status === 'DEGRADED') return 'amber'
  if (status === 'OFFLINE') return 'red'
  return 'slate'
}

function formatDateTime(value: string | null) {
  if (!value) return 'Never'
  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="Host Infrastructure / Telemetry"
      title="Host Metrics"
      description="Inspect CPU, memory, disk I/O, network throughput, load average and guest workload telemetry reported by host agents."
      badge="Mock Telemetry"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              v-for="tf in timeframes"
              :key="tf.value"
              type="button"
              @click="store.metricsTimeframe = tf.value"
              class="rounded-lg px-3 py-1.5 text-[11px] font-bold transition"
              :class="
                store.metricsTimeframe === tf.value
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-900'
              "
            >
              {{ tf.label }}
            </button>
          </div>

          <button
            type="button"
            @click="store.fetchHosts()"
            :disabled="store.loading"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
            Refresh
          </button>
        </div>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Simulated agent telemetry curves"
      description="Time-series metrics below are generated mock datasets for layout and visualization review. Connect the host agent telemetry stream for live machine metrics."
      endpoint="GET /api/v1/admin/hosts/{hostId}/metrics"
    />

    <!-- Host selector strip -->
    <section class="rounded-2xl border border-slate-200 bg-white p-4">
      <div class="mb-2.5 flex items-center justify-between">
        <span class="text-[10px] font-black uppercase tracking-wider text-slate-400">
          Select Infrastructure Host
        </span>
        <span class="text-[11px] text-slate-500">{{ store.hosts.length }} nodes registered</span>
      </div>

      <div class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <button
          v-for="item in store.hosts"
          :key="item.id"
          type="button"
          @click="store.selectedMetricsHostId = item.id"
          class="rounded-xl border p-3 text-left transition"
          :class="
            host?.id === item.id
              ? 'border-blue-500 bg-blue-50 shadow-sm'
              : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
          "
        >
          <div class="flex items-center justify-between gap-1">
            <span class="truncate text-xs font-extrabold text-slate-900">{{ item.hostname }}</span>
            <span
              class="h-2 w-2 shrink-0 rounded-full"
              :class="
                item.status === 'ONLINE'
                  ? 'bg-emerald-500'
                  : item.status === 'DEGRADED'
                    ? 'bg-amber-500'
                    : item.status === 'OFFLINE'
                      ? 'bg-rose-500'
                      : 'bg-slate-400'
              "
            ></span>
          </div>
          <p class="mt-1 text-[10px] text-slate-500">{{ item.hostType }}</p>
          <p class="mt-1 font-mono text-[10px] font-bold text-slate-700">
            CPU {{ item.cpu.usagePercent }}% · RAM {{ item.memory.usagePercent }}%
          </p>
        </button>
      </div>
    </section>

    <template v-if="host && snapshot">
      <!-- Host header banner -->
      <section class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 lg:flex-row lg:items-center">
        <div class="flex items-center gap-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
            <Server class="h-5 w-5" />
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-lg font-black text-slate-900">{{ host.hostname }}</h3>
              <AdminStatusBadge :label="host.hostType" :tone="host.hostType === 'PHYSICAL' ? 'blue' : 'violet'" :dot="false" />
              <AdminStatusBadge :label="host.status" :tone="statusTone(host.status)" />
            </div>
            <p class="mt-1 font-mono text-[11px] text-slate-500">
              {{ host.nodeId }} · {{ host.privateIp }} · {{ host.region }} / {{ host.zone }} · {{ host.agentVersion }}
            </p>
          </div>
        </div>

        <div class="text-left lg:text-right">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Heartbeat status</p>
          <div class="mt-1 flex items-center gap-2 lg:justify-end">
            <AdminStatusBadge
              :label="host.heartbeat.status"
              :tone="host.heartbeat.status === 'CURRENT' ? 'green' : host.heartbeat.status === 'STALE' ? 'amber' : 'red'"
            />
          </div>
          <p class="mt-1 text-[11px] text-slate-500">
            Last seen: {{ formatDateTime(host.heartbeat.lastSeenAt) }}
          </p>
        </div>
      </section>

      <!-- Key live KPI row -->
      <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">CPU Utilization</p>
          <p class="mt-2 text-2xl font-black text-slate-900">{{ host.cpu.usagePercent }}%</p>
          <p class="mt-1 text-[11px] text-slate-500">
            Load avg: {{ host.cpu.loadAverage.join(' / ') }}
          </p>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Memory Utilization</p>
          <p class="mt-2 text-2xl font-black text-slate-900">{{ host.memory.usagePercent }}%</p>
          <p class="mt-1 text-[11px] text-slate-500">
            {{ host.memory.allocatedGb }} / {{ host.memory.totalGb }} GB allocated
          </p>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Disk Used / IOPS</p>
          <p class="mt-2 text-2xl font-black text-slate-900">{{ host.disk.usagePercent }}%</p>
          <p class="mt-1 text-[11px] text-slate-500">
            R: {{ host.disk.iopsRead.toLocaleString() }} · W: {{ host.disk.iopsWrite.toLocaleString() }}
          </p>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Network Throughput</p>
          <p class="mt-2 text-2xl font-black text-slate-900">
            {{ host.network.rxMbps + host.network.txMbps }}
            <span class="text-xs font-semibold text-slate-400">Mbps</span>
          </p>
          <p class="mt-1 text-[11px] text-slate-500">
            RX {{ host.network.rxMbps }} · TX {{ host.network.txMbps }} · Loss {{ host.network.packetLossPercent }}%
          </p>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Running Workloads</p>
          <p class="mt-2 text-2xl font-black text-slate-900">{{ host.runningWorkloads }}</p>
          <p class="mt-1 text-[11px] text-slate-500">
            Guest VMs / containers on host
          </p>
        </div>
      </section>

      <!-- Charts -->
      <section class="grid gap-6 xl:grid-cols-2">
        <div class="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 class="text-sm font-extrabold text-slate-900">CPU & Memory Utilization</h3>
          <p class="mt-0.5 text-xs text-slate-500">Percentage utilization over {{ store.metricsTimeframe }} (mock).</p>
          <div class="mt-4">
            <AdminLineChart
              :labels="snapshot.labels"
              :series="cpuMemSeries"
              :max-override="100"
              unit="%"
              :height="205"
            />
          </div>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 class="text-sm font-extrabold text-slate-900">Network Throughput</h3>
          <p class="mt-0.5 text-xs text-slate-500">
            {{ host.network.interfaceName }} RX / TX traffic over {{ store.metricsTimeframe }} (mock).
          </p>
          <div class="mt-4">
            <AdminLineChart
              :labels="snapshot.labels"
              :series="networkSeries"
              :height="205"
            />
          </div>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 class="text-sm font-extrabold text-slate-900">Disk I/O Throughput</h3>
          <p class="mt-0.5 text-xs text-slate-500">Combined read/write MB/s over {{ store.metricsTimeframe }} (mock).</p>
          <div class="mt-4">
            <AdminLineChart
              :labels="snapshot.labels"
              :series="diskSeries"
              :height="195"
            />
          </div>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 class="text-sm font-extrabold text-slate-900">Load Average (1m)</h3>
          <p class="mt-0.5 text-xs text-slate-500">System run-queue pressure over {{ store.metricsTimeframe }} (mock).</p>
          <div class="mt-4">
            <AdminLineChart
              :labels="snapshot.labels"
              :series="loadSeries"
              :height="195"
            />
          </div>
        </div>
      </section>

      <!-- Workload history bar chart -->
      <section class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="mb-3">
          <h3 class="text-sm font-extrabold text-slate-900">Running Guest Workloads History</h3>
          <p class="mt-0.5 text-xs text-slate-500">
            Number of customer VMs and platform containers scheduled on {{ host.hostname }} ({{ store.metricsTimeframe }}, mock).
          </p>
        </div>
        <AdminBarChart
          :data="workloadBars"
          color="#0f172a"
          primary-label="Workloads"
          :height="160"
        />
      </section>
    </template>
  </div>
</template>
