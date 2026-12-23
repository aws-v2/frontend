
<script setup lang="ts">
import type { RoleDefinition, RoleId } from '../../store/roleAccessStore'

defineProps<{
  roles: RoleDefinition[]
  selectedRoleId: RoleId
}>()

defineEmits<{
  select: [roleId: RoleId]
}>()

function roleLabel(role: RoleDefinition) {
  return role.id === 'normal_user'
    ? 'Individual'
    : role.id === 'org_admin'
      ? 'Organization administrator'
      : role.id === 'org_staff'
        ? 'Organization staff'
        : 'Platform administrator'
}
</script>

<template>
  <div class="space-y-2">
    <button
      v-for="role in roles"
      :key="role.id"
      type="button"
      @click="$emit('select', role.id)"
      class="w-full rounded-lg border p-4 text-left transition"
      :class="selectedRoleId === role.id
        ? 'border-blue-500 bg-blue-50/50'
        : 'border-gray-200 bg-white hover:border-gray-300'"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-sm font-semibold text-gray-900">
            {{ role.name }}
          </p>

          <p class="mt-1 text-xs text-gray-500">
            {{ roleLabel(role) }}
          </p>
        </div>

        <span
          v-if="selectedRoleId === role.id"
          class="text-xs font-semibold text-blue-600"
        >
          Selected
        </span>
      </div>

      <p class="mt-3 text-xs leading-5 text-gray-500">
        {{ role.description }}
      </p>

      <div class="mt-3 flex items-center justify-between">
        <span class="text-xs text-gray-500">
          {{ role.permissions.length }} permissions
        </span>

        <span
          v-if="role.protected"
          class="rounded bg-gray-100 px-2 py-1 text-[10px] font-semibold uppercase text-gray-500"
        >
          Protected
        </span>
      </div>
    </button>
  </div>
</template>
