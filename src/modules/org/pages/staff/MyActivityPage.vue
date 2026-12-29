<script setup lang="ts">
import { watch } from 'vue'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyActivityStore, type ActivityCategory } from '@/modules/org/store/myActivityStore'
import ResourcePageHeader from '@/modules/org/components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import ActivityTable from
 '@/modules/org/components/my_activity/ActivityTable.vue'

const orgStore = useOrgStore()
const store = useMyActivityStore()
const count = (category: ActivityCategory) => store.activities.filter((a) => a.category === category).length

function load() {
  if (orgStore.activeOrg?.id) store.fetchActivity(orgStore.activeOrg.id)
}

watch(
  () => orgStore.activeOrg?.id,
  () => {
    store.reset()
    load()
  },
  { immediate: true },
)
</script>

<template>
  <div class="space-y-6 pb-10">
    <ResourcePageHeader eyebrow="Collaboration" title="My activity" description="Actions and changes associated with your account and resources in this workspace.">
      <template #actions>
        <button type="button" :disabled="store.loading" class="border border-[#EAEDED] bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#232F3E] disabled:opacity-50" @click="load">Refresh</button>
      </template>
    </ResourcePageHeader>

    <div class="grid grid-cols-2 gap-4 lg:grid-cols-5">
      <ResourceSummaryCard highlight label="Total activity" :value="store.activities.length" detail="Recorded events" />
      <ResourceSummaryCard label="Resources" :value="count('resource')" detail="Resource events" />
      <ResourceSummaryCard label="Requests" :value="count('request')" detail="Request events" />
      <ResourceSummaryCard label="Access" :value="count('access')" detail="Access events" />
      <ResourceSummaryCard label="Account" :value="count('account')" detail="Account events" />
    </div>

    <div v-if="store.error" role="alert" class="flex justify-between gap-3 border border-[#DC2626] bg-white p-4 text-xs font-bold text-[#DC2626]">
      <span>{{ store.error }}</span>
      <button type="button" class="uppercase underline" @click="load">Try again</button>
    </div>

    <p v-if="store.loading && !store.activities.length" class="border border-[#EAEDED] bg-white p-10 text-center text-xs text-[#879196]">Loading your activity…</p>

    <ActivityTable v-else-if="store.activities.length" :key="orgStore.activeOrg?.id" :activities="store.activities" />

    <div v-else-if="!store.error" class="border border-[#EAEDED] bg-white px-6 py-12 text-center">
      <h3 class="text-xs font-bold uppercase tracking-[0.15em] text-[#232F3E]">No activity yet</h3>
      <p class="mx-auto mt-2 max-w-sm text-xs font-medium text-[#545B64]">Changes to your resources, requests and account will show up here.</p>
    </div>

    <p class="text-[11px] text-[#879196]">
      This page shows activity associated with your account. Organization-wide administrative and security audit records are managed separately.
    </p>
  </div>
</template>