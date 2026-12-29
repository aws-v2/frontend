<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertCircle, Eye, Gauge, Plus, RefreshCw, Search, Server } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminEmptyState from '../../components/AdminEmptyState.vue'
import AdminModal from '../../components/AdminModal.vue'
import AdminCapacityBar from '../../components/AdminCapacityBar.vue'

import {
  useHostInfrastructureStore,
  type HostHealth,
  type HostRecord,
  type HostStatus,
} from '../../store/hostInfrastructureStore'

const store = useHostInfrastructureStore()
const router = useRouter()

const selectedHost = ref<HostRecord | null>(null)
const registerOpen = ref(false)
const registerError = ref<string | null>(null)
const registerForm = reactive({
  hostname: '',
  ipAddress: '',
  region: 'af-south-1',
  hostType: 'PHYSICAL',
  role: 'compute-node',
})

onMounted(() => {
  if (!store.hosts.length) {
    store.fetchHosts()
  }
})

const hasActiveFilters = computed(
  () =>
    Boolean(store.searchQuery.trim()) ||
    store.typeFilter !== 'ALL' ||
    store.statusFilter !== 'ALL' ||
    store.regionFilter !== 'ALL'
)

function statusTone(status: HostStatus): 'green' | 'amber' | 'red' | 'slate' {
  if (status === 'ONLINE') return 'green'
  if (status === 'DEGRADED') return 'amber'
  if (status === 'OFFLINE') return 'red'
  return 'slate'
}

function healthTone(health: HostHealth): 'green' | 'amber' | 'red' | 'slate' {
  if (health === 'HEALTHY') return 'green'
  if (health === 'WARNING') return 'amber'
  if (health === 'CRITICAL') return 'red'
  return 'slate'
}

function formatDateTime(value: string | null) {
  if (!value) return 'Never'
  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function openMetrics(hostId: string) {
  store.selectedMetricsHostId = hostId
  selectedHost.value = null
  router.push({ name: 'admin-host-metrics' })
}

function openRegisterModal() {
  registerError.value = null
  registerForm.hostname = ''
  registerForm.ipAddress = ''
  registerForm.region = 'af-south-1'
  registerForm.hostType = 'PHYSICAL'
  registerForm.role = 'compute-node'
  registerOpen.value = true
}

function submitRegister() {
  if (!registerForm.hostname.trim() || !registerForm.ipAddress.trim()) {
    registerError.value = 'Hostname and IP address are required.'
    return
  }
  registerError.value =
    'Host registration endpoint (POST /api/v1/admin/hosts) is not connected. No host was added to live infrastructure.'
}

function toggleMaintenance(host: HostRecord) {
  const next: HostStatus = host.status === 'MAINTENANCE' ? 'ONLINE' : 'MAINTENANCE'
  store.updateHostStatusLocal(host.id, next)
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="Host Infrastructure / Inventory"
      title="Host Inventory"
      description="Inspect registered physical servers and virtualization hosts, hardware specifications, running workloads, heartbeats and labels."
      :badge="`${store.hosts.length} hosts`"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="store.fetchHosts()"
            :disabled="store.loading"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
            Refresh
          </button>
          <button
            type="button"
            @click="openRegisterModal"
            class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
          >
            <Plus class="h-3.5 w-3.5" />
            Register host
          </button>
        </div>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Mock host inventory records"
      description="Hardware specs, heartbeats and running workloads shown below are preview records. Infrastructure hosts provide capacity for customer virtual machines and are distinct from customer VMs."
      endpoint="GET /api/v1/admin/hosts"
    />

    <!-- Filter bar -->
    <section class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 xl:flex-row xl:items-center xl:justify-between">
      <div class="relative flex-1 xl:max-w-sm">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="store.searchQuery"
          type="text"
          placeholder="Search hostname, node ID, IP, CPU, label..."
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="store.typeFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All host types</option>
          <option value="PHYSICAL">Physical hosts</option>
          <option value="VIRTUALIZATION">Virtualization hosts</option>
        </select>

        <select
          v-model="store.statusFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All statuses</option>
          <option value="ONLINE">Online</option>
          <option value="DEGRADED">Degraded</option>
          <option value="MAINTENANCE">Maintenance</option>
          <option value="OFFLINE">Offline</option>
        </select>

        <select
          v-model="store.regionFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All regions</option>
          <option v-for="region in store.regions" :key="region" :value="region">
            {{ region }}
          </option>
        </select>

        <select
          v-model="store.sortBy"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="hostname">Sort: Hostname</option>
          <option value="cpu">Sort: CPU usage</option>
          <option value="memory">Sort: Memory usage</option>
          <option value="registeredAt">Sort: Newest</option>
        </select>

        <button
          v-if="hasActiveFilters"
          type="button"
          @click="store.clearFilters"
          class="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50"
        >
          Clear
        </button>
      </div>
    </section>

    <!-- Table -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div v-if="store.loading" class="p-6">
        <AdminEmptyState state="loading" title="Loading host inventory..." />
      </div>

      <div v-else-if="!store.filteredHosts.length" class="p-6">
        <AdminEmptyState
          title="No hosts matched"
          description="Try adjusting your search or filter selections."
          :action-label="hasActiveFilters ? 'Clear filters' : undefined"
          @action="store.clearFilters"
        />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-100 text-left">
          <thead class="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Host identity</th>
              <th class="px-5 py-3.5">Type / Role</th>
              <th class="px-5 py-3.5">Hardware / Agent</th>
              <th class="px-5 py-3.5">CPU / RAM Usage</th>
              <th class="px-5 py-3.5">Workloads</th>
              <th class="px-5 py-3.5">Heartbeat</th>
              <th class="px-5 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            <tr
              v-for="host in store.filteredHosts"
              :key="host.id"
              class="cursor-pointer transition hover:bg-slate-50"
              @click="selectedHost = host"
            >
              <td class="px-5 py-4">
                <div class="flex items-start gap-2.5">
                  <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <Server class="h-4 w-4" />
                  </div>
                  <div>
                    <p class="font-extrabold text-slate-900">{{ host.hostname }}</p>
                    <p class="font-mono text-[10px] text-slate-400">{{ host.privateIp }} · {{ host.region }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4">
                <AdminStatusBadge
                  :label="host.hostType"
                  :tone="host.hostType === 'PHYSICAL' ? 'blue' : 'violet'"
                  :dot="false"
                />
                <p class="mt-1 text-[11px] font-medium text-slate-500">{{ host.role }}</p>
              </td>
              <td class="px-5 py-4">
                <p class="font-semibold text-slate-800">
                  {{ host.cpu.totalCores }}c · {{ host.memory.totalGb }} GB · {{ host.disk.totalTb }} TB
                </p>
                <p class="mt-0.5 text-[10px] text-slate-500">
                  {{ host.architecture }} · {{ host.agentVersion }}
                </p>
              </td>
              <td class="px-5 py-4">
                <div class="w-36 space-y-1.5">
                  <div class="flex items-center gap-2 text-[10px]">
                    <span class="w-7 font-bold text-slate-500">CPU</span>
                    <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        class="h-full rounded-full"
                        :class="host.cpu.usagePercent >= 85 ? 'bg-rose-500' : 'bg-blue-600'"
                        :style="{ width: `${host.cpu.usagePercent}%` }"
                      ></div>
                    </div>
                    <span class="w-8 text-right font-bold text-slate-700">{{ host.cpu.usagePercent }}%</span>
                  </div>
                  <div class="flex items-center gap-2 text-[10px]">
                    <span class="w-7 font-bold text-slate-500">RAM</span>
                    <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        class="h-full rounded-full"
                        :class="host.memory.usagePercent >= 85 ? 'bg-rose-500' : 'bg-emerald-500'"
                        :style="{ width: `${host.memory.usagePercent}%` }"
                      ></div>
                    </div>
                    <span class="w-8 text-right font-bold text-slate-700">{{ host.memory.usagePercent }}%</span>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4">
                <p class="font-extrabold text-slate-900">{{ host.runningWorkloads }}</p>
                <p class="text-[10px] text-slate-400">guest workloads</p>
              </td>
              <td class="px-5 py-4">
                <AdminStatusBadge
                  :label="host.heartbeat.status"
                  :tone="host.heartbeat.status === 'CURRENT' ? 'green' : host.heartbeat.status === 'STALE' ? 'amber' : 'red'"
                />
                <p class="mt-1 text-[10px] text-slate-400">{{ formatDateTime(host.heartbeat.lastSeenAt) }}</p>
              </td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="host.status" :tone="statusTone(host.status)" />
              </td>
              <td class="px-5 py-4 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    @click.stop="selectedHost = host"
                    class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  >
                    <Eye class="h-3 w-3" />
                    Inspect
                  </button>
                  <button
                    type="button"
                    @click.stop="openMetrics(host.id)"
                    class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                    title="View telemetry"
                  >
                    <Gauge class="h-3 w-3" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Host Detail Modal -->
    <AdminModal
      :open="Boolean(selectedHost)"
      :title="selectedHost?.hostname || 'Host Details'"
      :subtitle="selectedHost ? `${selectedHost.nodeId} · ${selectedHost.region} / ${selectedHost.zone} (${selectedHost.rack})` : ''"
      size="xl"
      @close="selectedHost = null"
    >
      <div v-if="selectedHost" class="space-y-6 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <AdminStatusBadge :label="selectedHost.hostType" :tone="selectedHost.hostType === 'PHYSICAL' ? 'blue' : 'violet'" :dot="false" />
            <AdminStatusBadge :label="selectedHost.status" :tone="statusTone(selectedHost.status)" />
            <AdminStatusBadge :label="`Health: ${selectedHost.health}`" :tone="healthTone(selectedHost.health)" />
            <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">
              {{ selectedHost.environment }}
            </span>
          </div>

          <button
            v-if="selectedHost.status !== 'OFFLINE'"
            type="button"
            @click="toggleMaintenance(selectedHost)"
            class="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
          >
            {{ selectedHost.status === 'MAINTENANCE' ? 'Exit maintenance (preview)' : 'Enter maintenance (preview)' }}
          </button>
        </div>

        <!-- Hardware & OS grid -->
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p class="text-[10px] font-bold uppercase text-slate-400">Network IPs</p>
            <p class="mt-1 font-mono font-bold text-slate-800">{{ selectedHost.ipAddress }}</p>
            <p class="font-mono text-[10px] text-slate-500">Private: {{ selectedHost.privateIp }}</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p class="text-[10px] font-bold uppercase text-slate-400">Operating System</p>
            <p class="mt-1 font-bold text-slate-800">{{ selectedHost.os }}</p>
            <p class="text-[10px] text-slate-500">Kernel {{ selectedHost.kernelVersion }} ({{ selectedHost.architecture }})</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p class="text-[10px] font-bold uppercase text-slate-400">Processor</p>
            <p class="mt-1 font-bold text-slate-800">{{ selectedHost.cpuModel }}</p>
            <p class="text-[10px] text-slate-500">{{ selectedHost.agentVersion }}</p>
          </div>
        </div>

        <!-- Capacity bars -->
        <div class="space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 class="font-extrabold text-slate-900">Capacity vs. Allocation</h4>
          <AdminCapacityBar
            label="CPU Cores"
            :used="selectedHost.cpu.allocatedCores"
            :total="selectedHost.cpu.totalCores"
            unit=" cores"
            :sublabel="`Current usage: ${selectedHost.cpu.usagePercent}% · Load avg: ${selectedHost.cpu.loadAverage.join(' / ')}`"
          />
          <AdminCapacityBar
            label="Memory"
            :used="selectedHost.memory.allocatedGb"
            :total="selectedHost.memory.totalGb"
            unit=" GB"
            :sublabel="`Current usage: ${selectedHost.memory.usagePercent}%`"
          />
          <AdminCapacityBar
            label="Disk Storage"
            :used="selectedHost.disk.usedTb"
            :total="selectedHost.disk.totalTb"
            unit=" TB"
            tone="violet"
            :sublabel="`IOPS: ${selectedHost.disk.iopsRead.toLocaleString()} read / ${selectedHost.disk.iopsWrite.toLocaleString()} write`"
          />
          <AdminCapacityBar
            v-if="selectedHost.gpu"
            :label="`GPU (${selectedHost.gpu.model})`"
            :used="selectedHost.gpu.allocated"
            :total="selectedHost.gpu.total"
            unit=" GPUs"
            tone="amber"
          />
        </div>

        <!-- Labels -->
        <div>
          <p class="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Host Labels</p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="lbl in selectedHost.labels"
              :key="lbl"
              class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-600"
            >
              {{ lbl }}
            </span>
          </div>
        </div>

        <!-- Guest workloads -->
        <div>
          <div class="mb-2 flex items-center justify-between">
            <h4 class="font-extrabold text-slate-900">
              Sample Guest Workloads on this Host ({{ selectedHost.runningWorkloads }} total running)
            </h4>
            <span class="text-[10px] text-slate-400">Customer VMs / workloads</span>
          </div>
          <div class="overflow-hidden rounded-xl border border-slate-200">
            <table class="min-w-full divide-y divide-slate-100 text-left">
              <thead class="bg-slate-50 text-[10px] font-bold uppercase text-slate-400">
                <tr>
                  <th class="px-4 py-2.5">Workload</th>
                  <th class="px-4 py-2.5">Organization</th>
                  <th class="px-4 py-2.5">Type</th>
                  <th class="px-4 py-2.5">Allocated</th>
                  <th class="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="w in selectedHost.workloads" :key="w.id">
                  <td class="px-4 py-2.5 font-mono font-bold text-slate-800">{{ w.name }}</td>
                  <td class="px-4 py-2.5 text-slate-600">{{ w.orgName }}</td>
                  <td class="px-4 py-2.5 text-slate-600">{{ w.type }}</td>
                  <td class="px-4 py-2.5 text-slate-600">{{ w.vcpu }} vCPU · {{ w.memoryGb }} GB</td>
                  <td class="px-4 py-2.5">
                    <AdminStatusBadge
                      :label="w.status"
                      :tone="w.status === 'RUNNING' ? 'green' : w.status === 'DEGRADED' ? 'amber' : 'slate'"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="selectedHost = null"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Close
        </button>
        <button
          v-if="selectedHost"
          type="button"
          @click="openMetrics(selectedHost.id)"
          class="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Gauge class="h-3.5 w-3.5" />
          Open host metrics
        </button>
      </template>
    </AdminModal>

    <!-- Register host modal -->
    <AdminModal
      :open="registerOpen"
      title="Register Infrastructure Host"
      subtitle="Enroll a new physical server or virtualization host into Serwin."
      size="md"
      @close="registerOpen = false"
    >
      <div class="space-y-4 text-xs">
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Hostname</label>
            <input
              v-model="registerForm.hostname"
              type="text"
              placeholder="e.g. bm-nbo-08"
              class="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div>
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">IP Address</label>
            <input
              v-model="registerForm.ipAddress"
              type="text"
              placeholder="e.g. 10.20.1.28"
              class="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Host Type</label>
            <select
              v-model="registerForm.hostType"
              class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus:border-blue-400 focus:outline-none"
            >
              <option value="PHYSICAL">Physical</option>
              <option value="VIRTUALIZATION">Virtualization</option>
            </select>
          </div>
          <div>
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Role</label>
            <select
              v-model="registerForm.role"
              class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus:border-blue-400 focus:outline-none"
            >
              <option value="compute-node">Compute Node</option>
              <option value="hypervisor">Hypervisor</option>
              <option value="storage-node">Storage Node</option>
              <option value="gpu-node">GPU Node</option>
            </select>
          </div>
          <div>
            <label class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Region</label>
            <input
              v-model="registerForm.region"
              type="text"
              class="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>

        <div
          v-if="registerError"
          class="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 font-semibold text-rose-800"
        >
          <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <p>{{ registerError }}</p>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="registerOpen = false"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          @click="submitRegister"
          class="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          Submit registration
        </button>
      </template>
    </AdminModal>
  </div>
</template>
