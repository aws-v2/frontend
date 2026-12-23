
<script setup lang="ts">
import { computed, watch } from 'vue'

import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyComputeStore } from '@/modules/org/store/myComputeStore'

import ResourcePageHeader from '@/modules/org/components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import ResourceStatusBadge from '@/modules/org/components/staff_account/ResourceStatusBadge.vue'

const orgStore = useOrgStore()
const computeStore = useMyComputeStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)

watch(
  activeOrgId,
  (organizationId) => {
    if (organizationId) {
      computeStore.fetchInstances(organizationId)
    } else {
      computeStore.reset()
    }
  },
  { immediate: true },
)

function handleAction(
  id: string,
  action: 'start' | 'stop' | 'restart',
) {
  computeStore.changeState(id, action)
}
</script>

<template>
  <div class="space-y-6">
    <ResourcePageHeader
      title="My Compute"
      description="View and manage the virtual machines assigned to you within this organization."
      eyebrow="COMPUTE"
    />

    <!-- Summary -->
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ResourceSummaryCard
        label="Instances"
        :value="computeStore.instances.length"
        detail="Assigned to you"
      />

      <ResourceSummaryCard
        label="Running"
        :value="computeStore.runningInstances.length"
        detail="Currently active"
      />

      <ResourceSummaryCard
        label="vCPUs"
        :value="computeStore.totalVcpus"
        detail="Allocated compute"
      />

      <ResourceSummaryCard
        label="Memory"
        :value="`${computeStore.totalMemory} GB`"
        detail="Allocated RAM"
      />
    </div>

    <!-- Error -->
    <div
      v-if="computeStore.error"
      class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {{ computeStore.error }}
    </div>

    <!-- Loading -->
    <div
      v-if="computeStore.loading"
      class="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500"
    >
      Loading your compute instances...
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!computeStore.instances.length"
      class="rounded-xl border border-gray-200 bg-white p-10 text-center"
    >
      <h3 class="font-semibold text-gray-900">
        No compute instances assigned
      </h3>

      <p class="mt-2 text-sm text-gray-500">
        You currently don't have any virtual machines assigned to you.
      </p>
    </div>

    <!-- Instances -->
    <div v-else class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="font-semibold text-gray-900">
          Your instances
        </h2>

        <span class="text-xs text-gray-500">
          {{ computeStore.instances.length }} instances
        </span>
      </div>

      <div
        v-for="instance in computeStore.instances"
        :key="instance.id"
        class="rounded-xl border border-gray-200 bg-white p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <h3 class="font-semibold text-gray-900">
                {{ instance.name }}
              </h3>

              <ResourceStatusBadge :status="instance.status" />
            </div>

            <p class="mt-1 text-xs text-gray-500">
              {{ instance.id }} · {{ instance.region }}
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              v-if="instance.status === 'stopped'"
              :disabled="computeStore.busyInstanceIds.includes(instance.id)"
              @click="handleAction(instance.id, 'start')"
              class="rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium text-white hover:bg-gray-700 disabled:opacity-50"
            >
              Start
            </button>

            <button
              v-if="instance.status === 'running'"
              :disabled="computeStore.busyInstanceIds.includes(instance.id)"
              @click="handleAction(instance.id, 'restart')"
              class="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Restart
            </button>

            <button
              v-if="instance.status === 'running'"
              :disabled="computeStore.busyInstanceIds.includes(instance.id)"
              @click="handleAction(instance.id, 'stop')"
              class="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              Stop
            </button>
          </div>
        </div>

        <div class="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-4">
          <div>
            <p class="text-xs text-gray-500">Operating system</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ instance.image }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">vCPUs</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ instance.vcpus }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Memory</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ instance.memoryGb }} GB
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Storage</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ instance.storageGb }} GB
            </p>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-500">
          <span>
            Private IP:
            <strong class="font-medium text-gray-700">
              {{ instance.privateIp || 'Not assigned' }}
            </strong>
          </span>

          <span>
            Created:
            <strong class="font-medium text-gray-700">
              {{ new Date(instance.createdAt).toLocaleDateString() }}
            </strong>
          </span>
        </div>

        <p
          v-if="computeStore.busyInstanceIds.includes(instance.id)"
          class="mt-3 text-xs text-blue-600"
        >
          Processing instance action...
        </p>
      </div>
    </div>
  </div>
</template>
