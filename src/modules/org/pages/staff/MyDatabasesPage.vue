
<script setup lang="ts">
import { computed, watch } from 'vue'

import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyDatabaseStore } from '@/modules/org/store/myDatabaseStore'

import ResourcePageHeader from '@/modules/org/components/staff_account/ResourcePageHeader.vue'
import ResourceSummaryCard from '@/modules/org/components/staff_account/ResourceSummaryCard.vue'
import ResourceStatusBadge from '@/modules/org/components/staff_account/ResourceStatusBadge.vue'

const orgStore = useOrgStore()
const databaseStore = useMyDatabaseStore()

const activeOrgId = computed(() => orgStore.activeOrg?.id)

watch(
  activeOrgId,
  (organizationId) => {
    if (organizationId) {
      databaseStore.fetchDatabases(organizationId)
    } else {
      databaseStore.reset()
    }
  },
  { immediate: true },
)

async function copyEndpoint(endpoint: string, port: number) {
  const connectionAddress = `${endpoint}:${port}`

  try {
    await navigator.clipboard.writeText(connectionAddress)
  } catch {
    databaseStore.error = 'Unable to copy the database endpoint.'
  }
}
</script>

<template>
  <div class="space-y-6">
    <ResourcePageHeader
      title="My Databases"
      description="View the database instances assigned to you and their connection information."
      eyebrow="DATABASE"
    />

    <!-- Summary -->
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-3">
      <ResourceSummaryCard
        label="Databases"
        :value="databaseStore.databases.length"
        detail="Assigned to you"
      />

      <ResourceSummaryCard
        label="Running"
        :value="databaseStore.runningDatabases.length"
        detail="Currently available"
      />

      <ResourceSummaryCard
        label="Database engines"
        :value="databaseStore.engines.length"
        detail="Engine types"
      />
    </div>

    <!-- Error -->
    <div
      v-if="databaseStore.error"
      class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {{ databaseStore.error }}
    </div>

    <!-- Loading -->
    <div
      v-if="databaseStore.loading"
      class="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500"
    >
      Loading your databases...
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!databaseStore.databases.length"
      class="rounded-xl border border-gray-200 bg-white p-10 text-center"
    >
      <h3 class="font-semibold text-gray-900">
        No databases assigned
      </h3>

      <p class="mt-2 text-sm text-gray-500">
        You currently don't have any database instances assigned to you.
      </p>
    </div>

    <!-- Database list -->
    <div v-else class="space-y-4">
      <h2 class="font-semibold text-gray-900">
        Your databases
      </h2>

      <div
        v-for="database in databaseStore.databases"
        :key="database.id"
        class="rounded-xl border border-gray-200 bg-white p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <h3 class="font-semibold text-gray-900">
                {{ database.name }}
              </h3>

              <ResourceStatusBadge :status="database.status" />
            </div>

            <p class="mt-1 text-xs text-gray-500">
              {{ database.id }}
            </p>
          </div>

          <span class="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700">
            {{ database.size }}
          </span>
        </div>

        <div class="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
          <div>
            <p class="text-xs text-gray-500">Engine</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ database.engine }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Version</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ database.version }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Port</p>
            <p class="mt-1 text-sm font-medium text-gray-900">
              {{ database.port }}
            </p>
          </div>
        </div>

        <div class="mt-4 rounded-lg bg-gray-50 p-3">
          <p class="text-xs text-gray-500">
            Database endpoint
          </p>

          <div class="mt-2 flex flex-wrap items-center justify-between gap-3">
            <code class="break-all text-xs text-gray-800">
              {{ database.endpoint }}:{{ database.port }}
            </code>

            <button
              @click="copyEndpoint(database.endpoint, database.port)"
              class="shrink-0 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              Copy endpoint
            </button>
          </div>
        </div>

        <p class="mt-3 text-xs text-gray-500">
          Created {{ new Date(database.createdAt).toLocaleDateString() }}
        </p>
      </div>
    </div>
  </div>
</template>
