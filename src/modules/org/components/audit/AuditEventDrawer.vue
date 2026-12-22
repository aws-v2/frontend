<script setup lang="ts">
import type { AuditEvent } from '../../store/auditLogs'
defineProps<{ event: AuditEvent | null; definition: (type:string)=>{label:string;category:string;severity:string} }>()
const emit = defineEmits<{ (e:'close'):void }>()
</script>

<template>
  <div v-if="event" class="backdrop" @click.self="emit('close')">
    <aside class="drawer">
      <header><div><span class="eyebrow">AUDIT EVENT {{ event.id }}</span><h2>{{ definition(event.type).label }}</h2></div><button class="close" @click="emit('close')">×</button></header>
      <p class="description">{{ event.description }}</p>
      <h3>Event details</h3>
      <dl>
        <dt>Event type</dt><dd>{{ event.type }}</dd>
        <dt>Category</dt><dd>{{ definition(event.type).category }}</dd>
        <dt>Actor</dt><dd>{{ event.actor }} ({{ event.actorType }})</dd>
        <dt>Actor email</dt><dd>{{ event.actorEmail }}</dd>
        <dt>Target</dt><dd>{{ event.target }}</dd>
        <dt>Resource ID</dt><dd>{{ event.resourceId || '—' }}</dd>
        <dt>Request ID</dt><dd>{{ event.requestId }}</dd>
        <dt>IP address</dt><dd>{{ event.ipAddress }}</dd>
        <dt>Timestamp</dt><dd>{{ new Date(event.timestamp).toLocaleString() }}</dd>
      </dl>
      <h3 v-if="event.metadata">Additional metadata</h3>
      <dl v-if="event.metadata"><template v-for="(value,key) in event.metadata" :key="key"><dt>{{ key }}</dt><dd>{{ value }}</dd></template></dl>
      <p class="footnote">Audit records should be append-only in the backend. This interface is a read-only view.</p>
    </aside>
  </div>
</template>

<style scoped>
.backdrop{position:fixed;inset:0;background:#0006;z-index:50;display:flex;justify-content:flex-end}.drawer{width:min(470px,100%);height:100%;overflow:auto;background:#fff;padding:22px;box-shadow:-8px 0 30px #0002}.drawer header{display:flex;justify-content:space-between;gap:15px}.eyebrow{font-size:9px;color:#9b6b0c;letter-spacing:.1em;font-weight:800}.drawer h2{font-size:18px;margin:7px 0}.close{border:0;background:none;font-size:25px;cursor:pointer}.description{font-size:12px;color:#666;line-height:1.5;border-bottom:1px solid #eee;padding-bottom:16px}.drawer h3{font-size:11px;margin:20px 0 10px;text-transform:uppercase;letter-spacing:.08em}dl{display:grid;grid-template-columns:125px 1fr;gap:12px;font-size:10px}dt{color:#777}dd{margin:0;overflow-wrap:anywhere;font-weight:600}.footnote{font-size:10px;color:#777;background:#fafafa;padding:12px;line-height:1.5;margin-top:22px}
</style>
