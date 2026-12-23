
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="System / Security"
    title="System API Keys"
    description="Create, inspect, rotate and revoke credentials used by trusted Serwin services and infrastructure integrations."
    :features="[
      'Create system credentials with explicit scopes.',
      'View key creation dates and expiration dates.',
      'Revoke compromised or obsolete credentials.',
      'Audit key usage and ownership.'
    ]"
  />
</template>
