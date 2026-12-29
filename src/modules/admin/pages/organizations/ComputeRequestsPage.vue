<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Eye, RefreshCw, Search, Server } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'
import AdminEmptyState from '../../components/AdminEmptyState.vue'
import AdminModal from '../../components/AdminModal.vue'

import {
  useOrganizationAdminStore,
  type ComputeRequestRecord,
  type ComputeRequestStatus,
  type RequestPriority,
} from '../../store/organizationAdminStore'
import { useHostInfrastructureStore } from '../../store/hostInfrastructureStore'

const orgStore = useOrganizationAdminStore()
const hostStore = useHostInfrastructureStore()

const searchQuery = ref('')
const statusFilter = ref<'ALL' | ComputeRequestStatus>('ALL')
const priorityFilter = ref<'ALL' | RequestPriority>('ALL')
const selectedReqId = ref<string | null>(null)
const reviewNote = ref('')

onMounted(() => {
  if (!orgStore.computeRequests.length) orgStore.fetchAll()
  if (!hostStore.hosts.length) hostStore.fetchHosts()
})

const selectedReq = computed(
  () => orgStore.computeRequests.find((r) => r.id === selectedReqId.value) ?? null
)

const filteredRequests = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return orgStore.computeRequests.filter((r) => {
    const matchesStatus = statusFilter.value === 'ALL' || r.status === statusFilter.value
    const matchesPriority = priorityFilter.value === 'ALL' || r.priority === priorityFilter.value
    const matchesSearch =
      !q ||
      r.id.toLowerCase().includes(q) ||
      r.organizationName.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.requestedBy.toLowerCase().includes(q)
    return matchesStatus && matchesPriority && matchesSearch
  })
})

const availableFleetGpu = computed(() =>
  hostStore.hosts.reduce((sum, h) => sum + ((h.gpu?.total ?? 0) - (h.gpu?.allocated ?? 0)), 0)
)

function statusTone(status: ComputeRequestStatus): 'green' | 'amber' | 'red' | 'blue' {
  if (status === 'APPROVED') return 'green'
  if (status === 'REJECTED') return 'red'
  if (status === 'CHANGES_REQUESTED') return 'blue'
  return 'amber'
}

function priorityTone(priority: RequestPriority): 'red' | 'amber' | 'slate' {
  if (priority === 'URGENT') return 'red'
  if (priority === 'HIGH') return 'amber'
  return 'slate'
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function openReview(req: ComputeRequestRecord) {
  selectedReqId.value = req.id
  reviewNote.value = req.reviewNote || ''
}

function applyDecision(status: ComputeRequestStatus) {
  if (!selectedReq.value) return
  orgStore.updateComputeRequestStatusLocal(selectedReq.value.id, status, reviewNote.value)
}

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'ALL'
  priorityFilter.value = 'ALL'
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="Organizations / Resource Requests"
      title="Compute Requests"
      description="Review requests from existing organizations for additional vCPU, memory, storage, database capacity or GPU allocations."
      badge="Capacity Review"
    >
      <template #actions>
        <button
          type="button"
          @click="orgStore.fetchAll(); hostStore.fetchHosts()"
          :disabled="orgStore.loading"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="orgStore.loading ? 'animate-spin' : ''" />
          Refresh
        </button>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Local preview compute request queue"
      description="Requests and fleet headroom numbers are mock preview records. Approving a request here updates local UI state only and does NOT modify live quotas or provision cloud hardware."
      endpoint="GET /api/v1/admin/organizations/compute-requests"
    />

    <!-- Stats -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Pending requests"
        :value="orgStore.computeRequestStats.pending"
        :description="`${orgStore.computeRequestStats.urgent} urgent priority`"
        icon="R"
        accent="amber"
      />
      <AdminStatCard
        label="Pending vCPU demand"
        :value="orgStore.computeRequestStats.pendingVcpu"
        :description="`${hostStore.fleetSummary.availableCpuCores} host cores unallocated (mock)`"
        icon="C"
        accent="blue"
      />
      <AdminStatCard
        label="Pending GPU demand"
        :value="orgStore.computeRequestStats.pendingGpu"
        :description="`${availableFleetGpu} host GPUs unallocated (mock)`"
        icon="G"
        accent="red"
      />
      <AdminStatCard
        label="Approved requests"
        :value="orgStore.computeRequestStats.approved"
        description="Completed sample approvals"
        icon="✓"
        accent="green"
      />
    </section>

    <!-- Fleet headroom strip -->
    <section class="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-3">
        <Server class="h-5 w-5 shrink-0 text-blue-600" />
        <div class="text-xs">
          <p class="font-extrabold text-blue-950">Current Host Fleet Headroom (Mock)</p>
          <p class="text-blue-800">
            <strong>{{ hostStore.fleetSummary.availableCpuCores }} CPU cores</strong> ·
            <strong>{{ hostStore.fleetSummary.availableMemoryGb }} GB RAM</strong> ·
            <strong>{{ availableFleetGpu }} GPUs</strong> unallocated across
            {{ hostStore.fleetSummary.onlineHosts }} online hosts
          </p>
        </div>
      </div>
      <router-link
        :to="{ name: 'admin-hosts-overview' }"
        class="shrink-0 text-xs font-bold text-blue-700 hover:underline"
      >
        Inspect host capacity →
      </router-link>
    </section>

    <!-- Filters -->
    <section class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="relative flex-1 lg:max-w-sm">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search ID, organization, requester or title..."
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="statusFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CHANGES_REQUESTED">Changes requested</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          v-model="priorityFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="NORMAL">Normal</option>
        </select>

        <button
          v-if="searchQuery || statusFilter !== 'ALL' || priorityFilter !== 'ALL'"
          type="button"
          @click="clearFilters"
          class="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50"
        >
          Clear
        </button>
      </div>
    </section>

    <!-- Requests table -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div v-if="orgStore.loading" class="p-6">
        <AdminEmptyState state="loading" title="Loading compute requests..." />
      </div>

      <div v-else-if="!filteredRequests.length" class="p-6">
        <AdminEmptyState
          title="No requests matched"
          description="No compute requests matched the selected filters."
          action-label="Clear filters"
          @action="clearFilters"
        />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-100 text-left">
          <thead class="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Request / Organization</th>
              <th class="px-5 py-3.5">Requested Capacity</th>
              <th class="px-5 py-3.5">Est. Impact</th>
              <th class="px-5 py-3.5">Priority</th>
              <th class="px-5 py-3.5">Submitted</th>
              <th class="px-5 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Review</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            <tr
              v-for="req in filteredRequests"
              :key="req.id"
              class="cursor-pointer transition hover:bg-slate-50"
              @click="openReview(req)"
            >
              <td class="px-5 py-4">
                <div class="flex items-center gap-2">
                  <span class="font-mono text-[10px] font-bold text-slate-400">{{ req.id }}</span>
                  <span class="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                    {{ req.category.replace('_', ' ') }}
                  </span>
                </div>
                <p class="mt-0.5 font-extrabold text-slate-900">{{ req.title }}</p>
                <p class="text-[11px] text-slate-500">
                  {{ req.organizationName }} · by {{ req.requestedBy }}
                </p>
              </td>
              <td class="px-5 py-4">
                <p class="font-bold text-slate-800">
                  <span v-if="req.requested.vcpu">+{{ req.requested.vcpu }} vCPU · </span>
                  <span v-if="req.requested.memoryGb">+{{ req.requested.memoryGb }} GB · </span>
                  <span v-if="req.requested.storageGb">+{{ req.requested.storageGb }} GB disk</span>
                </p>
                <p v-if="req.requested.gpuCount" class="mt-0.5 text-[11px] font-bold text-rose-600">
                  +{{ req.requested.gpuCount }} GPU ({{ req.requested.gpuModel || 'Accelerator' }})
                </p>
              </td>
              <td class="px-5 py-4 font-bold text-slate-800">
                ${{ req.estimatedMonthlyImpactUsd.toLocaleString() }}/mo
                <p class="text-[10px] font-normal text-slate-400">{{ req.targetRegion }}</p>
              </td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="req.priority" :tone="priorityTone(req.priority)" :dot="false" />
              </td>
              <td class="px-5 py-4 text-slate-600">{{ formatDate(req.submittedAt) }}</td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="req.status.replace('_', ' ')" :tone="statusTone(req.status)" />
              </td>
              <td class="px-5 py-4 text-right">
                <button
                  type="button"
                  @click.stop="openReview(req)"
                  class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                >
                  <Eye class="h-3 w-3" />
                  Review
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Review modal -->
    <AdminModal
      :open="Boolean(selectedReq)"
      :title="selectedReq?.title || 'Review Compute Request'"
      :subtitle="selectedReq ? `${selectedReq.id} · ${selectedReq.organizationName} · Requested by ${selectedReq.requestedBy}` : ''"
      size="lg"
      @close="selectedReqId = null"
    >
      <div v-if="selectedReq" class="space-y-5 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <AdminStatusBadge
            :label="selectedReq.status.replace('_', ' ')"
            :tone="statusTone(selectedReq.status)"
          />
          <AdminStatusBadge
            :label="selectedReq.priority"
            :tone="priorityTone(selectedReq.priority)"
            :dot="false"
          />
          <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
            Region: {{ selectedReq.targetRegion }}
          </span>
          <span class="font-bold text-slate-700">
            Est. +${{ selectedReq.estimatedMonthlyImpactUsd.toLocaleString() }}/mo
          </span>
        </div>

        <div class="rounded-xl bg-slate-50 p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Justification</p>
          <p class="mt-1 leading-relaxed text-slate-700">{{ selectedReq.justification }}</p>
        </div>

        <!-- Side by side allocation check -->
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl border border-slate-200 p-4">
            <p class="text-[10px] font-bold uppercase text-slate-400">Current Facility Quota</p>
            <div class="mt-2.5 space-y-1.5 font-semibold text-slate-700">
              <p>vCPU: {{ selectedReq.currentAllocation.vcpu }}</p>
              <p>Memory: {{ selectedReq.currentAllocation.memoryGb }} GB</p>
              <p>Storage: {{ selectedReq.currentAllocation.storageGb }} GB</p>
              <p>GPUs: {{ selectedReq.currentAllocation.gpuCount }}</p>
            </div>
          </div>

          <div class="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
            <p class="text-[10px] font-bold uppercase text-blue-700">Requested Addition</p>
            <div class="mt-2.5 space-y-1.5 font-extrabold text-blue-950">
              <p>vCPU: +{{ selectedReq.requested.vcpu }}</p>
              <p>Memory: +{{ selectedReq.requested.memoryGb }} GB</p>
              <p>Storage: +{{ selectedReq.requested.storageGb }} GB</p>
              <p>
                GPUs: +{{ selectedReq.requested.gpuCount }}
                <span v-if="selectedReq.requested.gpuModel" class="font-semibold text-blue-700">
                  ({{ selectedReq.requested.gpuModel }})
                </span>
              </p>
            </div>
          </div>
        </div>

        <!-- Fleet feasibility check -->
        <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Host Fleet Capacity Check (Mock)
          </p>
          <p class="mt-1 text-slate-700">
            Unallocated CPU: <strong>{{ hostStore.fleetSummary.availableCpuCores }} cores</strong>
            ({{ hostStore.fleetSummary.availableCpuCores >= selectedReq.requested.vcpu ? 'Sufficient' : 'Insufficient' }}) ·
            Unallocated RAM: <strong>{{ hostStore.fleetSummary.availableMemoryGb }} GB</strong>
            ({{ hostStore.fleetSummary.availableMemoryGb >= selectedReq.requested.memoryGb ? 'Sufficient' : 'Insufficient' }}) ·
            Unallocated GPUs: <strong>{{ availableFleetGpu }}</strong>
            ({{ availableFleetGpu >= selectedReq.requested.gpuCount ? 'Sufficient' : 'Insufficient' }})
          </p>
        </div>

        <!-- Decision controls -->
        <div class="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-extrabold text-slate-900">Review Decision (Local Preview Only)</h4>
            <span class="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              Not persisted to backend
            </span>
          </div>
          <textarea
            v-model="reviewNote"
            rows="2"
            placeholder="Record approval notes, allocation constraints or requested changes..."
            class="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-400 focus:outline-none"
          ></textarea>
          <div class="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              @click="applyDecision('APPROVED')"
              class="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Approve request
            </button>
            <button
              type="button"
              @click="applyDecision('CHANGES_REQUESTED')"
              class="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
            >
              Request changes
            </button>
            <button
              type="button"
              @click="applyDecision('REJECTED')"
              class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              Reject
            </button>
          </div>
        </div>

        <p v-if="selectedReq.reviewedAt" class="text-[11px] text-slate-500">
          Last reviewed by <strong>{{ selectedReq.reviewedBy }}</strong> on {{ formatDate(selectedReq.reviewedAt) }}
        </p>
      </div>

      <template #footer>
        <button
          type="button"
          @click="selectedReqId = null"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Close
        </button>
      </template>
    </AdminModal>
  </div>
</template>
