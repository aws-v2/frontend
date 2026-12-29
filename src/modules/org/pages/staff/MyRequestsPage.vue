<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyRequestsStore, type NewRequest, type RequestStatus } from '@/modules/org/store/myRequestsStore'
import ResourcePageHeader from '@/modules/org/components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import RequestForm from '@/modules/org/components/resource_req/RequestForm.vue'
import RequestTable from '@/modules/org/components/resource_req/RequestTable.vue'
import RequestDrawer from '@/modules/org/components/resource_req/RequestDrawer.vue'

const orgStore = useOrgStore()
const store = useMyRequestsStore()

const showForm = ref(false)
const formError = ref('')
const cancelError = ref('')
const success = ref('')
const selectedId = ref<string | null>(null)
const selected = computed(() => store.requests.find((r) => r.id === selectedId.value) ?? null)
const count = (status: RequestStatus) => store.requests.filter((r) => r.status === status).length

function load() {
  if (orgStore.activeOrg?.id) store.fetchRequests(orgStore.activeOrg.id)
}

watch(
  () => orgStore.activeOrg?.id,
  (id) => {
    showForm.value = false
    selectedId.value = null
    success.value = ''
    if (id) load()
    else store.reset()
  },
  { immediate: true },
)

function openForm() {
  formError.value = ''
  success.value = ''
  showForm.value = true
}

function select(id: string) {
  cancelError.value = ''
  selectedId.value = id
}

async function submit(payload: NewRequest) {
  const orgId = orgStore.activeOrg?.id
  formError.value = ''
  if (!orgId) {
    formError.value = 'Select a workspace before submitting a request.'
    return
  }
  try {
    await store.submitRequest(orgId, payload)
    showForm.value = false
    success.value = 'Your resource request has been submitted.'
  } catch {
    formError.value = store.error || 'Unable to submit your request.'
  }
}

async function cancel(id: string) {
  cancelError.value = ''
  try {
    await store.cancelRequest(id)
  } catch (e) {
    cancelError.value = e instanceof Error ? e.message : 'Unable to cancel this request.'
  }
}

const primary = 'bg-[#FF9900] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white'
</script>

<template>
  <div class="space-y-6 pb-10">
    <ResourcePageHeader eyebrow="Collaboration" title="Resource requests" description="Request more infrastructure and follow its review from your workspace.">
      <template #actions>
        <button type="button" :class="primary" @click="openForm">New request</button>
      </template>
    </ResourcePageHeader>

    <p v-if="success" role="status" class="border border-[#059669] bg-white p-4 text-xs font-bold text-[#059669]">{{ success }}</p>

    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ResourceSummaryCard highlight label="Total requests" :value="store.requests.length" detail="Submitted by you" />
      <ResourceSummaryCard label="Pending" :value="count('pending')" detail="Awaiting review" />
      <ResourceSummaryCard label="Under review" :value="count('under_review')" detail="Being assessed" />
      <ResourceSummaryCard success label="Approved" :value="count('approved')" detail="Approved requests" />
    </div>

    <RequestForm v-if="showForm" :submitting="store.submitting" :error="formError" @submit="submit" @close="showForm = false" />

    <p v-if="store.loading" class="border border-[#EAEDED] bg-white p-10 text-center text-xs text-[#879196]">Loading your requests…</p>

    <div v-else-if="store.error && !store.requests.length && !showForm" role="alert" class="border border-[#EAEDED] bg-white p-10 text-center text-xs text-[#DC2626]">
      <p class="font-bold">{{ store.error }}</p>
      <button type="button" class="mt-3 font-bold uppercase underline" @click="load">Try again</button>
    </div>

    <div v-else-if="!store.requests.length" class="border border-[#EAEDED] bg-white px-6 py-12 text-center">
      <h3 class="text-xs font-bold uppercase tracking-[0.15em] text-[#232F3E]">No requests yet</h3>
      <p class="mx-auto mt-2 max-w-sm text-xs font-medium text-[#545B64]">Requests you submit will show up here with their review status.</p>
      <button type="button" class="mt-5" :class="primary" @click="openForm">New request</button>
    </div>

    <RequestTable v-else :requests="store.requests" @select="select" />

    <p class="text-[11px] text-[#879196]">Approval does not necessarily mean the resource has already been provisioned.</p>

    <RequestDrawer :request="selected" :error="cancelError" @close="selectedId = null" @cancel="cancel" />
  </div>
</template>