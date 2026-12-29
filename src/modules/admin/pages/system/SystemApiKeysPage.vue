<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  AlertCircle,
  Copy,
  Eye,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatusBadge from '../../components/AdminStatusBadge.vue'
import AdminEmptyState from '../../components/AdminEmptyState.vue'
import AdminModal from '../../components/AdminModal.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'

import {
  AVAILABLE_SYSTEM_SCOPES,
  useSystemApiKeysStore,
  type ApiKeyStatus,
  type SystemApiKeyRecord,
} from '../../store/systemApiKeysStore'

const store = useSystemApiKeysStore()

const createOpen = ref(false)
const createError = ref<string | null>(null)
const form = reactive({
  name: '',
  service: '',
  purpose: '',
  scopes: [] as string[],
  expiresInDays: 90 as number | null,
})

const selectedKey = ref<SystemApiKeyRecord | null>(null)

const revokeTarget = ref<SystemApiKeyRecord | null>(null)
const revokeReason = ref('')
const revokeError = ref<string | null>(null)

const copiedSecret = ref(false)

onMounted(() => {
  if (!store.keys.length) {
    store.fetchKeys()
  }
})

const hasActiveFilters = computed(
  () => Boolean(store.searchQuery.trim()) || store.statusFilter !== 'ALL'
)

function statusTone(status: ApiKeyStatus): 'green' | 'amber' | 'red' {
  if (status === 'ACTIVE') return 'green'
  if (status === 'EXPIRED') return 'amber'
  return 'red'
}

function formatDate(value: string | null | undefined) {
  if (!value) return 'Never'
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return 'Never'
  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function openCreateModal() {
  createError.value = null
  form.name = ''
  form.service = ''
  form.purpose = ''
  form.scopes = ['telemetry:write']
  form.expiresInDays = 90
  createOpen.value = true
}

function toggleScope(scopeKey: string) {
  const idx = form.scopes.indexOf(scopeKey)
  if (idx >= 0) form.scopes.splice(idx, 1)
  else form.scopes.push(scopeKey)
}

async function submitCreate() {
  createError.value = null
  const result = await store.createKey({
    name: form.name,
    service: form.service,
    purpose: form.purpose,
    scopes: [...form.scopes],
    expiresInDays: form.expiresInDays,
  })

  if (!result.ok) {
    createError.value = result.error || 'Failed to create system API key.'
    return
  }

  createOpen.value = false
}

function openRevokeModal(key: SystemApiKeyRecord) {
  revokeTarget.value = key
  revokeReason.value = ''
  revokeError.value = null
}

async function submitRevoke() {
  if (!revokeTarget.value) return
  revokeError.value = null
  const result = await store.revokeKey(revokeTarget.value.id, revokeReason.value)
  if (!result.ok) {
    revokeError.value = result.error || 'Failed to revoke API key.'
    return
  }
  revokeTarget.value = null
}

async function copySecret() {
  if (!store.oneTimeSecret) return
  await navigator.clipboard.writeText(store.oneTimeSecret.secret)
  copiedSecret.value = true
  setTimeout(() => {
    copiedSecret.value = false
  }, 2000)
}

function dismissOneTimeSecret() {
  store.clearOneTimeSecret()
  copiedSecret.value = false
}
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="System / Security"
      title="System API Keys"
      description="Inspect and govern credentials used by internal Serwin services, host agents and trusted integrations."
      :badge="store.dataSource === 'live' ? 'Live API' : 'Mock inventory'"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="store.fetchKeys()"
            :disabled="store.loading"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
            Refresh
          </button>

          <button
            type="button"
            @click="openCreateModal"
            class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-600"
          >
            <Plus class="h-3.5 w-3.5" />
            Create API key
          </button>
        </div>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Backend credential API is not connected"
      description="Records below are masked mock metadata only. Creating or revoking a key will explicitly report an error rather than inventing fake secrets or silently simulating success."
      endpoint="POST /api/v1/admin/system/api-keys"
    />

    <!-- Stats -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Total keys"
        :value="store.stats.total"
        description="System credentials in inventory"
        icon="K"
        accent="blue"
      />
      <AdminStatCard
        label="Active keys"
        :value="store.stats.active"
        description="Currently valid service credentials"
        icon="✓"
        accent="green"
      />
      <AdminStatCard
        label="Expired keys"
        :value="store.stats.expired"
        description="Credentials requiring rotation"
        icon="!"
        accent="amber"
      />
      <AdminStatCard
        label="Revoked keys"
        :value="store.stats.revoked"
        description="Permanently invalidated credentials"
        icon="×"
        accent="red"
      />
    </section>

    <!-- Filters -->
    <section class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative flex-1 sm:max-w-md">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="store.searchQuery"
          type="text"
          placeholder="Search by key name, identifier, or service..."
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="store.statusFilter"
          class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-blue-400 focus:outline-none"
        >
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="EXPIRED">Expired</option>
          <option value="REVOKED">Revoked</option>
        </select>

        <button
          v-if="hasActiveFilters"
          type="button"
          @click="store.clearFilters"
          class="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-800"
        >
          Clear
        </button>
      </div>
    </section>

    <!-- Table -->
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div v-if="store.loading" class="p-6">
        <AdminEmptyState state="loading" title="Loading API key inventory..." />
      </div>

      <div v-else-if="store.error" class="p-6">
        <AdminEmptyState
          state="error"
          title="Unable to load system API keys"
          :description="store.error"
          action-label="Retry"
          @action="store.fetchKeys()"
        />
      </div>

      <div v-else-if="!store.filteredKeys.length" class="p-6">
        <AdminEmptyState
          title="No matching API keys"
          description="No credentials matched your current search or status filter."
          :action-label="hasActiveFilters ? 'Clear filters' : undefined"
          @action="store.clearFilters"
        />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-100 text-left">
          <thead class="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Key name / Service</th>
              <th class="px-5 py-3.5">Identifier</th>
              <th class="px-5 py-3.5">Created</th>
              <th class="px-5 py-3.5">Expires</th>
              <th class="px-5 py-3.5">Last used</th>
              <th class="px-5 py-3.5">Status</th>
              <th class="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            <tr
              v-for="item in store.filteredKeys"
              :key="item.id"
              class="transition hover:bg-slate-50/80"
            >
              <td class="px-5 py-4">
                <div class="flex items-start gap-2.5">
                  <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <KeyRound class="h-3.5 w-3.5" />
                  </div>
                  <div class="min-w-0">
                    <p class="font-bold text-slate-900">{{ item.name }}</p>
                    <p class="mt-0.5 text-[11px] text-slate-500">{{ item.service }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4">
                <p class="font-mono text-[11px] font-bold text-slate-800">{{ item.keyIdentifier }}</p>
                <p class="mt-0.5 font-mono text-[10px] text-slate-400">{{ item.maskedPrefix }}</p>
              </td>
              <td class="px-5 py-4 text-slate-600">{{ formatDate(item.createdAt) }}</td>
              <td class="px-5 py-4 text-slate-600">
                {{ item.expiresAt ? formatDate(item.expiresAt) : 'No expiry' }}
              </td>
              <td class="px-5 py-4 text-slate-600">{{ formatDateTime(item.lastUsedAt) }}</td>
              <td class="px-5 py-4">
                <AdminStatusBadge :label="item.status" :tone="statusTone(item.status)" />
              </td>
              <td class="px-5 py-4 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    @click="selectedKey = item"
                    class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  >
                    <Eye class="h-3 w-3" />
                    Details
                  </button>
                  <button
                    v-if="item.status === 'ACTIVE'"
                    type="button"
                    @click="openRevokeModal(item)"
                    class="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 class="h-3 w-3" />
                    Revoke
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Security note -->
    <section class="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
      <ShieldAlert class="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
      <div>
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-700">
          Secret Handling Policy
        </h3>
        <p class="mt-1 text-xs leading-relaxed text-slate-500">
          Complete API secrets are never stored in browser state or returned by listing endpoints.
          When connected to the live backend, a newly issued secret is shown exactly once upon creation
          and discarded from memory as soon as the confirmation modal closes.
        </p>
      </div>
    </section>

    <!-- Create modal -->
    <AdminModal
      :open="createOpen"
      title="Create System API Key"
      subtitle="Issue a scoped credential for an internal Serwin service or host agent."
      size="lg"
      @close="createOpen = false"
    >
      <div class="space-y-4">
        <div
          v-if="!store.backendConnected"
          class="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"
        >
          <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <strong>Backend unavailable:</strong> Submitting this form will validate inputs and attempt
            the live guard check. It will NOT generate or display a fake API secret.
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Key name</label>
            <input
              v-model="form.name"
              type="text"
              placeholder="e.g. Host Collector — eu-west-1"
              class="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-800 focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div>
            <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Associated service</label>
            <input
              v-model="form.service"
              type="text"
              placeholder="e.g. Host Telemetry Agent"
              class="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-800 focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Purpose</label>
          <textarea
            v-model="form.purpose"
            rows="2"
            placeholder="Describe what integration will use this key and why."
            class="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-800 focus:border-blue-400 focus:outline-none"
          ></textarea>
        </div>

        <div>
          <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Expiration policy</label>
          <select
            v-model="form.expiresInDays"
            class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 focus:border-blue-400 focus:outline-none sm:w-56"
          >
            <option :value="30">30 days</option>
            <option :value="90">90 days (recommended)</option>
            <option :value="180">180 days</option>
            <option :value="365">1 year</option>
            <option :value="null">No expiration</option>
          </select>
        </div>

        <div>
          <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Permission scopes</label>
          <div class="mt-2 grid gap-2 sm:grid-cols-2">
            <label
              v-for="scope in AVAILABLE_SYSTEM_SCOPES"
              :key="scope.key"
              class="flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition"
              :class="
                form.scopes.includes(scope.key)
                  ? 'border-blue-300 bg-blue-50/60'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              "
            >
              <input
                type="checkbox"
                :checked="form.scopes.includes(scope.key)"
                @change="toggleScope(scope.key)"
                class="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <p class="font-mono text-[11px] font-bold text-slate-900">{{ scope.key }}</p>
                <p class="text-[11px] text-slate-500">{{ scope.description }}</p>
              </div>
            </label>
          </div>
        </div>

        <div
          v-if="createError"
          class="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-800"
        >
          <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <p>{{ createError }}</p>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="createOpen = false"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          @click="submitCreate"
          :disabled="store.mutating"
          class="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {{ store.mutating ? 'Submitting...' : 'Create API key' }}
        </button>
      </template>
    </AdminModal>

    <!-- One-time secret reveal modal (only triggered by real backend responses) -->
    <AdminModal
      :open="Boolean(store.oneTimeSecret)"
      title="Copy New API Secret"
      subtitle="This secret is shown only once and will not be retrievable after you close this dialog."
      size="md"
      @close="dismissOneTimeSecret"
    >
      <div v-if="store.oneTimeSecret" class="space-y-4">
        <div class="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          Store this credential securely in your service secrets manager before closing this window.
        </div>

        <div class="rounded-xl border border-slate-200 bg-slate-900 p-4 text-white">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {{ store.oneTimeSecret.name }} · {{ store.oneTimeSecret.keyIdentifier }}
          </p>
          <div class="mt-2 flex items-center justify-between gap-3">
            <code class="break-all font-mono text-xs text-emerald-300">
              {{ store.oneTimeSecret.secret }}
            </code>
            <button
              type="button"
              @click="copySecret"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20"
            >
              <Copy class="h-3.5 w-3.5" />
              {{ copiedSecret ? 'Copied' : 'Copy' }}
            </button>
          </div>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="dismissOneTimeSecret"
          class="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600"
        >
          I have stored this secret
        </button>
      </template>
    </AdminModal>

    <!-- Details modal -->
    <AdminModal
      :open="Boolean(selectedKey)"
      :title="selectedKey?.name || 'API Key Details'"
      :subtitle="selectedKey?.keyIdentifier"
      size="md"
      @close="selectedKey = null"
    >
      <div v-if="selectedKey" class="space-y-4 text-xs">
        <div class="flex items-center justify-between">
          <span class="text-slate-500">Status</span>
          <AdminStatusBadge :label="selectedKey.status" :tone="statusTone(selectedKey.status)" />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-slate-500">Masked secret</span>
          <span class="font-mono font-bold text-slate-800">{{ selectedKey.maskedPrefix }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-slate-500">Service</span>
          <span class="font-bold text-slate-800">{{ selectedKey.service }}</span>
        </div>
        <div>
          <p class="text-slate-500">Purpose</p>
          <p class="mt-1 rounded-xl bg-slate-50 p-3 leading-relaxed text-slate-700">
            {{ selectedKey.purpose }}
          </p>
        </div>
        <div>
          <p class="text-slate-500">Scopes</p>
          <div class="mt-1.5 flex flex-wrap gap-1.5">
            <span
              v-for="scope in selectedKey.scopes"
              :key="scope"
              class="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-[10px] font-bold text-blue-700"
            >
              {{ scope }}
            </span>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <div>
            <p class="text-[10px] uppercase text-slate-400">Created</p>
            <p class="mt-0.5 font-bold text-slate-800">{{ formatDateTime(selectedKey.createdAt) }}</p>
          </div>
          <div>
            <p class="text-[10px] uppercase text-slate-400">Last used</p>
            <p class="mt-0.5 font-bold text-slate-800">{{ formatDateTime(selectedKey.lastUsedAt) }}</p>
          </div>
          <div>
            <p class="text-[10px] uppercase text-slate-400">Expires</p>
            <p class="mt-0.5 font-bold text-slate-800">
              {{ selectedKey.expiresAt ? formatDate(selectedKey.expiresAt) : 'Never' }}
            </p>
          </div>
          <div>
            <p class="text-[10px] uppercase text-slate-400">Created by</p>
            <p class="mt-0.5 font-bold text-slate-800">{{ selectedKey.createdBy }}</p>
          </div>
        </div>
        <div
          v-if="selectedKey.revokedAt"
          class="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-800"
        >
          <p class="font-bold">Revoked {{ formatDateTime(selectedKey.revokedAt) }}</p>
          <p class="mt-0.5">{{ selectedKey.revokedReason || 'No reason recorded.' }}</p>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="selectedKey = null"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Close
        </button>
      </template>
    </AdminModal>

    <!-- Revoke modal -->
    <AdminModal
      :open="Boolean(revokeTarget)"
      title="Revoke System API Key"
      :subtitle="revokeTarget ? `${revokeTarget.name} (${revokeTarget.keyIdentifier})` : ''"
      size="md"
      @close="revokeTarget = null"
    >
      <div v-if="revokeTarget" class="space-y-4">
        <p class="text-xs leading-relaxed text-slate-600">
          Revoking a system API key immediately invalidates any service or host agent using it.
          Provide an audit reason below.
        </p>

        <div>
          <label class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Revocation reason
          </label>
          <textarea
            v-model="revokeReason"
            rows="3"
            placeholder="e.g. Scheduled rotation or suspected exposure..."
            class="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-800 focus:border-rose-400 focus:outline-none"
          ></textarea>
        </div>

        <div
          v-if="revokeError"
          class="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-800"
        >
          <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <p>{{ revokeError }}</p>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          @click="revokeTarget = null"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          @click="submitRevoke"
          :disabled="store.mutating"
          class="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
        >
          {{ store.mutating ? 'Submitting...' : 'Confirm revoke' }}
        </button>
      </template>
    </AdminModal>
  </div>
</template>
