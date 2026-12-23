
<script setup lang="ts">
type ResourceStatus =
  | 'running'
  | 'stopped'
  | 'provisioning'
  | 'failed'
  | 'active'
  | 'inactive'
  | 'queued'
  | 'completed'
  | 'approved'
  | 'rejected'

const props = defineProps<{
  status: ResourceStatus
}>()

const statusConfig: Record<
  ResourceStatus,
  { label: string; classes: string }
> = {
  running: {
    label: 'Running',
    classes: 'bg-green-50 text-green-700 ring-green-600/20',
  },
  stopped: {
    label: 'Stopped',
    classes: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  },
  provisioning: {
    label: 'Provisioning',
    classes: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-50 text-red-700 ring-red-600/20',
  },
  active: {
    label: 'Active',
    classes: 'bg-green-50 text-green-700 ring-green-600/20',
  },
  inactive: {
    label: 'Inactive',
    classes: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  },
  queued: {
    label: 'Queued',
    classes: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
  },
  completed: {
    label: 'Completed',
    classes: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  },
   approved: {
  label: 'Approved',
  classes: 'bg-green-50 text-green-700 ring-green-600/20',
},
rejected: {
  label: 'Rejected',
  classes: 'bg-red-50 text-red-700 ring-red-600/20',
},
}

const config = statusConfig[props.status]
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset"
    :class="config.classes"
  >
    <span class="h-1.5 w-1.5 rounded-full bg-current" />
    {{ config.label }}
  </span>
</template>
