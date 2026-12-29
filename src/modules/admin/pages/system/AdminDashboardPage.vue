<script setup lang="ts">
import { computed, onMounted } from 'vue'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Cpu,
  FileText,
  KeyRound,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminCapacityBar from '../../components/AdminCapacityBar.vue'

import { useUserDirectoryStore } from '../../store/userDirectoryStore'
import { useHostInfrastructureStore } from '../../store/hostInfrastructureStore'
import { useOrganizationAdminStore } from '../../store/organizationAdminStore'
import { useMonitoringStore } from '../../store/monitoringStore'
import { useModuleAnalyticsStore } from '../../store/moduleAnalyticsStore'

const userStore = useUserDirectoryStore()
const hostStore = useHostInfrastructureStore()
const orgStore = useOrganizationAdminStore()
const monitoringStore = useMonitoringStore()
const analyticsStore = useModuleAnalyticsStore()

const isRefreshing = computed(
  () =>
    userStore.loading ||
    hostStore.loading ||
    orgStore.loading ||
    monitoringStore.loading ||
    analyticsStore.loading
)

async function refreshAll() {
  await Promise.all([
    userStore.fetchUsers(),
    hostStore.fetchHosts(),
    orgStore.fetchAll(),
    monitoringStore.fetchAll(),
    analyticsStore.refresh(),
  ])
}

onMounted(() => {
  if (!userStore.users.length) userStore.fetchUsers()
  if (!hostStore.hosts.length) hostStore.fetchHosts()
  if (!orgStore.organizations.length) orgStore.fetchAll()
  if (!monitoringStore.issues.length) monitoringStore.fetchAll()
})

const computeInstancesCount = computed(() => {
  const compute = analyticsStore.currentDataset.modules.find((m) => m.key === 'compute')
  return compute?.resourceCount ?? 0
})

const pendingActionsCount = computed(
  () => orgStore.applicationStats.pending + orgStore.computeRequestStats.pending
)

const recentIssues = computed(() =>
  monitoringStore.issues.filter((i) => i.status !== 'RESOLVED').slice(0, 4)
)

const serviceSummaryCounts = computed(() => ({
  unknown: monitoringStore.services.filter((s) => s.status === 'UNKNOWN').length,
  degraded: monitoringStore.services.filter((s) => s.status === 'DEGRADED').length,
  outage: monitoringStore.services.filter((s) => s.status === 'OUTAGE').length,
  healthy: monitoringStore.services.filter((s) => s.status === 'HEALTHY').length,
}))

interface ActivityItem {
  id: string
  category: 'USER' | 'APPLICATION' | 'COMPUTE' | 'HOST' | 'SYSTEM'
  title: string
  detail: string
  timestamp: string
  routeName: string
}

const recentActivity = computed<ActivityItem[]>(() => {
  const items: ActivityItem[] = []

  const latestUser = [...userStore.users].sort(
    (a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()
  )[0]
  if (latestUser) {
    items.push({
      id: `act-u-${latestUser.id}`,
      category: 'USER',
      title: 'New user registration',
      detail: `${latestUser.firstName} ${latestUser.lastName} (${latestUser.email}) — ${latestUser.status}`,
      timestamp: latestUser.registeredAt,
      routeName: 'admin-users',
    })
  }

  for (const app of orgStore.applications.slice(0, 2)) {
    items.push({
      id: `act-app-${app.id}`,
      category: 'APPLICATION',
      title: `Business application: ${app.companyName}`,
      detail: `${app.id} · Requested $${app.requestedCreditUsd.toLocaleString()} credit (${app.status.replace('_', ' ')})`,
      timestamp: app.submittedAt,
      routeName: 'admin-business-applications',
    })
  }

  for (const req of orgStore.computeRequests.slice(0, 2)) {
    items.push({
      id: `act-req-${req.id}`,
      category: 'COMPUTE',
      title: `Compute request: ${req.organizationName}`,
      detail: `${req.title} (${req.priority})`,
      timestamp: req.submittedAt,
      routeName: 'admin-compute-requests',
    })
  }

  const latestHost = hostStore.recentlyRegisteredHosts[0]
  if (latestHost) {
    items.push({
      id: `act-host-${latestHost.id}`,
      category: 'HOST',
      title: `Host registered: ${latestHost.hostname}`,
      detail: `${latestHost.hostType} · ${latestHost.region} · ${latestHost.status}`,
      timestamp: latestHost.registeredAt,
      routeName: 'admin-host-inventory',
    })
  }

  const topIssue = monitoringStore.issues[0]
  if (topIssue) {
    items.push({
      id: `act-iss-${topIssue.id}`,
      category: 'SYSTEM',
      title: `Alert (${topIssue.severity}): ${topIssue.title}`,
      detail: `${topIssue.id} · ${topIssue.affectedResource}`,
      timestamp: topIssue.lastObserved,
      routeName: 'admin-monitoring',
    })
  }

  return items
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 7)
})

function formatShortTime(value: string) {
  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function severityTone(sev: string): 'red' | 'amber' | 'blue' | 'slate' {
  if (sev === 'CRITICAL') return 'red'
  if (sev === 'HIGH' || sev === 'MEDIUM') return 'amber'
  if (sev === 'LOW') return 'blue'
  return 'slate'
}

function activityTone(cat: ActivityItem['category']): 'blue' | 'green' | 'amber' | 'red' | 'violet' {
  if (cat === 'USER') return 'violet'
  if (cat === 'APPLICATION') return 'green'
  if (cat === 'COMPUTE') return 'blue'
  if (cat === 'HOST') return 'amber'
  return 'red'
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="System / Control Plane"
      title="System Overview"
      description="Platform-wide operational snapshot across infrastructure hosts, organizations, user accounts, workloads and active incidents."
      badge="Operations Console"
    >
      <template #actions>
        <button
          type="button"
          @click="refreshAll"
          :disabled="isRefreshing"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="isRefreshing ? 'animate-spin' : ''" />
          {{ isRefreshing ? 'Refreshing...' : 'Refresh overview' }}
        </button>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="No live control-plane telemetry connected"
      description="Counts, capacity metrics, service statuses and activity entries below are mock preview data sourced from the admin stores. Do not treat them as real-time production health indicators."
      endpoint="GET /api/v1/admin/overview"
    />

    <!-- Platform statistics -->
    <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <router-link
        :to="{ name: 'admin-users' }"
        class="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
      >
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Users</span>
          <Users class="h-4 w-4 text-violet-600" />
        </div>
        <p class="mt-3 text-2xl font-black text-slate-900">{{ userStore.statistics.total }}</p>
        <p class="mt-1 text-[11px] text-slate-500">
          {{ userStore.statistics.active }} active · {{ userStore.statistics.pending }} pending
        </p>
      </router-link>

      <router-link
        :to="{ name: 'admin-organizations' }"
        class="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
      >
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Organizations</span>
          <Building2 class="h-4 w-4 text-emerald-600" />
        </div>
        <p class="mt-3 text-2xl font-black text-slate-900">{{ orgStore.orgStats.total }}</p>
        <p class="mt-1 text-[11px] text-slate-500">
          {{ orgStore.orgStats.active }} active workspaces
        </p>
      </router-link>

      <router-link
        :to="{ name: 'admin-business-applications' }"
        class="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
      >
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pending Apps</span>
          <FileText class="h-4 w-4 text-amber-600" />
        </div>
        <p class="mt-3 text-2xl font-black text-slate-900">
          {{ orgStore.applicationStats.pending }}
        </p>
        <p class="mt-1 text-[11px] text-slate-500">
          {{ orgStore.computeRequestStats.pending }} compute reqs pending
        </p>
      </router-link>

      <router-link
        :to="{ name: 'admin-hosts-overview' }"
        class="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
      >
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Hosts</span>
          <Server class="h-4 w-4 text-blue-600" />
        </div>
        <p class="mt-3 text-2xl font-black text-slate-900">
          {{ hostStore.fleetSummary.onlineHosts }}
          <span class="text-sm font-bold text-slate-400">/{{ hostStore.fleetSummary.totalHosts }}</span>
        </p>
        <p class="mt-1 text-[11px] text-slate-500">
          {{ hostStore.fleetSummary.offlineHosts }} offline · {{ hostStore.fleetSummary.degradedHosts }} degraded
        </p>
      </router-link>

      <router-link
        :to="{ name: 'admin-analytics' }"
        class="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
      >
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Compute VMs</span>
          <Cpu class="h-4 w-4 text-blue-600" />
        </div>
        <p class="mt-3 text-2xl font-black text-slate-900">{{ computeInstancesCount }}</p>
        <p class="mt-1 text-[11px] text-slate-500">Mock module count</p>
      </router-link>

      <router-link
        :to="{ name: 'admin-monitoring' }"
        class="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
      >
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Open Issues</span>
          <AlertTriangle class="h-4 w-4 text-rose-600" />
        </div>
        <p class="mt-3 text-2xl font-black text-slate-900">{{ monitoringStore.stats.unresolved }}</p>
        <p class="mt-1 text-[11px] text-rose-600 font-semibold">
          {{ monitoringStore.stats.critical }} critical (mock)
        </p>
      </router-link>
    </section>

    <!-- Infrastructure capacity & operational status -->
    <section class="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
      <div class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Infrastructure Capacity Overview</h3>
            <p class="mt-0.5 text-xs text-slate-500">
              Aggregate host fleet capacity across physical and virtualization nodes (mock).
            </p>
          </div>
          <router-link
            :to="{ name: 'admin-hosts-overview' }"
            class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            Host overview
            <ArrowRight class="h-3.5 w-3.5" />
          </router-link>
        </div>

        <div class="mt-5 grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Host Availability</p>
            <p class="mt-1.5 text-lg font-black text-slate-900">
              {{ hostStore.fleetSummary.onlineHosts }} / {{ hostStore.fleetSummary.totalHosts }} online
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500">
              {{ hostStore.fleetSummary.physicalCount }} physical · {{ hostStore.fleetSummary.virtualizationCount }} virtualization
            </p>
          </div>

          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Available CPU</p>
            <p class="mt-1.5 text-lg font-black text-slate-900">
              {{ hostStore.fleetSummary.availableCpuCores }} cores
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500">
              of {{ hostStore.fleetSummary.totalCpuCores }} total cores
            </p>
          </div>

          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Available Memory</p>
            <p class="mt-1.5 text-lg font-black text-slate-900">
              {{ hostStore.fleetSummary.availableMemoryGb }} GB
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500">
              of {{ hostStore.fleetSummary.totalMemoryGb }} GB total
            </p>
          </div>
        </div>

        <div class="mt-6 space-y-5">
          <AdminCapacityBar
            label="CPU Allocation (Cores)"
            :used="hostStore.fleetSummary.allocatedCpuCores"
            :total="hostStore.fleetSummary.totalCpuCores"
            unit=" cores"
            :sublabel="`${hostStore.fleetSummary.availableCpuCores} cores unallocated · Avg active usage: ${hostStore.fleetSummary.avgCpuUsage}% (mock)`"
          />

          <AdminCapacityBar
            label="Memory Allocation (RAM)"
            :used="hostStore.fleetSummary.allocatedMemoryGb"
            :total="hostStore.fleetSummary.totalMemoryGb"
            unit=" GB"
            :sublabel="`${hostStore.fleetSummary.availableMemoryGb} GB unallocated · Avg active usage: ${hostStore.fleetSummary.avgMemoryUsage}% (mock)`"
          />

          <AdminCapacityBar
            label="Host Storage Used (Disk)"
            :used="hostStore.fleetSummary.usedDiskTb"
            :total="hostStore.fleetSummary.totalDiskTb"
            unit=" TB"
            tone="violet"
            :sublabel="`${hostStore.fleetSummary.totalWorkloads} active workloads scheduled across fleet`"
          />
        </div>
      </div>

      <!-- Operational Status -->
      <div class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Operational Status</h3>
            <p class="mt-0.5 text-xs text-slate-500">
              Service health probes and attention summary.
            </p>
          </div>
          <AdminStatusBadge label="Unverified (Mock)" tone="amber" />
        </div>

        <div class="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-700">Service probe summary</span>
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {{ monitoringStore.services.length }} services
            </span>
          </div>

          <div class="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div class="rounded-lg border border-slate-200 bg-white p-2.5 text-center">
              <p class="text-lg font-black text-slate-500">{{ serviceSummaryCounts.unknown }}</p>
              <p class="text-[10px] font-bold uppercase text-slate-400">No Probe</p>
            </div>
            <div class="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5 text-center">
              <p class="text-lg font-black text-emerald-700">{{ serviceSummaryCounts.healthy }}</p>
              <p class="text-[10px] font-bold uppercase text-emerald-600">Healthy</p>
            </div>
            <div class="rounded-lg border border-amber-200 bg-amber-50/50 p-2.5 text-center">
              <p class="text-lg font-black text-amber-700">{{ serviceSummaryCounts.degraded }}</p>
              <p class="text-[10px] font-bold uppercase text-amber-600">Degraded</p>
            </div>
            <div class="rounded-lg border border-rose-200 bg-rose-50/50 p-2.5 text-center">
              <p class="text-lg font-black text-rose-700">{{ serviceSummaryCounts.outage }}</p>
              <p class="text-[10px] font-bold uppercase text-rose-600">Outage</p>
            </div>
          </div>
        </div>

        <div class="mt-5">
          <div class="mb-2.5 flex items-center justify-between">
            <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Hosts requiring attention ({{ hostStore.fleetSummary.attentionHosts.length }})
            </h4>
            <router-link
              :to="{ name: 'admin-host-inventory' }"
              class="text-[11px] font-bold text-blue-600 hover:underline"
            >
              Inspect fleet
            </router-link>
          </div>

          <div
            v-if="hostStore.fleetSummary.attentionHosts.length"
            class="space-y-2"
          >
            <router-link
              v-for="host in hostStore.fleetSummary.attentionHosts.slice(0, 3)"
              :key="host.id"
              :to="{ name: 'admin-host-inventory' }"
              class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 transition hover:border-blue-200"
            >
              <div class="min-w-0">
                <p class="truncate text-xs font-bold text-slate-900">
                  {{ host.hostname }}
                  <span class="ml-1 font-mono text-[10px] font-normal text-slate-400">
                    {{ host.privateIp }}
                  </span>
                </p>
                <p class="text-[11px] text-slate-500">
                  CPU {{ host.cpu.usagePercent }}% · RAM {{ host.memory.usagePercent }}% · Heartbeat {{ host.heartbeat.status }}
                </p>
              </div>
              <AdminStatusBadge
                :label="host.status"
                :tone="host.status === 'OFFLINE' ? 'red' : 'amber'"
              />
            </router-link>
          </div>
          <p v-else class="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            No hosts flagged in mock dataset.
          </p>
        </div>
      </div>
    </section>

    <!-- Recent issues & recent platform activity -->
    <section class="grid gap-6 xl:grid-cols-2">
      <div class="rounded-2xl border border-slate-200 bg-white">
        <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Recent Unresolved Issues</h3>
            <p class="mt-0.5 text-xs text-slate-500">Sample incidents from monitoring store (mock).</p>
          </div>
          <router-link
            :to="{ name: 'admin-monitoring' }"
            class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
          >
            View all
            <ArrowRight class="h-3.5 w-3.5" />
          </router-link>
        </div>

        <div class="divide-y divide-slate-100">
          <div
            v-for="issue in recentIssues"
            :key="issue.id"
            class="flex items-start justify-between gap-4 px-6 py-4"
          >
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-[10px] font-bold text-slate-400">{{ issue.id }}</span>
                <AdminStatusBadge :label="issue.severity" :tone="severityTone(issue.severity)" />
                <span class="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                  {{ issue.module.replace('_', ' ') }}
                </span>
              </div>
              <p class="mt-1.5 text-xs font-bold text-slate-900">{{ issue.title }}</p>
              <p class="mt-0.5 text-[11px] text-slate-500">
                {{ issue.affectedResource }} · Last seen {{ formatShortTime(issue.lastObserved) }}
              </p>
            </div>
            <AdminStatusBadge :label="issue.status" tone="slate" :dot="false" />
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white">
        <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Recent Platform Activity</h3>
            <p class="mt-0.5 text-xs text-slate-500">
              Registrations, applications, compute requests, host updates and alerts.
            </p>
          </div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {{ pendingActionsCount }} awaiting review
          </span>
        </div>

        <div class="divide-y divide-slate-100">
          <router-link
            v-for="item in recentActivity"
            :key="item.id"
            :to="{ name: item.routeName }"
            class="flex items-start justify-between gap-4 px-6 py-3.5 transition hover:bg-slate-50"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <AdminStatusBadge :label="item.category" :tone="activityTone(item.category)" :dot="false" />
                <span class="text-[10px] text-slate-400">{{ formatShortTime(item.timestamp) }}</span>
              </div>
              <p class="mt-1 truncate text-xs font-bold text-slate-900">{{ item.title }}</p>
              <p class="truncate text-[11px] text-slate-500">{{ item.detail }}</p>
            </div>
            <ArrowRight class="mt-3 h-3.5 w-3.5 shrink-0 text-slate-300" />
          </router-link>
        </div>
      </div>
    </section>

    <!-- Quick console navigation -->
    <section class="rounded-2xl border border-slate-200 bg-white">
      <div class="border-b border-slate-100 px-6 py-4">
        <h3 class="text-sm font-extrabold text-slate-900">Control Plane Shortcuts</h3>
        <p class="mt-0.5 text-xs text-slate-500">Jump directly into specialized administration consoles.</p>
      </div>

      <div class="grid divide-y divide-slate-100 sm:grid-cols-2 lg:grid-cols-4 sm:divide-x sm:divide-y-0">
        <router-link
          :to="{ name: 'admin-api-keys' }"
          class="flex items-center gap-3 p-5 transition hover:bg-slate-50"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <KeyRound class="h-4 w-4" />
          </div>
          <div>
            <p class="text-xs font-extrabold text-slate-900">System API Keys</p>
            <p class="text-[11px] text-slate-500">Service credentials</p>
          </div>
        </router-link>

        <router-link
          :to="{ name: 'admin-analytics' }"
          class="flex items-center gap-3 p-5 transition hover:bg-slate-50"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Activity class="h-4 w-4" />
          </div>
          <div>
            <p class="text-xs font-extrabold text-slate-900">Module Analytics</p>
            <p class="text-[11px] text-slate-500">Service usage trends</p>
          </div>
        </router-link>

        <router-link
          :to="{ name: 'admin-compute-requests' }"
          class="flex items-center gap-3 p-5 transition hover:bg-slate-50"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Cpu class="h-4 w-4" />
          </div>
          <div>
            <p class="text-xs font-extrabold text-slate-900">Compute Requests</p>
            <p class="text-[11px] text-slate-500">
              {{ orgStore.computeRequestStats.pending }} pending review
            </p>
          </div>
        </router-link>

        <router-link
          :to="{ name: 'admin-user-access' }"
          class="flex items-center gap-3 p-5 transition hover:bg-slate-50"
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <ShieldCheck class="h-4 w-4" />
          </div>
          <div>
            <p class="text-xs font-extrabold text-slate-900">Roles & Access</p>
            <p class="text-[11px] text-slate-500">Permission policies</p>
          </div>
        </router-link>
      </div>
    </section>
  </div>
</template>
