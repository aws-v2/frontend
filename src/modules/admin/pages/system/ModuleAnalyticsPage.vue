
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="System / Analytics"
    title="Module Analytics"
    description="Understand how individual Serwin services are performing and consuming infrastructure resources."
    :features="[
      'EC2 instance counts, vCPU allocation and utilization.',
      'S3 storage capacity, object counts and request throughput.',
      'RDS database connections and query performance.',
      'Lambda invocation counts and execution duration.',
      'AI workload and model-serving metrics.'
    ]"
  />
</template>
