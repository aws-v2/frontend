
<script setup lang="ts">
import AdminSectionPlaceholder from '../../components/AdminSectionPlaceholder.vue'
</script>

<template>
  <AdminSectionPlaceholder
    eyebrow="Infrastructure / Hosts"
    title="Host Inventory"
    description="Register, inspect and manage the machines that provide compute capacity to Serwin."
    :features="[
      'Host identity, hostname, node ID and IP addresses.',
      'Operating system, architecture and agent version.',
      'CPU model, core count, RAM and disk information.',
      'Host labels, assigned roles and environment.',
      'Host registration, maintenance and availability status.'
    ]"
  />
</template>
