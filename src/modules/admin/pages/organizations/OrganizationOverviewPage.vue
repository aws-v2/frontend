<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ArrowRight, Building2, Cpu, Eye, FileText, RefreshCw, Search } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'
import AdminEmptyState from '../../components/AdminEmptyState.vue'
import AdminModal from '../../components/AdminModal.vue'
import AdminCapacityBar from '../../components/AdminCapacityBar.vue'

import {
  useOrganizationAdminStore,
  type OrganizationRecord,
  type OrganizationStatus,
} from '../../store/organizationAdminStore'

const store = useOrganizationAdminStore()

const searchQuery = ref('')
const statusFilter = ref<'ALL' | OrganizationStatus>('ALL')
const selectedOrg = ref<OrganizationRecord | null>(null)

onMounted(() => {
  if (!store.organizations.length) {
    store.fetchAll()
  }
})

const filteredOrgs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.organizations.filter((o) => {
    const matchesStatus = statusFilter.value === 'ALL' || o.status === statusFilter.value
    const matchesSearch =
      !q ||
      o.name.toLowerCase().includes(q) ||
      o.slug.toLowerCase().includes(q) ||
      o.industry.toLowerCase().includes(q) ||
      o.primaryContactEmail.toLowerCase().includes(q) ||
      o.country.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })
})

const creditUtilPercent = computed(() => {
  if (store.orgStats.totalCreditUsd <= 0) return 0
  return Math.round((store.orgStats.usedCreditUsd / store.orgStats.totalCreditUsd) * 100)
})

function statusTone(status: OrganizationStatus): 'green' | 'amber' | 'red' | 'slate' {
  if (status === 'ACTIVE') return 'green'
  if (status === 'PENDING_REVIEW') return 'amber'
  if (status === 'RESTRICTED') return 'amber'
  return 'red'
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'ALL'
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="Organizations / Overview"
      title="Organization Overview"
      description="Monitor registered businesses, active credit facilities, resource allocations and workspace activity across Serwin Cloud."
      badge="Business Directory"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="store.fetchAll()"
            :disabled="store.loading"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
            Refresh
          </button>
          <router-link
            :to="{ name: 'admin-business-applications' }"
            class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
          >
            <FileText class="h-3.5 w-3.5" />
            Applications ({{ store.applicationStats.pending }})
          </router-link>
        </div>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Mock organization directory & credit facilities"
      description="Organization records, allocated credit facilities and workload counts are preview datasets. Connect the admin organization API for live workspace data."
      endpoint="GET /api/v1/admin/organizations"
    />

    <!-- Stats -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Total organizations"
        :value="store.orgStats.total"
        :description="`${store.orgStats.active} active · ${store.orgStats.totalMembers} total members`"
        icon="O"
        accent="blue"
      />
      <AdminStatCard
        label="Active facilities"
        :value="store.orgStats.activeFacilities"
        :description="`$${store.orgStats.usedCreditUsd.toLocaleString()} / $${store.orgStats.totalCreditUsd.toLocaleString()} used (${creditUtilPercent}%)`"
        icon="$"
        accent="green"
      />
      <AdminStatCard
        label="Awaiting review"
        :value="store.applicationStats.pending"
        description="Pending business applications"
        icon="…"
        accent="amber"
      />
      <AdminStatCard
        label="Compute requests"
        :value="store.computeRequestStats.pending"
        :description="`${store.computeRequestStats.urgent} urgent pending requests`"
        icon="C"
        accent="red"
      />
    </section>

    <!-- Quick workflow links -->
    <section class="grid gap-4 md:grid-cols-2">
      <router-link
        :to="{ name: 'admin-business-applications' }"
        class="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-md"
      >
        <div class="flex items-center gap-4">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <FileText class="h-5 w-5" />
          </div>
          <div>
            <p class="text-sm font-extrabold text-slate-900">Business Applications Queue</p>
            <p class="mt-0.5 text-xs text-slate-500">
              {{ store.applicationStats.pending }} pending review · {{ store.applicationStats.infoRequested }} awaiting documents
            </p>
          </div>
        </div>
        <ArrowRight class="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600" />
      </router-link>

      <router-link
        :to="{ name: 'admin-compute-requests' }"
        class="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-md"
      >
        <div class="flex items-center gap-4">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Cpu class="h-5 w-5" />
          </div>
          <div>
            <p class="text-sm font-extrabold text-slate-900">Compute Requests Queue</p>
            <p class="mt-0.5 text-xs text-slate-500">
              {{ store.computeRequestStats.pending }} pending · +{{ store.computeRequestStats.pendingVcpu }} vCPU · +{{ store.computeRequestStats.pendingGpu }} GPU requested
            </p>
          </div>
        </div>
        <ArrowRight class="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600" />
      </router-link>
    </section>

    <!-- Search & filter -->
    <section class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative flex-1 sm:max-w-md">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search organization, industry, country or contact..."
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="statusFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING_REVIEW">Pending review</option>
          <option value="RESTRICTED">Restricted</option>
          <option value="SUSPENDED">Suspended</option>
        </select>

        <button
          v-if="searchQuery || statusFilter !== 'ALL'"
          type="button"
          @click="clearFilters"
          class="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50"
        >
          Clear
        </button>
      </div>
    </section>

    <!-- Table -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div v-if="store.loading" class="p-6">
        <AdminEmptyState state="loading" title="Loading organizations..." />
      </div>

      <div v-else-if="!filteredOrgs.length" class="p-6">
        <AdminEmptyState
          title="No organizations matched"
          description="Try clearing your search or status filter."
          action-label="Clear filters"
          @action="clearFilters"
        />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-100 text-left">
          <thead class="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Organization</th>
              <th class="px-5 py-3.5">Primary contact</th>
              <th class="px-5 py-3.5">Tier / Members</th>
              <th class="px-5 py-3.5">Credit facility</th>
              <th class="px-5 py-3.5">Workloads</th>
              <th class="px-5 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            <tr
              v-for="org in filteredOrgs"
              :key="org.id"
              class="cursor-pointer transition hover:bg-slate-50"
              @click="selectedOrg = org"
            >
              <td class="px-5 py-4">
                <div class="flex items-start gap-2.5">
                  <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <Building2 class="h-4 w-4" />
                  </div>
                  <div>
                    <p class="font-extrabold text-slate-900">{{ org.name }}</p>
                    <p class="text-[11px] text-slate-500">{{ org.industry }} · {{ org.country }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4">
                <p class="font-semibold text-slate-800">{{ org.primaryContactName }}</p>
                <p class="text-[11px] text-slate-500">{{ org.primaryContactEmail }}</p>
              </td>
              <td class="px-5 py-4">
                <span class="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  {{ org.tier }}
                </span>
                <p class="mt-1 text-[11px] text-slate-500">{{ org.memberCount }} members</p>
              </td>
              <td class="px-5 py-4">
                <template v-if="org.facility.totalCreditUsd > 0">
                  <div class="w-36">
                    <div class="flex justify-between text-[10px] font-bold">
                      <span class="text-slate-700">${{ org.facility.usedCreditUsd.toLocaleString() }}</span>
                      <span class="text-slate-400">/ ${{ org.facility.totalCreditUsd.toLocaleString() }}</span>
                    </div>
                    <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        class="h-full rounded-full"
                        :class="org.facility.usedCreditUsd / org.facility.totalCreditUsd >= 0.85 ? 'bg-rose-500' : 'bg-emerald-500'"
                        :style="{ width: `${Math.min(100, Math.round((org.facility.usedCreditUsd / org.facility.totalCreditUsd) * 100))}%` }"
                      ></div>
                    </div>
                  </div>
                </template>
                <span v-else class="text-[11px] italic text-slate-400">No facility assigned</span>
              </td>
              <td class="px-5 py-4">
                <p class="font-bold text-slate-800">{{ org.activeWorkloads.vms }} VMs · {{ org.activeWorkloads.databases }} DBs</p>
                <p class="text-[10px] text-slate-500">
                  {{ org.activeWorkloads.buckets }} buckets · {{ org.activeWorkloads.aiJobs }} AI jobs
                </p>
              </td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="org.status.replace('_', ' ')" :tone="statusTone(org.status)" />
                <p v-if="org.pendingRequestsCount" class="mt-1 text-[10px] font-bold text-blue-600">
                  {{ org.pendingRequestsCount }} pending req
                </p>
              </td>
              <td class="px-5 py-4 text-right">
                <button
                  type="button"
                  @click.stop="selectedOrg = org"
                  class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                >
                  <Eye class="h-3 w-3" />
                  Inspect
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Organization details modal -->
    <AdminModal
      :open="Boolean(selectedOrg)"
      :title="selectedOrg?.name || 'Organization Details'"
      :subtitle="selectedOrg ? `${selectedOrg.id} · ${selectedOrg.industry} · ${selectedOrg.country}` : ''"
      size="lg"
      @close="selectedOrg = null"
    >
      <div v-if="selectedOrg" class="space-y-5 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <AdminStatusBadge :label="selectedOrg.status.replace('_', ' ')" :tone="statusTone(selectedOrg.status)" />
          <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
            {{ selectedOrg.tier }}
          </span>
          <span class="text-[11px] text-slate-500">
            Registered {{ formatDate(selectedOrg.createdAt) }}
          </span>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <p class="text-[10px] font-bold uppercase text-slate-400">Primary Contact</p>
            <p class="mt-1 font-bold text-slate-900">{{ selectedOrg.primaryContactName }}</p>
            <p class="text-slate-500">{{ selectedOrg.primaryContactEmail }}</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <p class="text-[10px] font-bold uppercase text-slate-400">Active Workloads</p>
            <p class="mt-1 font-bold text-slate-900">
              {{ selectedOrg.activeWorkloads.vms }} VMs · {{ selectedOrg.activeWorkloads.databases }} DBs · {{ selectedOrg.activeWorkloads.buckets }} S3
            </p>
            <p class="text-slate-500">
              {{ selectedOrg.activeWorkloads.functions }} Functions · {{ selectedOrg.activeWorkloads.aiJobs }} AI Jobs
            </p>
          </div>
        </div>

        <div v-if="selectedOrg.facility.totalCreditUsd > 0" class="space-y-4 rounded-xl border border-slate-200 p-4">
          <div class="flex items-center justify-between">
            <h4 class="font-extrabold text-slate-900">Infrastructure Credit Facility</h4>
            <span class="text-[10px] font-semibold text-slate-400">
              Expires {{ formatDate(selectedOrg.facility.expiresAt) }}
            </span>
          </div>

          <AdminCapacityBar
            label="Credit Balance Consumed"
            :used="selectedOrg.facility.usedCreditUsd"
            :total="selectedOrg.facility.totalCreditUsd"
            unit=" USD"
          />
          <AdminCapacityBar
            label="vCPU Quota"
            :used="selectedOrg.facility.cpuUsed"
            :total="selectedOrg.facility.cpuLimit"
            unit=" vCPU"
          />
          <AdminCapacityBar
            label="Memory Quota"
            :used="selectedOrg.facility.memoryGbUsed"
            :total="selectedOrg.facility.memoryGbLimit"
            unit=" GB"
          />
          <AdminCapacityBar
            label="Storage Quota"
            :used="selectedOrg.facility.storageTbUsed"
            :total="selectedOrg.facility.storageTbLimit"
            unit=" TB"
            tone="violet"
          />
          <AdminCapacityBar
            v-if="selectedOrg.facility.gpuLimit > 0"
            label="GPU Allocation"
            :used="selectedOrg.facility.gpuUsed"
            :total="selectedOrg.facility.gpuLimit"
            unit=" GPU"
            tone="amber"
          />
        </div>
        <div v-else class="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-500">
          This organization does not yet have an approved credit facility.
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="selectedOrg = null"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Close
        </button>
        <router-link
          :to="{ name: 'admin-compute-requests' }"
          class="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600"
        >
          View compute requests
        </router-link>
      </template>
    </AdminModal>
  </div>
</template>
