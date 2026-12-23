
<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useUserDirectoryStore } from '../../store/userDirectoryStore'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import UserCategoryBadge from '../../components/users/UserCategoryBadge.vue'
import UserStatusBadge from '../../components/users/UserStatusBadge.vue'
import UserStatCard from '../../components/users/UserStatCard.vue'
import UserMembershipList from '../../components/users/UserMembershipList.vue'
import UserActivityTimeline from '../../components/users/UserActivityTimeline.vue'

const route = useRoute()
const router = useRouter()
const store = useUserDirectoryStore()

const userId = computed(() => String(route.params.userId || ''))

const user = computed(() => store.selectedUser)

const authenticationEvents = computed(() =>
  user.value?.activities.filter(
    activity => activity.type === 'authentication'
  ) ?? []
)

const accountActivities = computed(() =>
  user.value?.activities.filter(
    activity => activity.type !== 'authentication'
  ) ?? []
)

const membershipCount = computed(() =>
  user.value?.memberships.length ?? 0
)

const successfulLogins = computed(() =>
  authenticationEvents.value.filter(event => event.successful === true).length
)

const failedLogins = computed(() =>
  authenticationEvents.value.filter(event => event.successful === false).length
)

onMounted(() => {
  loadUser()
})

watch(userId, () => {
  loadUser()
})

async function loadUser() {
  if (!userId.value) return

  if (!store.users.length) {
    await store.fetchUsers()
  }

  await store.fetchUserById(userId.value)
}

function formatDate(value?: string) {
  if (!value) return 'Never'

  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function changeAccountStatus() {
  if (!user.value) return

  const isSuspending = user.value.status === 'ACTIVE'

  const action = isSuspending ? 'suspend' : 'reactivate'

  const confirmed = window.confirm(
    `Are you sure you want to ${action} ${user.value.firstName} ${user.value.lastName}'s account?`
  )

  if (!confirmed) return

  const reason = window.prompt(
    `Enter a reason for ${action}ing this account:`
  )

  if (reason === null) return

  if (!reason.trim()) {
    window.alert('A reason is required.')
    return
  }

  const success = await store.updateUserStatus(
    user.value.id,
    isSuspending ? 'SUSPENDED' : 'ACTIVE',
    reason
  )

  if (success) {
    window.alert(`Account ${isSuspending ? 'suspended' : 'reactivated'} successfully.`)
  }
}

function goBack() {
  router.push({ name: 'admin-users' })
}
</script>

<template>
  <div class="space-y-7">
    <!-- Loading -->
    <div
      v-if="store.detailLoading"
      class="rounded-2xl border border-slate-200 bg-white p-16 text-center text-sm text-slate-500"
    >
      Loading user profile...
    </div>

    <!-- Error / not found -->
    <div
      v-else-if="store.error || !user"
      class="rounded-2xl border border-slate-200 bg-white p-12 text-center"
    >
      <div class="text-3xl text-slate-300">?</div>
      <h2 class="mt-3 text-lg font-black text-slate-900">
        User not found
      </h2>
      <p class="mt-2 text-xs text-slate-500">
        {{ store.error || 'The requested user account could not be found.' }}
      </p>
      <button
        @click="goBack"
        class="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-blue-600"
      >
        Return to user directory
      </button>
    </div>

    <template v-else>
      <AdminPageHeader
        eyebrow="Identity / User Management / Account"
        title="User Details"
        description="Inspect account information, organization memberships, security and account activity."
        badge="User profile"
      >
        <template #actions>
          <button
            @click="goBack"
            class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
          >
            ← Back to directory
          </button>
        </template>
      </AdminPageHeader>

      <!-- User identity card -->
      <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div class="h-2 bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500"></div>

        <div class="flex flex-col justify-between gap-6 p-6 lg:flex-row lg:items-center">
          <div class="flex items-center gap-5">
            <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-xl font-black text-white">
              {{ user.firstName.charAt(0) }}{{ user.lastName.charAt(0) }}
            </div>

            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-3">
                <h2 class="text-xl font-black tracking-tight text-slate-900">
                  {{ user.firstName }} {{ user.lastName }}
                </h2>
                <UserStatusBadge :status="user.status" />
              </div>

              <p class="mt-1 text-sm text-slate-500">{{ user.email }}</p>

              <div class="mt-3 flex flex-wrap items-center gap-2">
                <UserCategoryBadge :category="user.category" />
                <span class="font-mono text-[10px] text-slate-400">
                  {{ user.id }}
                </span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              v-if="user.status === 'ACTIVE'"
              @click="changeAccountStatus"
              :disabled="store.actionLoading"
              class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              {{ store.actionLoading ? 'Processing...' : 'Suspend account' }}
            </button>

            <button
              v-else-if="user.status === 'SUSPENDED'"
              @click="changeAccountStatus"
              :disabled="store.actionLoading"
              class="rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {{ store.actionLoading ? 'Processing...' : 'Reactivate account' }}
            </button>
          </div>
        </div>
      </section>

      <!-- Account summary -->
      <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UserStatCard
          label="Organization memberships"
          :value="membershipCount"
          description="Associated organization workspaces"
          icon="O"
          tone="blue"
        />
        <UserStatCard
          label="Successful logins"
          :value="successfulLogins"
          description="Recorded successful authentication events"
          icon="✓"
          tone="green"
        />
        <UserStatCard
          label="Failed logins"
          :value="failedLogins"
          description="Recorded failed authentication events"
          icon="!"
          tone="red"
        />
        <UserStatCard
          label="Account activity"
          :value="user.activities.length"
          description="Recorded events in available history"
          icon="A"
          tone="violet"
        />
      </section>

      <!-- Main content -->
      <div class="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
        <!-- Account information -->
        <section class="rounded-2xl border border-slate-200 bg-white">
          <div class="border-b border-slate-100 p-5">
            <h3 class="text-sm font-extrabold text-slate-900">Account information</h3>
            <p class="mt-1 text-xs text-slate-500">
              Registration and security information.
            </p>
          </div>

          <div class="divide-y divide-slate-100">
            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">First name</span>
              <span class="text-xs font-bold text-slate-800">{{ user.firstName }}</span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Last name</span>
              <span class="text-xs font-bold text-slate-800">{{ user.lastName }}</span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Email address</span>
              <span class="break-all text-right text-xs font-bold text-slate-800">{{ user.email }}</span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Phone number</span>
              <span class="text-xs font-bold text-slate-800">{{ user.phone || 'Not provided' }}</span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Registered</span>
              <span class="text-right text-xs font-bold text-slate-800">{{ formatDate(user.registeredAt) }}</span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Last login</span>
              <span class="text-right text-xs font-bold text-slate-800">{{ formatDate(user.lastLoginAt) }}</span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Last login IP</span>
              <span class="font-mono text-xs font-bold text-slate-800">{{ user.lastLoginIp || 'Unknown' }}</span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Email verification</span>
              <span
                class="text-xs font-bold"
                :class="user.emailVerified ? 'text-emerald-600' : 'text-amber-600'"
              >
                {{ user.emailVerified ? 'Verified' : 'Not verified' }}
              </span>
            </div>

            <div class="flex justify-between gap-4 px-5 py-4">
              <span class="text-xs text-slate-500">Multi-factor authentication</span>
              <span
                class="text-xs font-bold"
                :class="user.mfaEnabled ? 'text-emerald-600' : 'text-amber-600'"
              >
                {{ user.mfaEnabled ? 'Enabled' : 'Not enabled' }}
              </span>
            </div>
          </div>
        </section>

        <!-- Memberships -->
        <UserMembershipList :memberships="user.memberships" />
      </div>

      <!-- Activity history -->
      <div class="grid gap-6 xl:grid-cols-2">
        <UserActivityTimeline
          :activities="accountActivities"
          empty-message="No general account activity recorded."
        />

        <div class="rounded-2xl border border-slate-200 bg-white">
          <div class="border-b border-slate-100 p-5">
            <h3 class="text-sm font-extrabold text-slate-900">Authentication history</h3>
            <p class="mt-1 text-xs text-slate-500">
              Login events, outcomes and available connection information.
            </p>
          </div>

          <UserActivityTimeline
            :activities="authenticationEvents"
            empty-message="No authentication events recorded."
          />
        </div>
      </div>

      <p class="text-[10px] leading-relaxed text-slate-400">
        Account activity and authentication events shown here are the records currently
        available to the admin interface. Full session history, device information and
        audit attribution require backend authentication and audit-log integration.
      </p>
    </template>
  </div>
</template>
