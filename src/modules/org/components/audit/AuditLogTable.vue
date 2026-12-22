<script setup lang="ts">
import type { AuditEvent } from '../../store/auditLogs'
defineProps<{ events: AuditEvent[]; definition: (type:string)=>{label:string;category:string;severity:string} }>()
const emit = defineEmits<{ (e:'select', event:AuditEvent):void }>()
function formatDate(value:string) { return new Intl.DateTimeFormat('en-KE',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)) }
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead><tr><th>EVENT</th><th>ACTOR</th><th>TARGET / RESOURCE</th><th>SEVERITY</th><th>TIME</th><th></th></tr></thead>
      <tbody>
        <tr v-for="event in events" :key="event.id" @click="emit('select',event)">
          <td><strong>{{ definition(event.type).label }}</strong><small>{{ event.type }}</small></td>
          <td>{{ event.actor }}<small>{{ event.actorType }}</small></td>
          <td>{{ event.target }}<small>{{ event.resourceId || event.requestId }}</small></td>
          <td><span class="severity" :class="definition(event.type).severity">{{ definition(event.type).severity }}</span></td>
          <td>{{ formatDate(event.timestamp) }}</td><td><button>DETAILS</button></td>
        </tr>
        <tr v-if="!events.length"><td colspan="6" class="empty">No events match these filters.</td></tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap{overflow:auto;border:1px solid #dedede;background:#fff}table{border-collapse:collapse;width:100%;font-size:10px;min-width:780px}th{text-align:left;font-size:9px;color:#777;letter-spacing:.08em;background:#fafafa}td,th{padding:12px 10px;border-bottom:1px solid #eee}tbody tr{cursor:pointer}tbody tr:hover{background:#fffaf0}td{color:#444}td strong,td small{display:block}td small{font-size:9px;color:#888;margin-top:4px}.severity{font-size:9px;font-weight:800;text-transform:uppercase;padding:4px 6px;background:#eee}.severity.success{color:#147443;background:#eaf7ef}.severity.warning{color:#a66b00;background:#fff4d6}.severity.critical{color:#b42318;background:#fdeceb}.severity.info{color:#315b8a;background:#edf4fc}td button{background:none;border:0;color:#a16c00;font-size:9px;font-weight:800;cursor:pointer}.empty{text-align:center;padding:28px;color:#888}
</style>
