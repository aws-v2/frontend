
<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink } from 'vue-router'

import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyDashboardStore } from '@/modules/org/store/myDashboardStore'

import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import ResourceStatusBadge from '@/modules/org/components/staff_account/ResourceStatusBadge.vue'

const orgStore = useOrgStore()
const dashboardStore = useMyDashboardStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)

const activeOrgName = computed(
  () => orgStore.activeOrg?.name ?? 'Your workspace',
)

watch(
  activeOrgId,
  (organizationId) => {
    if (organizationId) {
      dashboardStore.fetchDashboard(organizationId)
    } else {
      dashboardStore.reset()
    }
  },
  { immediate: true },
)

const resourceLinks = [
  {
    label: 'Compute',
    description: 'Virtual machines and instances',
    route: { name: 'org-my-compute' },
    countKey: 'compute' as const,
  },
  {
    label: 'Databases',
    description: 'Your database instances',
    route: { name: 'org-my-databases' },
    countKey: 'databases' as const,
  },
  {
    label: 'Storage',
    description: 'Buckets and stored objects',
    route: { name: 'org-my-storage' },
    countKey: 'storageBuckets' as const,
  },
  {
    label: 'Functions',
    description: 'Serverless functions',
    route: { name: 'org-my-functions' },
    countKey: 'functions' as const,
  },
  {
    label: 'AI & ML',
    description: 'Training and model workloads',
    route: { name: 'org-my-ai-ml' },
    countKey: 'aiWorkloads' as const,
  },
]

function usagePercentage(used: number, allocated: number) {
  if (!allocated) return 0

  return Math.min((used / allocated) * 100, 100)
}

function formatDate(date: string) {
  return new Date(date).toLocaleString()
}

function requestStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: 'Pending approval',
    approved: 'Approved',
    rejected: 'Rejected',
    provisioning: 'Provisioning',
  }

  return labels[status] ?? status
}
</script>

<template>
  <div class="space-y-8">
    <!-- Welcome -->
    <section>
      <p class="text-xs font-semibold tracking-wider text-red-600">
        MY WORKSPACE
      </p>

      <div class="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold text-gray-900">
            Welcome back
          </h1>

          <p class="mt-1 text-sm text-gray-500">
            Here's an overview of your resources and activity in
            {{ activeOrgName }}.
          </p>
        </div>

        <span class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600">
          Employee workspace
        </span>
      </div>
    </section>

    <!-- Error -->
    <div
      v-if="dashboardStore.error"
      class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {{ dashboardStore.error }}
    </div>

    <!-- Loading -->
    <div
      v-if="dashboardStore.loading"
      class="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500"
    >
      Loading your workspace...
    </div>

    <template v-else>
      <!-- Resource overview -->
      <section>
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h2 class="font-semibold text-gray-900">
              My resources
            </h2>

            <p class="mt-1 text-xs text-gray-500">
              Resources assigned or made accessible to you.
            </p>
          </div>

          <span class="text-xs text-gray-500">
            {{ dashboardStore.totalResources }} total
          </span>
        </div>

        <div class="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <ResourceSummaryCard
            label="Compute"
            :value="dashboardStore.resources.compute"
            detail="Instances"
          />

          <ResourceSummaryCard
            label="Databases"
            :value="dashboardStore.resources.databases"
            detail="Instances"
          />

          <ResourceSummaryCard
            label="Storage"
            :value="dashboardStore.resources.storageBuckets"
            detail="Buckets"
          />

          <ResourceSummaryCard
            label="Functions"
            :value="dashboardStore.resources.functions"
            detail="Functions"
          />

          <ResourceSummaryCard
            label="AI & ML"
            :value="dashboardStore.resources.aiWorkloads"
            detail="Workloads"
          />
        </div>
      </section>

      <!-- Allocation -->
      <section class="rounded-xl border border-gray-200 bg-white p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="font-semibold text-gray-900">
              My allocation
            </h2>

            <p class="mt-1 text-xs text-gray-500">
              Your assigned resource limits and current consumption.
            </p>
          </div>

          <RouterLink
            :to="{ name: 'org-my-access' }"
            class="text-xs font-medium text-red-600 hover:text-red-700"
          >
            View my access
          </RouterLink>
        </div>

        <div
          v-if="!dashboardStore.allocations.length"
          class="mt-5 text-sm text-gray-500"
        >
          No allocation information is currently available.
        </div>

        <div v-else class="mt-5 space-y-5">
          <div
            v-for="allocation in dashboardStore.allocations"
            :key="allocation.key"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="text-sm font-medium text-gray-800">
                {{ allocation.label }}
              </p>

              <p class="text-xs text-gray-500">
                {{ allocation.used }} / {{ allocation.allocated }}
                {{ allocation.unit }}
              </p>
            </div>

            <div class="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                class="h-full rounded-full bg-red-600 transition-all"
                :style="{
                  width: `${usagePercentage(allocation.used, allocation.allocated)}%`,
                }"
              />
            </div>

            <p class="mt-1 text-right text-xs text-gray-500">
              {{ usagePercentage(allocation.used, allocation.allocated).toFixed(1) }}% used
            </p>
          </div>
        </div>
      </section>

      <!-- Requests and activity -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <!-- Resource requests -->
        <section class="rounded-xl border border-gray-200 bg-white p-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="font-semibold text-gray-900">
                My resource requests
              </h2>

              <p class="mt-1 text-xs text-gray-500">
                Track requests you've submitted.
              </p>
            </div>

            <span class="rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-700">
              {{ dashboardStore.activeRequests.length }} active
            </span>
          </div>

          <div
            v-if="!dashboardStore.requests.length"
            class="mt-6 text-sm text-gray-500"
          >
            You haven't submitted any resource requests.
          </div>

          <div v-else class="mt-4 divide-y divide-gray-100">
            <div
              v-for="request in dashboardStore.requests"
              :key="request.id"
              class="py-4 first:pt-0 last:pb-0"
            >
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-sm font-medium text-gray-900">
                    {{ request.title }}
                  </p>

                  <p class="mt-1 text-xs text-gray-500">
                    {{ request.resourceType }} ·
                    {{ formatDate(request.requestedAt) }}
                  </p>
                </div>

                <ResourceStatusBadge
                  :status="request.status"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- Recent activity -->
        <section class="rounded-xl border border-gray-200 bg-white p-5">
          <div>
            <h2 class="font-semibold text-gray-900">
              Recent activity
            </h2>

            <p class="mt-1 text-xs text-gray-500">
              Recent activity associated with your resources.
            </p>
          </div>

          <div
            v-if="!dashboardStore.activities.length"
            class="mt-6 text-sm text-gray-500"
          >
            No recent activity.
          </div>

          <div v-else class="mt-4 divide-y divide-gray-100">
            <div
              v-for="activity in dashboardStore.activities"
              :key="activity.id"
              class="py-4 first:pt-0 last:pb-0"
            >
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-sm font-medium text-gray-900">
                    {{ activity.title }}
                  </p>

                  <p class="mt-1 text-xs text-gray-500">
                    {{ activity.description }}
                  </p>

                  <p class="mt-2 text-xs text-gray-400">
                    {{ activity.resourceType }} ·
                    {{ formatDate(activity.createdAt) }}
                  </p>
                </div>

                <ResourceStatusBadge
                  :status="activity.status === 'completed' ? 'completed' : 'queued'"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Quick access -->
      <section>
        <div class="mb-4">
          <h2 class="font-semibold text-gray-900">
            Quick access
          </h2>

          <p class="mt-1 text-xs text-gray-500">
            Open one of your resource areas.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <RouterLink
            v-for="resource in resourceLinks"
            :key="resource.countKey"
            :to="resource.route"
            class="group rounded-xl border border-gray-200 bg-white p-4 transition hover:border-gray-400"
          >
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-semibold text-gray-900">
                {{ resource.label }}
              </h3>

              <span class="text-sm font-semibold text-gray-700">
                {{ dashboardStore.resources[resource.countKey] }}
              </span>
            </div>

            <div class="mt-2 flex items-center justify-between">
              <p class="text-xs text-gray-500">
                {{ resource.description }}
              </p>

              <span class="text-gray-400 transition group-hover:translate-x-1 group-hover:text-red-600">
                →
              </span>
            </div>
          </RouterLink>
        </div>
      </section>
    </template>
  </div>
</template>
