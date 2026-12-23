
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="Business / Organizations"
    title="Organization Overview"
    description="Monitor the businesses and startup workspaces registered on the Serwin platform."
    :features="[
      'Total registered organizations and active workspaces.',
      'Recently registered businesses.',
      'Organizations awaiting review.',
      'Organizations with active compute facilities.',
      'Organization status and account activity.'
    ]"
  />
</template>
