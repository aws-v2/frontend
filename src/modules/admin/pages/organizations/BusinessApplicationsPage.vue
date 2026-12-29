<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { CheckCircle2, Clock, Eye, FileText, RefreshCw, Search, XCircle } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'
import AdminEmptyState from '../../components/AdminEmptyState.vue'
import AdminModal from '../../components/AdminModal.vue'

import {
  useOrganizationAdminStore,
  type ApplicationStatus,
  type BusinessApplicationRecord,
  type ComplianceCheck,
} from '../../store/organizationAdminStore'

const store = useOrganizationAdminStore()

const searchQuery = ref('')
const statusTab = ref<'ALL' | 'OPEN' | ApplicationStatus>('ALL')
const selectedAppId = ref<string | null>(null)
const decisionNote = ref('')

onMounted(() => {
  if (!store.applications.length) {
    store.fetchAll()
  }
})

const selectedApp = computed(
  () => store.applications.find((a) => a.id === selectedAppId.value) ?? null
)

const filteredApps = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.applications.filter((a) => {
    const matchesStatus =
      statusTab.value === 'ALL'
        ? true
        : statusTab.value === 'OPEN'
          ? a.status === 'PENDING' || a.status === 'UNDER_REVIEW'
          : a.status === statusTab.value
    const matchesSearch =
      !q ||
      a.companyName.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q) ||
      a.applicantEmail.toLowerCase().includes(q) ||
      a.industry.toLowerCase().includes(q) ||
      a.country.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })
})

function statusTone(status: ApplicationStatus): 'green' | 'amber' | 'red' | 'blue' {
  if (status === 'APPROVED') return 'green'
  if (status === 'REJECTED') return 'red'
  if (status === 'UNDER_REVIEW') return 'blue'
  return 'amber'
}

function compliancePassedCount(app: BusinessApplicationRecord) {
  return app.complianceChecks.filter((c) => c.status === 'PASSED').length
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function openReview(app: BusinessApplicationRecord) {
  selectedAppId.value = app.id
  decisionNote.value = ''
}

function cycleCompliance(check: ComplianceCheck) {
  if (!selectedApp.value) return
  const next: ComplianceCheck['status'] =
    check.status === 'PENDING' ? 'PASSED' : check.status === 'PASSED' ? 'FAILED' : 'PENDING'
  store.toggleComplianceCheckLocal(selectedApp.value.id, check.key, next)
}

function applyDecision(status: ApplicationStatus) {
  if (!selectedApp.value) return
  store.updateApplicationStatusLocal(selectedApp.value.id, status, decisionNote.value)
  decisionNote.value = ''
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="Organizations / Onboarding"
      title="Business Applications"
      description="Review new organizations applying for Serwin workspaces and infrastructure credit facilities, including KYB checks and documents."
      badge="Application Queue"
    >
      <template #actions>
        <button
          type="button"
          @click="store.fetchAll()"
          :disabled="store.loading"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
          Refresh
        </button>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Local preview review queue"
      description="Applications, documents and compliance checks are mock records. Decisions taken in this modal update local preview state only and do NOT provision real organizations, credits or emails."
      endpoint="GET /api/v1/admin/organizations/applications"
    />

    <!-- Stats -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Pending / Reviewing"
        :value="store.applicationStats.pending"
        description="Applications awaiting decision"
        icon="…"
        accent="amber"
      />
      <AdminStatCard
        label="Info requested"
        :value="store.applicationStats.infoRequested"
        description="Awaiting updated documents"
        icon="?"
        accent="blue"
      />
      <AdminStatCard
        label="Approved"
        :value="store.applicationStats.approved"
        description="Onboarded business accounts"
        icon="✓"
        accent="green"
      />
      <AdminStatCard
        label="Rejected"
        :value="store.applicationStats.rejected"
        description="Declined submissions"
        icon="×"
        accent="red"
      />
    </section>

    <!-- Tabs & search -->
    <section class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="tab in [
            { value: 'ALL', label: 'All' },
            { value: 'OPEN', label: 'Needs review' },
            { value: 'INFO_REQUESTED', label: 'Info requested' },
            { value: 'APPROVED', label: 'Approved' },
            { value: 'REJECTED', label: 'Rejected' },
          ]"
          :key="tab.value"
          type="button"
          @click="statusTab = tab.value as typeof statusTab"
          class="rounded-lg px-3 py-2 text-xs font-bold transition"
          :class="
            statusTab === tab.value
              ? 'bg-slate-900 text-white'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
          "
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="relative lg:w-72">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search company, ID or email..."
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none"
        />
      </div>
    </section>

    <!-- Applications table -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div v-if="store.loading" class="p-6">
        <AdminEmptyState state="loading" title="Loading business applications..." />
      </div>

      <div v-else-if="!filteredApps.length" class="p-6">
        <AdminEmptyState
          title="No applications matched"
          description="No business applications matched the active filters."
        />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-100 text-left">
          <thead class="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Application / Company</th>
              <th class="px-5 py-3.5">Applicant</th>
              <th class="px-5 py-3.5">Requested Credit</th>
              <th class="px-5 py-3.5">Compliance</th>
              <th class="px-5 py-3.5">Submitted</th>
              <th class="px-5 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Review</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            <tr
              v-for="app in filteredApps"
              :key="app.id"
              class="cursor-pointer transition hover:bg-slate-50"
              @click="openReview(app)"
            >
              <td class="px-5 py-4">
                <p class="font-mono text-[10px] font-bold text-slate-400">{{ app.id }}</p>
                <p class="mt-0.5 font-extrabold text-slate-900">{{ app.companyName }}</p>
                <p class="text-[11px] text-slate-500">{{ app.industry }} · {{ app.country }}</p>
              </td>
              <td class="px-5 py-4">
                <p class="font-semibold text-slate-800">{{ app.applicantName }}</p>
                <p class="text-[11px] text-slate-500">{{ app.applicantEmail }}</p>
              </td>
              <td class="px-5 py-4">
                <p class="font-black text-slate-900">${{ app.requestedCreditUsd.toLocaleString() }}</p>
                <p class="text-[10px] text-slate-500">
                  {{ app.requestedResources.vcpu }} vCPU · {{ app.requestedResources.memoryGb }} GB · {{ app.requestedResources.gpuCount }} GPU
                </p>
              </td>
              <td class="px-5 py-4">
                <span class="font-bold text-slate-800">
                  {{ compliancePassedCount(app) }} / {{ app.complianceChecks.length }} passed
                </span>
                <p class="text-[10px] text-slate-400">{{ app.documents.length }} documents</p>
              </td>
              <td class="px-5 py-4 text-slate-600">{{ formatDate(app.submittedAt) }}</td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="app.status.replace('_', ' ')" :tone="statusTone(app.status)" />
              </td>
              <td class="px-5 py-4 text-right">
                <button
                  type="button"
                  @click.stop="openReview(app)"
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
      :open="Boolean(selectedApp)"
      :title="selectedApp?.companyName || 'Review Application'"
      :subtitle="selectedApp ? `${selectedApp.id} · Reg #${selectedApp.registrationNumber} · ${selectedApp.country}` : ''"
      size="xl"
      @close="selectedAppId = null"
    >
      <div v-if="selectedApp" class="space-y-5 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <AdminStatusBadge
            :label="selectedApp.status.replace('_', ' ')"
            :tone="statusTone(selectedApp.status)"
          />
          <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
            {{ selectedApp.industry }}
          </span>
          <span class="text-[11px] text-slate-500">
            Submitted {{ formatDate(selectedApp.submittedAt) }}
          </span>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <p class="text-[10px] font-bold uppercase text-slate-400">Applicant & Founder</p>
            <p class="mt-1 font-bold text-slate-900">{{ selectedApp.applicantName }}</p>
            <p class="text-slate-600">{{ selectedApp.applicantRole }}</p>
            <p class="mt-0.5 text-slate-500">{{ selectedApp.applicantEmail }}</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <p class="text-[10px] font-bold uppercase text-slate-400">Requested Credit & Allocation</p>
            <p class="mt-1 text-lg font-black text-slate-900">
              ${{ selectedApp.requestedCreditUsd.toLocaleString() }}
            </p>
            <p class="text-slate-600">
              {{ selectedApp.requestedResources.vcpu }} vCPU · {{ selectedApp.requestedResources.memoryGb }} GB RAM · {{ selectedApp.requestedResources.storageTb }} TB · {{ selectedApp.requestedResources.gpuCount }} GPU
            </p>
          </div>
        </div>

        <div class="rounded-xl bg-slate-50 p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Use Case Summary</p>
          <p class="mt-1 leading-relaxed text-slate-700">{{ selectedApp.useCaseSummary }}</p>
          <p class="mt-2 text-[11px] text-slate-500">
            <strong>Expected workload:</strong> {{ selectedApp.expectedMonthlyWorkload }}
          </p>
        </div>

        <!-- Compliance checks & Documents -->
        <div class="grid gap-4 lg:grid-cols-2">
          <div class="rounded-xl border border-slate-200 p-4">
            <div class="mb-3 flex items-center justify-between">
              <h4 class="font-extrabold text-slate-900">Compliance Checks</h4>
              <span class="text-[10px] text-slate-400">Click to cycle (preview)</span>
            </div>
            <div class="space-y-2">
              <button
                v-for="chk in selectedApp.complianceChecks"
                :key="chk.key"
                type="button"
                @click="cycleCompliance(chk)"
                class="flex w-full items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-left transition hover:border-blue-200"
              >
                <div class="flex items-start gap-2">
                  <CheckCircle2 v-if="chk.status === 'PASSED'" class="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <XCircle v-else-if="chk.status === 'FAILED'" class="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <Clock v-else class="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <p class="font-semibold text-slate-800">{{ chk.label }}</p>
                    <p v-if="chk.note" class="text-[10px] text-slate-500">{{ chk.note }}</p>
                  </div>
                </div>
                <AdminStatusBadge
                  :label="chk.status"
                  :tone="chk.status === 'PASSED' ? 'green' : chk.status === 'FAILED' ? 'red' : 'amber'"
                  :dot="false"
                />
              </button>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 p-4">
            <h4 class="mb-3 font-extrabold text-slate-900">Submitted Documents</h4>
            <div v-if="selectedApp.documents.length" class="space-y-2">
              <div
                v-for="doc in selectedApp.documents"
                :key="doc.id"
                class="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <FileText class="h-4 w-4 shrink-0 text-blue-600" />
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-slate-800">{{ doc.name }}</p>
                    <p class="text-[10px] text-slate-400">{{ doc.type }} · {{ doc.sizeKb }} KB</p>
                  </div>
                </div>
                <AdminStatusBadge
                  :label="doc.verified ? 'Verified' : 'Unverified'"
                  :tone="doc.verified ? 'green' : 'amber'"
                  :dot="false"
                />
              </div>
            </div>
            <p v-else class="rounded-lg bg-slate-50 p-4 text-center text-slate-400">
              No supporting documents uploaded.
            </p>
          </div>
        </div>

        <!-- Decision panel -->
        <div class="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-extrabold text-slate-900">Reviewer Decision (Local Preview Only)</h4>
            <span class="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              Not persisted to backend
            </span>
          </div>
          <textarea
            v-model="decisionNote"
            rows="2"
            placeholder="Add decision rationale, compliance feedback or requested documents..."
            class="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-400 focus:outline-none"
          ></textarea>
          <div class="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              @click="applyDecision('APPROVED')"
              class="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Approve application
            </button>
            <button
              type="button"
              @click="applyDecision('INFO_REQUESTED')"
              class="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
            >
              Request more info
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

        <!-- Notes history -->
        <div v-if="selectedApp.reviewerNotes.length">
          <h4 class="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Reviewer Activity Log
          </h4>
          <div class="space-y-2">
            <div
              v-for="rn in selectedApp.reviewerNotes"
              :key="rn.id"
              class="rounded-xl border border-slate-100 bg-slate-50 p-3"
            >
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-800">{{ rn.author }} · {{ rn.action }}</span>
                <span class="text-[10px] text-slate-400">{{ formatDate(rn.createdAt) }}</span>
              </div>
              <p class="mt-1 text-slate-600">{{ rn.note }}</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="selectedAppId = null"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Close
        </button>
      </template>
    </AdminModal>
  </div>
</template>
