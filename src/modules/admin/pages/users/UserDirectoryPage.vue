
<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserDirectoryStore } from '../../store/userDirectoryStore'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import UserStatCard from '../../components/users/UserStatCard.vue'
import UserDirectoryFilters from '../../components/users/UserDirectoryFilters.vue'
import UserTable from '../../components/users/UserTable.vue'

const router = useRouter()
const store = useUserDirectoryStore()

onMounted(() => {
  if (!store.users.length) {
    store.fetchUsers()
  }
})

watch(
  () => [store.searchQuery, store.categoryFilter, store.statusFilter],
  () => {
    if (store.currentPage > store.totalPages) {
      store.setPage(store.totalPages)
    }
  }
)

function openUser(userId: string) {
  router.push({
    name: 'admin-user-details',
    params: { userId }
  })
}

function previousPage() {
  store.setPage(store.currentPage - 1)
}

function nextPage() {
  store.setPage(store.currentPage + 1)
}

const categoryOptions = [
  { label: 'Platform Admins', value: 'admin' },
  { label: 'Normal Users', value: 'normal_user' },
  { label: 'Organization Admins', value: 'org_admin' },
  { label: 'Organization Staff', value: 'org_staff' }
]
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="Identity / User Management"
      title="User Directory"
      description="View, search and manage all user accounts registered across the Serwin platform."
      badge="Global directory"
    >
      <template #actions>
        <button
          @click="store.fetchUsers()"
          :disabled="store.loading"
          class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
        >
          ↻ {{ store.loading ? 'Refreshing...' : 'Refresh users' }}
        </button>
      </template>
    </AdminPageHeader>

    <!-- Summary cards -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <UserStatCard
        label="Total users"
        :value="store.statistics.total"
        description="All registered platform accounts"
        icon="U"
        tone="blue"
      />
      <UserStatCard
        label="Active accounts"
        :value="store.statistics.active"
        description="Accounts currently active"
        icon="✓"
        tone="green"
      />
      <UserStatCard
        label="Suspended accounts"
        :value="store.statistics.suspended"
        description="Accounts with restricted access"
        icon="!"
        tone="red"
      />
      <UserStatCard
        label="Pending accounts"
        :value="store.statistics.pending"
        description="Accounts awaiting activation"
        icon="…"
        tone="amber"
      />
    </section>

    <!-- Category breakdown -->
    <section class="rounded-2xl border border-slate-200 bg-white p-5">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">Account categories</h3>
          <p class="mt-1 text-xs text-slate-500">
            Distribution of users by platform account type.
          </p>
        </div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {{ store.statistics.total }} accounts
        </span>
      </div>

      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button
          v-for="option in categoryOptions"
          :key="option.value"
          @click="store.setCategoryFilter(
            store.categoryFilter === option.value ? 'ALL' : option.value as any
          )"
          class="rounded-xl border p-4 text-left transition"
          :class="store.categoryFilter === option.value
            ? 'border-blue-300 bg-blue-50'
            : 'border-slate-100 bg-slate-50 hover:border-slate-300'"
        >
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {{ option.label }}
          </p>
          <p class="mt-2 text-2xl font-black text-slate-900">
            {{ store.users.filter(user => user.category === option.value).length }}
          </p>
          <p class="mt-1 text-[10px] font-semibold text-blue-600">
            {{ store.categoryFilter === option.value ? 'Selected · Clear' : 'Filter users →' }}
          </p>
        </button>
      </div>
    </section>

    <!-- Filters -->
    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">All users</h3>
          <p class="mt-1 text-xs text-slate-500">
            Find and inspect individual platform accounts.
          </p>
        </div>
        <span class="text-xs font-semibold text-slate-500">
          {{ store.filteredUsers.length }} results
        </span>
      </div>

      <UserDirectoryFilters
        :search="store.searchQuery"
        :category="store.categoryFilter"
        :status="store.statusFilter"
        @update:search="store.setSearchQuery"
        @update:category="store.setCategoryFilter"
        @update:status="store.setStatusFilter"
        @clear="store.clearFilters"
      />
    </section>

    <!-- Errors -->
    <div
      v-if="store.error"
      class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
    >
      {{ store.error }}
    </div>

    <!-- Table -->
    <UserTable
      :users="store.paginatedUsers"
      :loading="store.loading"
      @select="openUser($event.id)"
    />

    <!-- Pagination -->
    <div class="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
      <p class="text-xs text-slate-500">
        Page <strong class="text-slate-900">{{ store.currentPage }}</strong>
        of <strong class="text-slate-900">{{ store.totalPages }}</strong>
        · {{ store.filteredUsers.length }} matching users
      </p>

      <div class="flex items-center gap-2">
        <button
          @click="previousPage"
          :disabled="store.currentPage <= 1"
          class="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <button
          @click="nextPage"
          :disabled="store.currentPage >= store.totalPages"
          class="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>
