<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyAiMlStore } from '@/modules/org/store/myAiMlStore'
import ResourcePageHeader from '../../components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '../../components/staff_account/ResourceSummaryCard.vue'
import AllocationTile from '../../components/AIML/AllocationTile.vue'
import WorkloadTable from '../../components/AIML/WorkloadTable.vue'
import WorkloadDrawer from '../../components/AIML/WorkloadDrawer.vue'

// TODO: confirm these routes
const REQUESTS_PATH = '/org/requests'
const ACCESS_PATH = '/org/access'

const router = useRouter()
const orgStore = useOrgStore()
const store = useMyAiMlStore()
const selectedId = ref<string | null>(null)
const selected = computed(() => store.workloads.find((w) => w.id === selectedId.value) ?? null)

function load() {
  if (orgStore.activeOrg?.id) store.fetchWorkloads(orgStore.activeOrg.id)
}

watch(
  () => orgStore.activeOrg?.id,
  () => {
    selectedId.value = null
    store.reset()
    load()
  },
  { immediate: true },
)

const vcpus = computed(() => store.running.reduce((sum, w) => sum + w.vcpu, 0))
const gpuCount = computed(() => store.workloads.filter((w) => w.gpu > 0).length)
const stopped = computed(() => store.workloads.filter((w) => w.status === 'stopped').length)
const primary = 'bg-[#FF9900] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white hover:bg-[#FF9900]/90'
</script>

<template>
  <div class="space-y-6">
    <ResourcePageHeader eyebrow="My infrastructure" title="AI & ML" description="AI and machine learning workloads you created or that were assigned to you.">
      <template #actions>
        <button type="button" :class="primary" @click="router.push(REQUESTS_PATH)">Request a workload</button>
      </template>
    </ResourcePageHeader>

    <div v-if="store.error" role="alert" class="flex justify-between gap-3 border border-[#DC2626] bg-white p-4 text-xs text-[#DC2626]">
      <span>{{ store.error }}</span>
      <button type="button" class="font-bold uppercase" @click="load">Try again</button>
    </div>

    <div v-if="store.loading" class="h-64 animate-pulse border border-[#EAEDED] bg-white" aria-busy="true" />

    <template v-else-if="!store.error">
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <ResourceSummaryCard highlight label="My workloads" :value="store.workloads.length" :detail="`${stopped} stopped`" />
        <ResourceSummaryCard success label="Running" :value="store.running.length" detail="Using your allocation right now" />
        <ResourceSummaryCard label="vCPUs running" :value="vcpus" detail="Across running workloads" />
        <ResourceSummaryCard label="GPU workloads" :value="gpuCount" detail="With a graphics card attached" />
      </div>

      <section>
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-[10px] font-bold uppercase tracking-[0.15em] text-[#232F3E]">My AI &amp; ML allocation</h2>
            <p class="mt-1 text-[11px] font-medium text-[#879196]">What you can run, and how much you have used.</p>
          </div>
          <RouterLink :to="ACCESS_PATH" class="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF9900]">View my access →</RouterLink>
        </div>
        <div v-if="store.allocation?.length" class="mt-3 grid gap-4 sm:grid-cols-3">
          <AllocationTile v-for="item in store.allocation" :key="item.id" :item="item" />
        </div>
        <p v-else class="mt-3 border border-dashed border-[#879196]/40 p-6 text-center text-xs font-medium text-[#545B64]">
          You don't have an AI &amp; ML allocation yet. Ask your admin to assign you one.
        </p>
      </section>

      <WorkloadTable v-if="store.workloads.length" :key="orgStore.activeOrg?.id" :workloads="store.workloads" @select="selectedId = $event" />

      <div v-else class="border border-[#EAEDED] bg-white px-6 py-12 text-center">
        <h3 class="text-xs font-bold uppercase tracking-[0.15em] text-[#232F3E]">No AI workloads yet</h3>
        <p class="mx-auto mt-2 max-w-sm text-xs font-medium text-[#545B64]">
          Workloads you create, or that your admin assigns to you, will show up here. You can ask for one now.
        </p>
        <button type="button" class="mt-5" :class="primary" @click="router.push(REQUESTS_PATH)">Request a workload</button>
      </div>
    </template>

    <WorkloadDrawer :workload="selected" @close="selectedId = null" />
  </div>
</template>