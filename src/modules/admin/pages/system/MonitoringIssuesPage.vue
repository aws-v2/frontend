<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Eye, RefreshCw, Search, Server } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminEmptyState from '../../components/AdminEmptyState.vue'
import AdminModal from '../../components/AdminModal.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'

import {
  useMonitoringStore,
  type IssueStatus,
  type ServiceHealthStatus,
} from '../../store/monitoringStore'

const store = useMonitoringStore()

const statusUpdateValue = ref<IssueStatus>('INVESTIGATING')
const statusUpdateNote = ref('')

onMounted(() => {
  if (!store.issues.length) {
    store.fetchAll()
  }
})

const hasActiveFilters = computed(
  () =>
    Boolean(store.searchQuery.trim()) ||
    store.severityFilter !== 'ALL' ||
    store.moduleFilter !== 'ALL' ||
    store.statusFilter !== 'ALL'
)

function serviceTone(status: ServiceHealthStatus): 'green' | 'amber' | 'red' | 'slate' {
  if (status === 'HEALTHY') return 'green'
  if (status === 'DEGRADED') return 'amber'
  if (status === 'OUTAGE') return 'red'
  return 'slate'
}

function severityTone(severity: string): 'red' | 'amber' | 'blue' | 'slate' {
  if (severity === 'CRITICAL') return 'red'
  if (severity === 'HIGH') return 'amber'
  if (severity === 'MEDIUM') return 'blue'
  return 'slate'
}

function issueStatusTone(status: IssueStatus): 'green' | 'amber' | 'red' | 'blue' {
  if (status === 'RESOLVED') return 'green'
  if (status === 'OPEN') return 'red'
  if (status === 'INVESTIGATING') return 'amber'
  return 'blue'
}

function formatDateTime(value: string | null) {
  if (!value) return 'No probe data'
  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function openIssue(issueId: string) {
  store.selectedIssueId = issueId
  const found = store.issues.find((i) => i.id === issueId)
  statusUpdateValue.value = found?.status ?? 'INVESTIGATING'
  statusUpdateNote.value = ''
}

function submitStatusUpdate() {
  if (!store.selectedIssueId) return
  store.updateIssueStatusLocal(store.selectedIssueId, statusUpdateValue.value, statusUpdateNote.value)
  statusUpdateNote.value = ''
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="System / Observability"
      title="Monitoring & Issues"
      description="Inspect platform service health status, operational warnings, failed operations and active incidents."
      badge="Unconnected Telemetry"
    >
      <template #actions>
        <button
          type="button"
          @click="store.fetchAll()"
          :disabled="store.loading"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
          Refresh
        </button>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="unavailable"
      title="No live service health probes connected"
      description="Services without live health checks are explicitly marked UNKNOWN rather than assumed healthy. Sample degraded/outage services and incidents below are mock records for interface verification only."
      endpoint="GET /api/v1/admin/monitoring/*"
    />

    <!-- Summary cards -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Unresolved issues"
        :value="store.stats.unresolved"
        description="Sample open / investigating incidents"
        icon="!"
        accent="red"
      />
      <AdminStatCard
        label="Critical / High"
        :value="`${store.stats.critical} / ${store.stats.high}`"
        description="Active priority incidents (mock)"
        icon="▲"
        accent="amber"
      />
      <AdminStatCard
        label="Unverified services"
        :value="store.stats.unknownServices"
        description="Services lacking live health probes"
        icon="?"
        accent="blue"
      />
      <AdminStatCard
        label="Resolved incidents"
        :value="store.stats.resolved"
        description="Closed records in sample history"
        icon="✓"
        accent="green"
      />
    </section>

    <!-- Service health grid -->
    <section class="rounded-2xl border border-slate-200 bg-white p-6">
      <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">Service Health Status</h3>
          <p class="mt-0.5 text-xs text-slate-500">
            Control-plane services are never reported healthy without live telemetry.
          </p>
        </div>
        <AdminStatusBadge
          :label="`${store.stats.degradedOrOutageServices} mock alerts`"
          :tone="store.stats.degradedOrOutageServices > 0 ? 'amber' : 'slate'"
        />
      </div>

      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div
          v-for="svc in store.services"
          :key="svc.id"
          class="rounded-xl border p-4"
          :class="
            svc.status === 'OUTAGE'
              ? 'border-rose-200 bg-rose-50/40'
              : svc.status === 'DEGRADED'
                ? 'border-amber-200 bg-amber-50/40'
                : 'border-slate-200 bg-slate-50/60'
          "
        >
          <div class="flex items-start justify-between gap-2">
            <p class="text-xs font-extrabold text-slate-900">{{ svc.name }}</p>
            <AdminStatusBadge :label="svc.status" :tone="serviceTone(svc.status)" />
          </div>
          <p class="mt-2 text-[11px] leading-relaxed text-slate-600">{{ svc.summary }}</p>
          <div class="mt-3 flex items-center justify-between border-t border-black/5 pt-2.5 text-[10px] text-slate-400">
            <span class="truncate">{{ svc.endpointNote }}</span>
            <span v-if="svc.latencyMs !== null" class="shrink-0 font-mono font-bold text-slate-600">
              {{ svc.latencyMs }}ms
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Incident filters -->
    <section class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="relative flex-1 lg:max-w-sm">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="store.searchQuery"
          type="text"
          placeholder="Search incident ID, title, or resource..."
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="store.severityFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          v-model="store.moduleFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All modules</option>
          <option value="compute">Compute</option>
          <option value="storage">Storage</option>
          <option value="databases">Databases</option>
          <option value="functions">Functions</option>
          <option value="ai_ml">AI & ML</option>
          <option value="hosts">Hosts</option>
          <option value="auth">Auth</option>
          <option value="billing">Billing</option>
        </select>

        <select
          v-model="store.statusFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="INVESTIGATING">Investigating</option>
          <option value="IDENTIFIED">Identified</option>
          <option value="RESOLVED">Resolved</option>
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

    <!-- Incidents table -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div v-if="store.loading" class="p-6">
        <AdminEmptyState state="loading" title="Loading monitoring issues..." />
      </div>

      <div v-else-if="!store.filteredIssues.length" class="p-6">
        <AdminEmptyState
          title="No matching issues"
          description="No operational incidents matched the active filters."
          :action-label="hasActiveFilters ? 'Clear filters' : undefined"
          @action="store.clearFilters"
        />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-100 text-left">
          <thead class="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Incident</th>
              <th class="px-5 py-3.5">Severity</th>
              <th class="px-5 py-3.5">Module</th>
              <th class="px-5 py-3.5">First observed</th>
              <th class="px-5 py-3.5">Last observed</th>
              <th class="px-5 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            <tr
              v-for="issue in store.filteredIssues"
              :key="issue.id"
              class="cursor-pointer transition hover:bg-slate-50"
              @click="openIssue(issue.id)"
            >
              <td class="px-5 py-4">
                <p class="font-mono text-[10px] font-bold text-slate-400">{{ issue.id }}</p>
                <p class="mt-0.5 font-bold text-slate-900">{{ issue.title }}</p>
                <p class="mt-0.5 text-[11px] text-slate-500">
                  {{ issue.affectedResource }} · {{ issue.errorCount }} events
                </p>
              </td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="issue.severity" :tone="severityTone(issue.severity)" />
              </td>
              <td class="px-5 py-4">
                <span class="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">
                  {{ issue.module.replace('_', ' ') }}
                </span>
              </td>
              <td class="px-5 py-4 text-slate-600">{{ formatDateTime(issue.firstObserved) }}</td>
              <td class="px-5 py-4 text-slate-600">{{ formatDateTime(issue.lastObserved) }}</td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="issue.status" :tone="issueStatusTone(issue.status)" />
              </td>
              <td class="px-5 py-4 text-right">
                <button
                  type="button"
                  @click.stop="openIssue(issue.id)"
                  class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                >
                  <Eye class="h-3 w-3" />
                  Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Issue Detail Modal -->
    <AdminModal
      :open="Boolean(store.selectedIssue)"
      :title="store.selectedIssue?.title || 'Issue Details'"
      :subtitle="store.selectedIssue ? `${store.selectedIssue.id} · ${store.selectedIssue.affectedResource}` : ''"
      size="xl"
      @close="store.selectedIssueId = null"
    >
      <div v-if="store.selectedIssue" class="space-y-5 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <AdminStatusBadge
            :label="store.selectedIssue.severity"
            :tone="severityTone(store.selectedIssue.severity)"
          />
          <AdminStatusBadge
            :label="store.selectedIssue.status"
            :tone="issueStatusTone(store.selectedIssue.status)"
          />
          <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
            Module: {{ store.selectedIssue.module.replace('_', ' ') }}
          </span>
          <span class="text-[11px] text-slate-500">
            {{ store.selectedIssue.errorCount }} observed errors (mock)
          </span>
        </div>

        <p class="rounded-xl bg-slate-50 p-4 leading-relaxed text-slate-700">
          {{ store.selectedIssue.description }}
        </p>

        <div class="grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl border border-slate-100 p-3">
            <p class="text-[10px] font-bold uppercase text-slate-400">First observed</p>
            <p class="mt-1 font-bold text-slate-800">
              {{ formatDateTime(store.selectedIssue.firstObserved) }}
            </p>
          </div>
          <div class="rounded-xl border border-slate-100 p-3">
            <p class="text-[10px] font-bold uppercase text-slate-400">Last observed</p>
            <p class="mt-1 font-bold text-slate-800">
              {{ formatDateTime(store.selectedIssue.lastObserved) }}
            </p>
          </div>
          <div class="rounded-xl border border-slate-100 p-3">
            <p class="text-[10px] font-bold uppercase text-slate-400">Linked hosts</p>
            <div v-if="store.selectedIssue.affectedHostIds.length" class="mt-1 flex flex-wrap gap-1">
              <router-link
                v-for="hostId in store.selectedIssue.affectedHostIds"
                :key="hostId"
                :to="{ name: 'admin-host-metrics' }"
                class="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-700 hover:bg-blue-100"
              >
                <Server class="h-3 w-3" />
                {{ hostId }}
              </router-link>
            </div>
            <p v-else class="mt-1 font-semibold text-slate-500">None linked</p>
          </div>
        </div>

        <div class="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-blue-700">
            Suggested operational action
          </p>
          <p class="mt-1 leading-relaxed text-blue-900">
            {{ store.selectedIssue.suggestedAction }}
          </p>
        </div>

        <!-- Local preview status update -->
        <div class="rounded-xl border border-slate-200 p-4">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-extrabold text-slate-900">Update incident status (local preview only)</h4>
            <span class="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              Not persisted
            </span>
          </div>
          <div class="mt-3 grid gap-3 sm:grid-cols-[180px_1fr_auto]">
            <select
              v-model="statusUpdateValue"
              class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
            >
              <option value="OPEN">Open</option>
              <option value="INVESTIGATING">Investigating</option>
              <option value="IDENTIFIED">Identified</option>
              <option value="RESOLVED">Resolved</option>
            </select>
            <input
              v-model="statusUpdateNote"
              type="text"
              placeholder="Optional investigation note..."
              class="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-400 focus:outline-none"
            />
            <button
              type="button"
              @click="submitStatusUpdate"
              class="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600"
            >
              Update
            </button>
          </div>
        </div>

        <!-- Timeline -->
        <div>
          <h4 class="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Event timeline
          </h4>
          <div class="space-y-3 border-l-2 border-slate-200 pl-4">
            <div v-for="ev in store.selectedIssue.events" :key="ev.id" class="relative">
              <span class="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-blue-500 ring-4 ring-white"></span>
              <p class="font-bold text-slate-800">
                {{ ev.author }}
                <span class="ml-2 font-normal text-slate-400">{{ formatDateTime(ev.timestamp) }}</span>
              </p>
              <p class="mt-0.5 text-slate-600">{{ ev.note }}</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="store.selectedIssueId = null"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Close
        </button>
      </template>
    </AdminModal>
  </div>
</template>
