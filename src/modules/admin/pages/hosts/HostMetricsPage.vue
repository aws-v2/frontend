
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="Infrastructure / Telemetry"
    title="Host Metrics"
    description="Inspect time-series telemetry received from Serwin host agents."
    :features="[
      'CPU utilization, load average and core-level usage.',
      'Memory utilization and available memory.',
      'Disk capacity, usage and I/O statistics.',
      'Network throughput and interface statistics.',
      'Heartbeat history and running virtual machine counts.'
    ]"
  />
</template>
