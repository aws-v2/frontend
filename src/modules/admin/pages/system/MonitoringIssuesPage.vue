
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="System / Observability"
    title="Monitoring & Issues"
    description="Investigate service failures, infrastructure alerts, application errors and operational incidents."
    :features="[
      'Centralized application and service logs.',
      'Filter events by severity, service and time range.',
      'Track active incidents and their resolution status.',
      'Inspect service health and availability.',
      'Link incidents to affected hosts and workloads.'
    ]"
  />
</template>
