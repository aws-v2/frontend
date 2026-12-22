<script setup lang="ts">
import { useAuditLogsStore } from '../store/auditLogs'
import AuditFilters from '../components/audit/AuditFilters.vue'
import AuditLogTable from '../components/audit/AuditLogTable.vue'
import AuditEventDrawer from '../components/audit/AuditEventDrawer.vue'

const logs = useAuditLogsStore()
</script>

<template>
  <main class="org-page">
    <header class="page-header">
      <div><div class="eyebrow">GOVERNANCE</div><h1>Audit logs</h1><p>Organization activity across infrastructure, people, access control and finance.</p></div>
      <button class="primary-button" @click="logs.exportCsv()">EXPORT CSV</button>
    </header>

    <div class="summary-grid">
      <article><span>EVENTS IN VIEW</span><strong>{{ logs.filteredEvents.length }}</strong><small>Matching current filters</small></article>
      <article><span>CRITICAL EVENTS</span><strong>{{ logs.filteredEvents.filter(e => logs.definition(e.type).severity === 'critical').length }}</strong><small>Failures and service incidents</small></article>
      <article><span>PEOPLE & ACCESS</span><strong>{{ logs.filteredEvents.filter(e => logs.definition(e.type).category === 'People & access').length }}</strong><small>Membership and permission activity</small></article>
      <article><span>SYSTEM EVENTS</span><strong>{{ logs.filteredEvents.filter(e => e.actorType === 'System').length }}</strong><small>Service-generated records</small></article>
    </div>

    <AuditFilters
      v-model:search="logs.search"
      v-model:category="logs.category"
      v-model:severity="logs.severity"
      v-model:actor="logs.actor"
      v-model:date-from="logs.dateFrom"
      v-model:date-to="logs.dateTo"
      @clear="logs.clearFilters()"
    />
    <div class="results-heading"><strong>Organization activity</strong><span>Newest events first · Select a row for details</span></div>
    <AuditLogTable :events="logs.filteredEvents" :definition="logs.definition" @select="logs.openEvent" />
    <p class="note">For production, capture request, approval, provisioning, lifecycle, crash/recovery, access and billing events. Link related events with a correlation ID so a request can be traced from submission to final outcome.</p>
    <AuditEventDrawer :event="logs.selectedEvent" :definition="logs.definition" @close="logs.closeEvent()" />
  </main>
</template>

<style scoped>
.org-page{padding:24px 28px;color:#252525;font-family:Arial,sans-serif}.page-header{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:22px}.eyebrow{font-size:9px;letter-spacing:.16em;color:#888;font-weight:800}.page-header h1{font-size:24px;margin:5px 0}.page-header p{font-size:11px;color:#666;margin:0}.primary-button{border:0;background:#e5a514;color:#171717;padding:10px 14px;font-size:10px;font-weight:800;cursor:pointer}.summary-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}.summary-grid article{background:#fff;border:1px solid #dedede;padding:14px}.summary-grid span{display:block;font-size:9px;color:#777;letter-spacing:.07em;font-weight:700}.summary-grid strong{display:block;font-size:22px;margin:9px 0 4px}.summary-grid small{font-size:10px;color:#888}.results-heading{display:flex;justify-content:space-between;gap:12px;margin:18px 0 9px;font-size:11px}.results-heading span,.note{color:#888;font-size:10px}.note{line-height:1.5;margin-top:14px}@media(max-width:850px){.summary-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.org-page{padding:16px}.page-header{align-items:flex-start;flex-direction:column}.summary-grid{grid-template-columns:1fr 1fr}.results-heading{flex-direction:column}}
</style>
