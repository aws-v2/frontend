
<script setup lang="ts">
import { computed, watch } from 'vue'

import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyFunctionsStore } from '@/modules/org/store/myFunctionsStore'


import ResourcePageHeader from '../../components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '../../components/staff_account/ResourceSummaryCard.vue'

// import ResourcePageHeader from '@/modules/org/components/staff_account/ResourcePageHeader.vue'
// import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import ResourceStatusBadge from '../../components/staff_account/ResourceStatusBadge.vue'

const orgStore = useOrgStore()
const functionsStore = useMyFunctionsStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)

watch(
  activeOrgId,
  (organizationId) => {
    if (organizationId) {
      functionsStore.fetchFunctions(organizationId)
    } else {
      functionsStore.reset()
    }
  },
  { immediate: true },
)

function formatDate(date?: string) {
  if (!date) return 'Never'

  return new Date(date).toLocaleString()
}
</script>

<template>
  <div class="space-y-6">
    <ResourcePageHeader
      title="My Functions"
      description="View your deployed serverless functions, runtime configuration and invocation activity."
      eyebrow="FUNCTIONS"
    />

    <!-- Summary -->
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ResourceSummaryCard
        label="Functions"
        :value="functionsStore.functions.length"
        detail="Assigned to you"
      />

      <ResourceSummaryCard
        label="Active"
        :value="functionsStore.activeFunctions.length"
        detail="Available functions"
      />

      <ResourceSummaryCard
        label="Invocations"
        :value="functionsStore.totalInvocations.toLocaleString()"
        detail="Last 30 days"
      />

      <ResourceSummaryCard
        label="Runtimes"
        :value="functionsStore.runtimes.length"
        detail="Runtime types"
      />
    </div>

    <!-- Error -->
    <div
      v-if="functionsStore.error"
      class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {{ functionsStore.error }}
    </div>

    <!-- Loading -->
    <div
      v-if="functionsStore.loading"
      class="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500"
    >
      Loading your functions...
    </div>

    <!-- Empty -->
    <div
      v-else-if="!functionsStore.functions.length"
      class="rounded-xl border border-gray-200 bg-white p-10 text-center"
    >
      <h3 class="font-semibold text-gray-900">
        No functions assigned
      </h3>

      <p class="mt-2 text-sm text-gray-500">
        You currently don't have any serverless functions assigned to you.
      </p>
    </div>

    <!-- Function list -->
    <div v-else class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="font-semibold text-gray-900">
          Your functions
        </h2>

        <span class="text-xs text-gray-500">
          {{ functionsStore.functions.length }} functions
        </span>
      </div>

      <div
        v-for="fn in functionsStore.functions"
        :key="fn.id"
        class="rounded-xl border border-gray-200 bg-white p-5"
      >
        <!-- Header -->
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <h3 class="font-semibold text-gray-900">
                {{ fn.name }}
              </h3>

              <ResourceStatusBadge :status="fn.status" />
            </div>

            <p class="mt-1 text-xs text-gray-500">
              {{ fn.id }} · {{ fn.version }}
            </p>
          </div>

          <span class="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700">
            {{ fn.runtime }}
          </span>
        </div>

        <!-- Configuration -->
        <div class="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-4">
          <div>
            <p class="text-xs text-gray-500">Handler</p>
            <p class="mt-1 break-all text-sm font-medium text-gray-900">
              {{ fn.handler }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Memory</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ fn.memoryMb }} MB
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Timeout</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ fn.timeoutSeconds }} seconds
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Invocations</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ fn.invocations30d.toLocaleString() }}
            </p>
          </div>
        </div>

        <!-- Activity -->
        <div class="mt-4 flex flex-wrap justify-between gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
          <span>
            Last invoked:
            <strong class="font-medium text-gray-700">
              {{ formatDate(fn.lastInvokedAt) }}
            </strong>
          </span>

          <span>
            Created:
            <strong class="font-medium text-gray-700">
              {{ new Date(fn.createdAt).toLocaleDateString() }}
            </strong>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
