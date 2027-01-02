<script setup lang="ts">
import { onMounted } from 'vue'
import { useOrganizationOverviewStore } from '../store/organizationOverview'

const overview = useOrganizationOverviewStore()
function percent(value: number) {
  return Number.isFinite(value) ? `${Math.min(100, Math.max(0, value)).toFixed(1)}%` : '—'
}
function stateClass(state: string) { return state.toLowerCase().replace(/\s+/g, '-') }
onMounted(() => overview.fetchOverview())
</script>

<template>
  <main class="org-page">
    <header class="page-header">
      <div><div class="eyebrow">ORGANIZATION / MANAGEMENT CONSOLE</div><h1>Organization overview</h1><p>Business position, infrastructure commitments and operational decisions for {{ overview.organization.name }}.</p></div>
      <div class="header-actions"><span class="environment"><i></i>{{ overview.organization.environment }}</span><button class="primary-button" @click="$router.push('/org/infrastructure')">View infrastructure <span>→</span></button></div>
    </header>

    <section class="identity-strip">
      <div class="org-mark">{{ overview.organization.name.charAt(0) }}</div>
      <div class="identity-main"><strong>{{ overview.organization.legalName }}</strong><span>Facility {{ overview.organization.facilityReference }}</span></div>
      <div class="identity-meta"><small>VERIFICATION</small><b class="review">{{ overview.organization.verification }}</b></div>
      <div class="identity-meta"><small>NEXT FACILITY REVIEW</small><b>{{ overview.organization.facilityRenewsAt }}</b></div>
    </section>

    <section class="metric-grid">
      <article class="metric"><div class="metric-top"><span>CPU FACILITY CONSUMED</span><span class="metric-tag">MONTH TO DATE</span></div><strong>{{ overview.formatNumber(overview.capacity.cpuHoursUsed) }} <small>/ {{ overview.formatNumber(overview.capacity.cpuHoursAllocated) }} h</small></strong><div class="meter"><i :style="{width: percent(overview.cpuPercent)}"></i></div><footer><b>{{ percent(overview.cpuPercent) }}</b><span>{{ overview.formatNumber(overview.capacity.cpuHoursAllocated - overview.capacity.cpuHoursUsed) }} h remaining</span></footer></article>
      <article class="metric"><div class="metric-top"><span>GPU FACILITY CONSUMED</span><span class="metric-tag">MONTH TO DATE</span></div><strong>{{ overview.formatNumber(overview.capacity.gpuHoursUsed) }} <small>/ {{ overview.formatNumber(overview.capacity.gpuHoursAllocated) }} h</small></strong><div class="meter gpu"><i :style="{width: percent(overview.gpuPercent)}"></i></div><footer><b>{{ percent(overview.gpuPercent) }}</b><span>{{ overview.formatNumber(overview.capacity.gpuHoursAllocated - overview.capacity.gpuHoursUsed) }} h remaining</span></footer></article>
      <article class="metric"><div class="metric-top"><span>ACTIVE VIRTUAL MACHINES</span><span class="metric-tag">CURRENT</span></div><strong>{{ overview.capacity.activeVms }} <small>/ {{ overview.capacity.vmLimit }} VMs</small></strong><div class="meter neutral"><i :style="{width: percent(overview.capacity.activeVms / overview.capacity.vmLimit * 100)}"></i></div><footer><b>{{ overview.capacity.vmLimit - overview.capacity.activeVms }} slots free</b><span>Concurrent running limit</span></footer></article>
      <article class="metric"><div class="metric-top"><span>DATABASES</span><span class="metric-tag">CURRENT</span></div><strong>{{ overview.capacity.databases }} <small>/ {{ overview.capacity.databaseLimit }}</small></strong><div class="meter neutral"><i :style="{width: percent(overview.capacity.databases / overview.capacity.databaseLimit * 100)}"></i></div><footer><b>{{ overview.capacity.databaseLimit - overview.capacity.databases }} available</b><span>Provisioning limit</span></footer></article>
    </section>

    <section class="main-grid">
      <div class="column">
        <section class="panel">
          <div class="panel-heading"><div><h2>Operational workload</h2><p>Resources currently associated with this organization.</p></div><button class="text-button" @click="$router.push('/org/infrastructure')">All infrastructure →</button></div>
          <div class="workload-list"><div v-for="item in overview.workloads" :key="item.id" class="workload-row">
            <div class="service-icon" :class="item.service.toLowerCase()">{{ item.service === 'EC2' ? 'VM' : item.service === 'RDS' ? 'DB' : item.service === 'S3' ? 'S3' : item.service === 'Lambda' ? 'λ' : 'ML' }}</div>
            <div class="workload-info"><strong>{{ item.name }}</strong><span>{{ item.id }} · {{ item.usage }}</span></div><div class="workload-owner">{{ item.owner }}</div><span class="state" :class="stateClass(item.state)">{{ item.state }}</span>
          </div></div>
        </section>
        <section class="panel">
          <div class="panel-heading"><div><h2>Recent organization activity</h2><p>Security-relevant and infrastructure events.</p></div><button class="text-button" @click="$router.push('/org/audit-logs')">Open audit log →</button></div>
          <div class="activity-list"><div v-for="event in overview.activity" :key="event.id" class="activity-row"><span class="activity-dot" :class="event.level"></span><time>{{ event.time }}</time><div><strong>{{ event.actor }}</strong> {{ event.action }} <b>{{ event.target }}</b><small>{{ event.detail }}</small></div></div></div>
        </section>
      </div>
      <aside class="column">
        <section class="panel request-panel">
          <div class="panel-heading"><div><h2>Resource requests</h2><p>Employee requests awaiting a decision.</p></div><span class="count">{{ overview.pendingRequests }}</span></div>
          <div v-for="request in overview.requests" :key="request.id" class="request-row"><div class="request-line"><strong>{{ request.id }}</strong><span :class="stateClass(request.state)">{{ request.state }}</span></div><b>{{ request.summary }}</b><div class="request-meta"><span>{{ request.requester }} · {{ request.requestedAt }}</span><em v-if="request.impact==='High'">HIGH IMPACT</em></div></div>
          <button class="wide-button" @click="$router.push('/org/resource-requests')">Review resource requests</button>
        </section>
        <section class="panel">
          <div class="panel-heading"><div><h2>Allocation posture</h2><p>Consumption against monthly facility limits.</p></div></div>
          <div class="allocation-row"><div><span>CPU hours</span><b>{{ percent(overview.cpuPercent) }}</b></div><div class="meter"><i :style="{width: percent(overview.cpuPercent)}"></i></div></div>
          <div class="allocation-row"><div><span>GPU hours</span><b>{{ percent(overview.gpuPercent) }}</b></div><div class="meter gpu"><i :style="{width: percent(overview.gpuPercent)}"></i></div></div>
          <div class="allocation-row"><div><span>Storage capacity</span><b>{{ percent(overview.capacity.storageUsedGb / overview.capacity.storageLimitGb * 100) }}</b></div><div class="meter neutral"><i :style="{width: percent(overview.capacity.storageUsedGb / overview.capacity.storageLimitGb * 100)}"></i></div></div>
          <div class="allocation-note">Resource-hour allowances are separate from monetary billing. Check the Billing page for rated charges and invoices.</div>
        </section>
        <section class="panel governance-panel">
          <div class="panel-heading"><div><h2>Governance checkpoints</h2><p>Items that may affect facility review.</p></div></div>
          <div v-for="c in overview.checkpoints" :key="c.title" class="checkpoint">
            <span class="checkpoint-icon" :class="c.tone">{{ c.tone === 'warning' ? '!' : '✓' }}</span>
            <div><b>{{ c.title }}</b><small>{{ c.detail }}</small></div>
            <button @click="$router.push(c.route)">{{ c.action }}</button>
          </div>
        </section>
      </aside>
    </section>
    <p class="data-note">Demonstration data. Production figures should be sourced from organization, IAM, resource scheduler, metering and audit APIs. This is a decision summary, not the authoritative telemetry view.</p>
  </main>
</template>

<style scoped>
*{box-sizing:border-box}.org-page{padding:23px 27px 30px;color:#242424;font-family:Arial,sans-serif;max-width:1600px;margin:auto}.page-header{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;margin-bottom:17px}.eyebrow{font-size:9px;letter-spacing:.15em;color:#888;font-weight:800}.page-header h1{font-size:24px;margin:5px 0 6px;letter-spacing:-.03em}.page-header p{font-size:11px;color:#777;margin:0}.header-actions{display:flex;align-items:center;gap:12px}.environment{font-size:9px;font-weight:800;letter-spacing:.08em;color:#4c7c59;display:flex;align-items:center;gap:6px}.environment i{width:7px;height:7px;background:#3b9b5f;border-radius:50%}.primary-button{border:0;background:#e9a817;color:#171717;padding:10px 13px;font-size:10px;font-weight:800;cursor:pointer}.primary-button span{font-size:15px;margin-left:10px}.identity-strip{display:flex;align-items:center;gap:13px;background:#fff;border:1px solid #dedede;padding:12px 15px;margin-bottom:13px}.org-mark{width:31px;height:31px;display:grid;place-items:center;background:#e9a817;font-weight:900}.identity-main{display:flex;flex-direction:column;gap:4px;flex:1}.identity-main strong{font-size:11px}.identity-main span,.identity-meta small{font-size:9px;color:#888}.identity-meta{display:flex;flex-direction:column;gap:5px;padding-left:22px;border-left:1px solid #e7e7e7;min-width:145px}.identity-meta b{font-size:10px}.identity-meta b.review{color:#a16c00}.metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:11px;margin-bottom:13px}.metric{background:#fff;border:1px solid #dedede;padding:13px 14px;min-width:0}.metric-top{display:flex;justify-content:space-between;gap:5px;align-items:center}.metric-top>span:first-child{font-size:9px;color:#777;font-weight:800;letter-spacing:.07em}.metric-tag{font-size:8px;color:#999;white-space:nowrap}.metric>strong{display:block;font-size:23px;margin:11px 0 10px;letter-spacing:-.04em}.metric>strong small{font-size:11px;color:#888;font-weight:500;letter-spacing:0}.meter{height:5px;background:#ededed;overflow:hidden}.meter i{display:block;height:100%;background:#d99b16}.meter.gpu i{background:#bd7920}.meter.neutral i{background:#64748b}.metric footer{display:flex;justify-content:space-between;gap:6px;margin-top:8px;font-size:9px;color:#888}.metric footer b{color:#444}.main-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,.85fr);gap:13px}.column{display:grid;align-content:start;gap:13px;min-width:0}.panel{background:#fff;border:1px solid #dedede;padding:15px;min-width:0}.panel-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px}.panel-heading h2{font-size:13px;margin:0 0 4px}.panel-heading p{font-size:10px;color:#888;margin:0}.text-button{border:0;background:none;color:#986a08;font-size:9px;font-weight:800;white-space:nowrap;cursor:pointer}.workload-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #eee}.service-icon{width:29px;height:29px;display:grid;place-items:center;font-size:9px;font-weight:900;background:#f3f1ec;color:#555;flex:none}.service-icon.ec2{background:#fff5df;color:#9b6b00}.service-icon.rds{background:#edf2f8;color:#526d8a}.service-icon.s3{background:#eff5ee;color:#4c7651}.service-icon.lambda{background:#f5effa;color:#82539b}.workload-info{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.workload-info strong{font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.workload-info span{font-size:9px;color:#888;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.workload-owner{font-size:9px;color:#777;width:42px}.state,.request-line span{font-size:8px;font-weight:800;padding:4px 6px;white-space:nowrap}.state.running,.request-line span.approved{color:#287648;background:#edf7f0}.state.provisioning{color:#986b08;background:#fff7e5}.state.degraded,.state.stopped,.request-line span.rejected{color:#a33c34;background:#fff0ef}.request-line span.pending{color:#956708;background:#fff6df}.request-row{padding:10px 0;border-top:1px solid #eee}.request-line{display:flex;justify-content:space-between;align-items:center;margin-bottom:7px}.request-line strong{font-size:9px;color:#777}.request-row>b{font-size:10px}.request-meta{display:flex;justify-content:space-between;gap:6px;margin-top:7px;color:#888;font-size:9px}.request-meta em{font-style:normal;color:#a16c00;font-size:8px;font-weight:800}.wide-button{width:100%;border:1px solid #d5d5d5;background:#fafafa;padding:9px;margin-top:9px;font-size:9px;font-weight:800;cursor:pointer}.activity-row{display:grid;grid-template-columns:8px 62px 1fr;gap:9px;padding:9px 0;border-top:1px solid #eee;font-size:9px;line-height:1.5}.activity-dot{width:6px;height:6px;border-radius:50%;margin-top:4px;background:#8493a3}.activity-dot.warning{background:#d69a17}.activity-dot.security{background:#bb6656}.activity-row time{font-variant-numeric:tabular-nums;color:#999}.activity-row div{color:#555}.activity-row strong,.activity-row b{color:#252525}.activity-row small{display:block;color:#999;font-size:9px}.allocation-row{margin:13px 0}.allocation-row>div:first-child{display:flex;justify-content:space-between;margin-bottom:7px;font-size:10px}.allocation-row span{color:#666}.allocation-note{font-size:9px;line-height:1.5;color:#888;background:#f7f7f7;padding:9px;margin-top:13px}.count{background:#fff2d5;color:#986b08;padding:5px 8px;font-size:10px;font-weight:800}.checkpoint{display:flex;align-items:flex-start;gap:9px;padding:10px 0;border-top:1px solid #eee}.checkpoint-icon{width:20px;height:20px;display:grid;place-items:center;border-radius:50%;background:#edf6ef;color:#39794c;font-size:10px;font-weight:800;flex:none}.checkpoint-icon.warning{background:#fff5df;color:#a16c00}.checkpoint>div{display:flex;flex-direction:column;gap:4px;flex:1}.checkpoint b{font-size:9px}.checkpoint small{font-size:9px;line-height:1.4;color:#888}.checkpoint button{border:0;background:none;color:#986a08;font-size:9px;font-weight:800;cursor:pointer}.data-note{font-size:9px;color:#999;margin:13px 0 0}@media(max-width:1000px){.metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.main-grid{grid-template-columns:1fr}}@media(max-width:650px){.org-page{padding:16px}.page-header{align-items:flex-start;flex-direction:column}.header-actions{width:100%;justify-content:space-between}.identity-strip{flex-wrap:wrap}.identity-main{min-width:calc(100% - 55px)}.identity-meta{min-width:calc(50% - 8px);padding:9px 0 0;border-left:0;border-top:1px solid #eee}.metric-grid{gap:8px}.metric{padding:11px}.metric>strong{font-size:19px}.metric footer{flex-direction:column;gap:3px}.workload-owner{display:none}.panel{padding:12px}}
</style>