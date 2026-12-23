
<script setup lang="ts">
import type { Permission } from '../../store/roleAccessStore'

defineProps<{
  title: string
  permissions: Permission[]
  enabledPermissions: string[]
  disabled?: boolean
}>()

defineEmits<{
  toggle: [permissionKey: string]
}>()
</script>

<template>
  <section class="overflow-hidden rounded-lg border border-gray-200 bg-white">
    <div class="border-b border-gray-100 px-4 py-3">
      <h3 class="text-sm font-semibold text-gray-900">
        {{ title }}
      </h3>
    </div>

    <div class="divide-y divide-gray-100">
      <div
        v-for="permission in permissions"
        :key="permission.key"
        class="flex items-center justify-between gap-4 px-4 py-4"
      >
        <div class="min-w-0">
          <p class="text-sm font-medium text-gray-800">
            {{ permission.label }}
          </p>

          <p class="mt-1 text-xs text-gray-500">
            {{ permission.description }}
          </p>

          <p class="mt-1 font-mono text-[10px] text-gray-400">
            {{ permission.key }}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          :aria-checked="enabledPermissions.includes(permission.key)"
          :disabled="disabled"
          @click="$emit('toggle', permission.key)"
          class="relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50"
          :class="enabledPermissions.includes(permission.key)
            ? 'bg-blue-600'
            : 'bg-gray-300'"
        >
          <span
            class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all"
            :class="enabledPermissions.includes(permission.key)
              ? 'left-[22px]'
              : 'left-0.5'"
          />
        </button>
      </div>
    </div>
  </section>
</template>
