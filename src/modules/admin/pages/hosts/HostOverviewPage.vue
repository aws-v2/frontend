
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="Infrastructure / Hosts"
    title="Host Overview"
    description="A global view of the physical machines participating in the Serwin compute infrastructure."
    :features="[
      'Total registered hosts and currently reachable hosts.',
      'Hosts with stale or missing heartbeats.',
      'Aggregate CPU, memory and disk capacity.',
      'Available capacity for new workloads.',
      'Host allocation and workload distribution.'
    ]"
  />
</template>
