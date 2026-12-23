
<script setup lang="ts">
import { computed, watch } from 'vue'

import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyAiMlStore } from '@/modules/org/store/myAiMlStore'

import ResourcePageHeader from '@/modules/org/components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import ResourceStatusBadge from '@/modules/org/components/staff_account/ResourceStatusBadge.vue'

const orgStore = useOrgStore()
const aiMlStore = useMyAiMlStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)

watch(
  activeOrgId,
  (organizationId) => {
    if (organizationId) {
      aiMlStore.fetchWorkloads(organizationId)
    } else {
      aiMlStore.reset()
    }
  },
  { immediate: true },
)

function workloadTypeLabel(type: string) {
  const labels: Record<string, string> = {
    training: 'Training job',
    inference: 'Inference',
    endpoint: 'Model endpoint',
  }

  return labels[type] ?? type
}

function formatDate(date?: string) {
  if (!date) return 'Not available'

  return new Date(date).toLocaleString()
}
</script>

<template>
  <div class="space-y-6">
    <ResourcePageHeader
      title="My AI & ML"
      description="View your assigned model training jobs, inference workloads and deployed model endpoints."
      eyebrow="AI & MACHINE LEARNING"
    />

    <!-- Summary -->
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ResourceSummaryCard
        label="Workloads"
        :value="aiMlStore.workloads.length"
        detail="Assigned to you"
      />

      <ResourceSummaryCard
        label="Training jobs"
        :value="aiMlStore.trainingJobs.length"
        detail="Training workloads"
      />

      <ResourceSummaryCard
        label="Endpoints"
        :value="aiMlStore.endpoints.length"
        detail="Model deployments"
      />

      <ResourceSummaryCard
        label="Training hours"
        :value="aiMlStore.totalTrainingHours.toFixed(1)"
        detail="Recorded in mock data"
      />
    </div>

    <!-- Error -->
    <div
      v-if="aiMlStore.error"
      class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {{ aiMlStore.error }}
    </div>

    <!-- Loading -->
    <div
      v-if="aiMlStore.loading"
      class="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500"
    >
      Loading your AI and ML workloads...
    </div>

    <!-- Empty -->
    <div
      v-else-if="!aiMlStore.workloads.length"
      class="rounded-xl border border-gray-200 bg-white p-10 text-center"
    >
      <h3 class="font-semibold text-gray-900">
        No AI workloads assigned
      </h3>

      <p class="mt-2 text-sm text-gray-500">
        You currently don't have any AI or ML workloads assigned to you.
      </p>
    </div>

    <!-- Workload list -->
    <div v-else class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="font-semibold text-gray-900">
          Your workloads
        </h2>

        <span class="text-xs text-gray-500">
          {{ aiMlStore.workloads.length }} workloads
        </span>
      </div>

      <div
        v-for="workload in aiMlStore.workloads"
        :key="workload.id"
        class="rounded-xl border border-gray-200 bg-white p-5"
      >
        <!-- Header -->
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <h3 class="font-semibold text-gray-900">
                {{ workload.name }}
              </h3>

              <ResourceStatusBadge :status="workload.status" />
            </div>

            <p class="mt-1 text-xs text-gray-500">
              {{ workload.id }}
            </p>
          </div>

          <span class="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700">
            {{ workloadTypeLabel(workload.type) }}
          </span>
        </div>

        <!-- Model details -->
        <div class="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
          <div>
            <p class="text-xs text-gray-500">Model</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ workload.model }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Framework / Runtime</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ workload.framework }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Compute allocation</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ workload.compute }}
            </p>
          </div>
        </div>

        <!-- Endpoint -->
        <div
          v-if="workload.endpointUrl"
          class="mt-4 rounded-lg bg-gray-50 p-3"
        >
          <p class="text-xs text-gray-500">
            Endpoint
          </p>

          <code class="mt-2 block break-all text-xs text-gray-800">
            {{ workload.endpointUrl }}
          </code>
        </div>

        <!-- Activity -->
        <div class="mt-4 flex flex-wrap justify-between gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
          <span>
            Created:
            <strong class="font-medium text-gray-700">
              {{ formatDate(workload.createdAt) }}
            </strong>
          </span>

          <span>
            Last updated:
            <strong class="font-medium text-gray-700">
              {{ formatDate(workload.updatedAt) }}
            </strong>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
