<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, Cpu, Gauge, HardDrive, Layers, Network, RefreshCw, Server } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminCapacityBar from '../../components/AdminCapacityBar.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'

import { useHostInfrastructureStore, type HostStatus } from '../../store/hostInfrastructureStore'

const store = useHostInfrastructureStore()
const router = useRouter()

onMounted(() => {
  if (!store.hosts.length) {
    store.fetchHosts()
  }
})

function statusTone(status: HostStatus): 'green' | 'amber' | 'red' | 'slate' {
  if (status === 'ONLINE') return 'green'
  if (status === 'DEGRADED') return 'amber'
  if (status === 'OFFLINE') return 'red'
  return 'slate'
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function openHostMetrics(hostId: string) {
  store.selectedMetricsHostId = hostId
  router.push({ name: 'admin-host-metrics' })
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="Host Infrastructure / Fleet"
      title="Host Overview"
      description="Monitor the physical machines and virtualization hosts that supply compute, memory and storage capacity to Serwin Cloud."
      badge="Infrastructure Fleet"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="store.fetchHosts()"
            :disabled="store.loading"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
            Refresh
          </button>

          <router-link
            :to="{ name: 'admin-host-inventory' }"
            class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-600"
          >
            <Network class="h-3.5 w-3.5" />
            Host Inventory
          </router-link>
        </div>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Host telemetry agent feed not connected"
      description="These records represent physical and virtualization infrastructure hosts (not customer virtual machines). Capacity, heartbeats and utilization figures are mock preview data."
      endpoint="GET /api/v1/admin/hosts"
    />

    <!-- Top stats -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Total hosts"
        :value="store.fleetSummary.totalHosts"
        :description="`${store.fleetSummary.physicalCount} physical · ${store.fleetSummary.virtualizationCount} virtualization`"
        icon="H"
        accent="blue"
      />
      <AdminStatCard
        label="Online hosts"
        :value="store.fleetSummary.onlineHosts"
        :description="`${store.fleetSummary.totalWorkloads} guest workloads running`"
        icon="✓"
        accent="green"
      />
      <AdminStatCard
        label="Offline hosts"
        :value="store.fleetSummary.offlineHosts"
        description="Unreachable or missing heartbeat"
        icon="×"
        accent="red"
      />
      <AdminStatCard
        label="Needs attention"
        :value="store.fleetSummary.attentionHosts.length"
        :description="`${store.fleetSummary.degradedHosts} degraded · ${store.fleetSummary.maintenanceHosts} maintenance`"
        icon="!"
        accent="amber"
      />
    </section>

    <!-- Capacity & host type breakdown -->
    <section class="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Aggregate Infrastructure Capacity</h3>
            <p class="mt-0.5 text-xs text-slate-500">
              Combined capacity across all registered Serwin hosts.
            </p>
          </div>
          <router-link
            :to="{ name: 'admin-host-metrics' }"
            class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
          >
            <Gauge class="h-3.5 w-3.5" />
            View host metrics
          </router-link>
        </div>

        <div class="mt-5 grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div class="flex items-center gap-2 text-blue-600">
              <Cpu class="h-4 w-4" />
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Available CPU</span>
            </div>
            <p class="mt-2 text-xl font-black text-slate-900">
              {{ store.fleetSummary.availableCpuCores }}
              <span class="text-xs font-semibold text-slate-400">cores</span>
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500">
              {{ store.fleetSummary.allocatedCpuCores }} / {{ store.fleetSummary.totalCpuCores }} allocated
            </p>
          </div>

          <div class="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div class="flex items-center gap-2 text-emerald-600">
              <Layers class="h-4 w-4" />
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Available RAM</span>
            </div>
            <p class="mt-2 text-xl font-black text-slate-900">
              {{ store.fleetSummary.availableMemoryGb }}
              <span class="text-xs font-semibold text-slate-400">GB</span>
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500">
              {{ store.fleetSummary.allocatedMemoryGb }} / {{ store.fleetSummary.totalMemoryGb }} GB allocated
            </p>
          </div>

          <div class="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div class="flex items-center gap-2 text-violet-600">
              <HardDrive class="h-4 w-4" />
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Host Storage</span>
            </div>
            <p class="mt-2 text-xl font-black text-slate-900">
              {{ (store.fleetSummary.totalDiskTb - store.fleetSummary.usedDiskTb).toFixed(1) }}
              <span class="text-xs font-semibold text-slate-400">TB free</span>
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500">
              {{ store.fleetSummary.usedDiskTb }} / {{ store.fleetSummary.totalDiskTb }} TB used
            </p>
          </div>
        </div>

        <div class="mt-6 space-y-5">
          <AdminCapacityBar
            label="CPU Core Allocation"
            :used="store.fleetSummary.allocatedCpuCores"
            :total="store.fleetSummary.totalCpuCores"
            unit=" cores"
            :sublabel="`Avg live usage across online hosts: ${store.fleetSummary.avgCpuUsage}% (mock)`"
          />
          <AdminCapacityBar
            label="Memory Allocation"
            :used="store.fleetSummary.allocatedMemoryGb"
            :total="store.fleetSummary.totalMemoryGb"
            unit=" GB"
            :sublabel="`Avg live usage across online hosts: ${store.fleetSummary.avgMemoryUsage}% (mock)`"
          />
          <AdminCapacityBar
            label="Raw Disk Utilization"
            :used="store.fleetSummary.usedDiskTb"
            :total="store.fleetSummary.totalDiskTb"
            unit=" TB"
            tone="violet"
          />
        </div>
      </div>

      <!-- Fleet status & types -->
      <div class="space-y-6">
        <div class="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 class="text-sm font-extrabold text-slate-900">Host Status Distribution</h3>
          <p class="mt-0.5 text-xs text-slate-500">Current reported state of registered hosts (mock).</p>

          <div class="mt-4 grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <p class="text-[10px] font-bold uppercase text-emerald-700">Online</p>
              <p class="mt-1 text-2xl font-black text-emerald-800">{{ store.fleetSummary.onlineHosts }}</p>
            </div>
            <div class="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
              <p class="text-[10px] font-bold uppercase text-amber-700">Degraded</p>
              <p class="mt-1 text-2xl font-black text-amber-800">{{ store.fleetSummary.degradedHosts }}</p>
            </div>
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p class="text-[10px] font-bold uppercase text-slate-600">Maintenance</p>
              <p class="mt-1 text-2xl font-black text-slate-800">{{ store.fleetSummary.maintenanceHosts }}</p>
            </div>
            <div class="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
              <p class="text-[10px] font-bold uppercase text-rose-700">Offline</p>
              <p class="mt-1 text-2xl font-black text-rose-800">{{ store.fleetSummary.offlineHosts }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 class="text-sm font-extrabold text-slate-900">Host Architecture Split</h3>
          <p class="mt-0.5 text-xs text-slate-500">
            Infrastructure machines are separated from customer virtual machines.
          </p>

          <div class="mt-4 space-y-3 text-xs">
            <div class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <div class="flex items-center gap-2.5">
                <Server class="h-4 w-4 text-blue-600" />
                <div>
                  <p class="font-bold text-slate-900">Physical Hosts</p>
                  <p class="text-[11px] text-slate-500">Bare-metal compute, storage & GPU nodes</p>
                </div>
              </div>
              <span class="text-lg font-black text-slate-900">{{ store.fleetSummary.physicalCount }}</span>
            </div>

            <div class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <div class="flex items-center gap-2.5">
                <Layers class="h-4 w-4 text-violet-600" />
                <div>
                  <p class="font-bold text-slate-900">Virtualization Hosts</p>
                  <p class="text-[11px] text-slate-500">Hypervisor nodes hosting customer VMs</p>
                </div>
              </div>
              <span class="text-lg font-black text-slate-900">{{ store.fleetSummary.virtualizationCount }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Attention hosts & Recently registered -->
    <section class="grid gap-6 xl:grid-cols-2">
      <div class="rounded-2xl border border-slate-200 bg-white">
        <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Hosts Requiring Attention</h3>
            <p class="mt-0.5 text-xs text-slate-500">Stale/missing heartbeats, high utilization or offline status.</p>
          </div>
          <AdminStatusBadge
            :label="`${store.fleetSummary.attentionHosts.length} flagged`"
            :tone="store.fleetSummary.attentionHosts.length ? 'amber' : 'green'"
          />
        </div>

        <div class="divide-y divide-slate-100">
          <div
            v-for="host in store.fleetSummary.attentionHosts"
            :key="host.id"
            class="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
          >
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-extrabold text-slate-900">{{ host.hostname }}</span>
                <AdminStatusBadge :label="host.hostType" tone="slate" :dot="false" />
                <AdminStatusBadge :label="host.status" :tone="statusTone(host.status)" />
              </div>
              <p class="mt-1 text-[11px] text-slate-500">
                {{ host.region }} · CPU {{ host.cpu.usagePercent }}% · RAM {{ host.memory.usagePercent }}% · Heartbeat:
                <strong :class="host.heartbeat.status !== 'CURRENT' ? 'text-rose-600' : 'text-slate-700'">
                  {{ host.heartbeat.status }}
                </strong>
              </p>
            </div>

            <button
              type="button"
              @click="openHostMetrics(host.id)"
              class="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
            >
              Metrics
              <ArrowRight class="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white">
        <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Recently Registered Hosts</h3>
            <p class="mt-0.5 text-xs text-slate-500">Latest nodes enrolled into the Serwin fleet.</p>
          </div>
          <router-link
            :to="{ name: 'admin-host-inventory' }"
            class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
          >
            All hosts
            <ArrowRight class="h-3.5 w-3.5" />
          </router-link>
        </div>

        <div class="divide-y divide-slate-100">
          <div
            v-for="host in store.recentlyRegisteredHosts"
            :key="host.id"
            class="flex items-center justify-between gap-4 px-6 py-4"
          >
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="text-xs font-extrabold text-slate-900">{{ host.hostname }}</p>
                <span class="font-mono text-[10px] text-slate-400">{{ host.privateIp }}</span>
              </div>
              <p class="mt-0.5 truncate text-[11px] text-slate-500">
                {{ host.hostType }} · {{ host.cpu.totalCores }} cores / {{ host.memory.totalGb }} GB RAM · {{ host.region }}
              </p>
              <p class="mt-0.5 text-[10px] text-slate-400">
                Registered {{ formatDate(host.registeredAt) }}
              </p>
            </div>
            <AdminStatusBadge :label="host.status" :tone="statusTone(host.status)" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
