<script setup lang="ts">
import { auditCategories, type AuditSeverity } from '../../config/auditEvents'
defineProps<{
  search: string; category: string; severity: string; actor: string; dateFrom: string; dateTo: string
}>()
const emit = defineEmits<{
  (e:'update:search', value:string):void
  (e:'update:category', value:string):void
  (e:'update:severity', value:string):void
  (e:'update:actor', value:string):void
  (e:'update:dateFrom', value:string):void
  (e:'update:dateTo', value:string):void
  (e:'clear'):void
}>()
</script>

<template>
  <section class="filters">
    <input :value="search" placeholder="Search actor, resource, event..." @input="emit('update:search', ($event.target as HTMLInputElement).value)" />
    <select :value="category" @change="emit('update:category', ($event.target as HTMLSelectElement).value)"><option v-for="item in auditCategories" :key="item">{{ item }}</option></select>
    <select :value="severity" @change="emit('update:severity', ($event.target as HTMLSelectElement).value)"><option>All</option><option>info</option><option>success</option><option>warning</option><option>critical</option></select>
    <select :value="actor" @change="emit('update:actor', ($event.target as HTMLSelectElement).value)"><option>All</option><option>Founder</option><option>Associate</option><option>System</option></select>
    <input type="date" :value="dateFrom" aria-label="From date" @input="emit('update:dateFrom', ($event.target as HTMLInputElement).value)" />
    <input type="date" :value="dateTo" aria-label="To date" @input="emit('update:dateTo', ($event.target as HTMLInputElement).value)" />
    <button @click="emit('clear')">Clear</button>
  </section>
</template>

<style scoped>
.filters{display:flex;gap:7px;flex-wrap:wrap;background:#fff;border:1px solid #dedede;padding:10px}.filters input,.filters select{height:32px;border:1px solid #ddd;background:#fff;padding:0 9px;font-size:10px;color:#444;min-width:115px}.filters input:first-child{flex:1;min-width:190px}.filters button{border:1px solid #ccc;background:#fff;padding:0 12px;font-size:10px;font-weight:700;cursor:pointer}
</style>
