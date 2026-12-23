
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoleAccessStore } from '../../store/roleAccessStore'
import RoleSelector from '../../components/roles/RoleSelector.vue'
import PermissionGroup from '../../components/roles/PermissionGroup.vue'
import AdminPageHeader from '../../components/AdminPageHeader.vue'

const store = useRoleAccessStore()

const enabledCount = computed(
  () => store.selectedRole?.permissions.length ?? 0,
)

onMounted(() => {
  store.selectRole('normal_user')
})
</script>

<template>
  <div class="space-y-6">
    <AdminPageHeader
      eyebrow="User management"
      title="Roles & Access"
      description="Define platform-wide permissions for individual users and organization members."
    />

    <!-- Summary -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div class="rounded-lg border border-gray-200 bg-white p-5">
        <p class="text-xs font-medium uppercase tracking-wide text-gray-500">
          Managed roles
        </p>
        <p class="mt-2 text-2xl font-semibold text-gray-900">
          {{ store.editableRoles.length }}
        </p>
        <p class="mt-1 text-xs text-gray-500">
          Policies controlled by the platform
        </p>
      </div>

      <div class="rounded-lg border border-gray-200 bg-white p-5">
        <p class="text-xs font-medium uppercase tracking-wide text-gray-500">
          Available permissions
        </p>
        <p class="mt-2 text-2xl font-semibold text-gray-900">
          {{ 11 }}
        </p>
        <p class="mt-1 text-xs text-gray-500">
          Across personal and organization workspaces
        </p>
      </div>

      <div class="rounded-lg border border-gray-200 bg-white p-5">
        <p class="text-xs font-medium uppercase tracking-wide text-gray-500">
          Selected role permissions
        </p>
        <p class="mt-2 text-2xl font-semibold text-gray-900">
          {{ enabledCount }}
        </p>
        <p class="mt-1 text-xs text-gray-500">
          Enabled permissions for the selected role
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <!-- Role list -->
      <aside class="space-y-3">
        <div>
          <h2 class="text-sm font-semibold text-gray-900">
            Platform roles
          </h2>
          <p class="mt-1 text-xs text-gray-500">
            Select a role to manage its access policy.
          </p>
        </div>

        <RoleSelector
          :roles="store.roles"
          :selected-role-id="store.selectedRoleId"
          @select="store.selectRole"
        />
      </aside>

      <!-- Permission editor -->
      <main v-if="store.selectedRole" class="min-w-0 space-y-5">
        <div class="rounded-lg border border-gray-200 bg-white p-5">
          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-lg font-semibold text-gray-900">
                  {{ store.selectedRole.name }}
                </h2>

                <span
                  v-if="store.selectedRole.protected"
                  class="rounded bg-gray-100 px-2 py-1 text-[10px] font-semibold uppercase text-gray-500"
                >
                  Protected role
                </span>
              </div>

              <p class="mt-1 text-sm text-gray-500">
                {{ store.selectedRole.description }}
              </p>

              <p class="mt-3 text-xs text-gray-500">
                Scope:
                <span class="font-medium text-gray-700">
                  {{ store.selectedRole.scope }}
                </span>
              </p>
            </div>

            <div
              v-if="!store.selectedRole.protected"
              class="flex shrink-0 gap-2"
            >
              <button
                type="button"
                @click="store.resetPolicy"
                :disabled="store.saving"
                class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Reset
              </button>

              <button
                type="button"
                @click="store.savePolicy"
                :disabled="store.saving"
                class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {{ store.saving ? 'Saving...' : 'Save policy' }}
              </button>
            </div>
          </div>
        </div>

        <div
          v-if="store.selectedRole.protected"
          class="rounded-lg border border-amber-200 bg-amber-50 p-4"
        >
          <p class="text-sm font-medium text-amber-900">
            Platform administrator permissions are protected.
          </p>
          <p class="mt-1 text-xs leading-5 text-amber-800">
            Manage platform administrator access through a separate,
            restricted administrative process. This page cannot modify
            or remove platform administrator privileges.
          </p>
        </div>

        <template v-else>
          <div>
            <h3 class="text-sm font-semibold text-gray-900">
              Permission policy
            </h3>
            <p class="mt-1 text-xs text-gray-500">
              Enable or disable the capabilities available to this role.
            </p>
          </div>

          <PermissionGroup
            v-for="group in store.permissionGroups"
            :key="group.name"
            :title="group.name"
            :permissions="group.permissions"
            :enabled-permissions="store.selectedRole.permissions"
            @toggle="store.togglePermission"
          />

          <div
            v-if="store.error"
            class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {{ store.error }}
          </div>

          <div
            v-if="store.successMessage"
            class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {{ store.successMessage }}
          </div>

          <div class="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p class="text-xs font-semibold text-gray-700">
              Important
            </p>
            <p class="mt-1 text-xs leading-5 text-gray-500">
              These are role-level policies. A user's actual access must
              also be checked against their account status, organization
              membership, resource allocation and applicable ownership
              rules. Changing a role policy must not automatically grant
              access to resources outside those boundaries.
            </p>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>
