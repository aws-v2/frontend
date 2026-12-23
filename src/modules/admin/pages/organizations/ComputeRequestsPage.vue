
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="Business / Infrastructure Requests"
    title="Compute Requests"
    description="Review requests for additional infrastructure submitted by organizations that already have a Serwin workspace."
    :features="[
      'View pending compute and infrastructure requests.',
      'Inspect the requesting organization and member.',
      'Review requested vCPU, memory, storage and GPU capacity.',
      'Check available facility allocations before approval.',
      'Approve, reject or request changes to a submission.'
    ]"
  />
</template>
