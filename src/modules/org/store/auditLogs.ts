import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { auditEventDefinitions, type AuditCategory, type AuditSeverity } from '../config/auditEvents'

export interface AuditEvent {
  id: string
  type: string
  actor: string
  actorEmail: string
  actorType: 'Founder' | 'Associate' | 'System'
  target: string
  description: string
  resourceId?: string
  ipAddress: string
  timestamp: string
  requestId: string
  metadata?: Record<string, string>
}

const sampleEvents: AuditEvent[] = [
  { id: 'evt-1008', type: 'ec2.vm.crashed', actor: 'Serwin Compute', actorEmail: 'system@serwin', actorType: 'System', target: 'ngg-matchmaking-02', description: 'VM health check failed and the instance was marked as crashed.', resourceId: 'vm-0281', ipAddress: 'Internal', timestamp: '2026-12-22T13:42:00Z', requestId: 'req-82ac', metadata: { host: 'golang-core', reason: 'Guest agent heartbeat timeout' } },
  { id: 'evt-1007', type: 'iam.permission.granted', actor: 'John Kamau', actorEmail: 'john@nextgengaming.com', actorType: 'Founder', target: 'Mike Otieno', description: 'Granted ec2.vm.gpu.provision permission.', ipAddress: '41.90.12.10', timestamp: '2026-12-22T12:18:00Z', requestId: 'req-82ab', metadata: { permission: 'ec2.vm.gpu.provision', scope: 'organization' } },
  { id: 'evt-1006', type: 'ec2.vm.provisioned', actor: 'Serwin Compute', actorEmail: 'system@serwin', actorType: 'System', target: 'ngg-render-01', description: 'VM successfully provisioned after approval by John Kamau.', resourceId: 'vm-0279', ipAddress: 'Internal', timestamp: '2026-12-22T11:50:00Z', requestId: 'req-829f', metadata: { vcpu: '8', memory: '32 GB', gpu: 'gpu-shared' } },
  { id: 'evt-1005', type: 'ec2.vm.requested', actor: 'Mike Otieno', actorEmail: 'mike@nextgengaming.com', actorType: 'Associate', target: 'ngg-render-01', description: 'Requested an 8 vCPU GPU virtual machine.', resourceId: 'request-091', ipAddress: '41.90.12.18', timestamp: '2026-12-22T11:32:00Z', requestId: 'req-829f', metadata: { vcpu: '8', memory: '32 GB', gpu: 'gpu-shared' } },
  { id: 'evt-1004', type: 'rds.database.crashed', actor: 'Serwin RDS', actorEmail: 'system@serwin', actorType: 'System', target: 'ngg-staging-db', description: 'Database became unavailable. Automated recovery was initiated.', resourceId: 'db-0032', ipAddress: 'Internal', timestamp: '2026-12-21T19:05:00Z', requestId: 'req-8291', metadata: { state: 'unavailable', recovery: 'initiated' } },
  { id: 'evt-1003', type: 's3.bucket.created', actor: 'Sarah Wanjiku', actorEmail: 'sarah@nextgengaming.com', actorType: 'Associate', target: 'ngg-game-assets', description: 'Created an object storage bucket.', resourceId: 'bucket-0017', ipAddress: '41.90.12.20', timestamp: '2026-12-21T14:20:00Z', requestId: 'req-8280' },
  { id: 'evt-1002', type: 'lambda.function.deployed', actor: 'Mike Otieno', actorEmail: 'mike@nextgengaming.com', actorType: 'Associate', target: 'matchmaking-worker', description: 'Deployed function version 4.', resourceId: 'fn-0011', ipAddress: '41.90.12.18', timestamp: '2026-12-20T16:14:00Z', requestId: 'req-8260', metadata: { version: '4', runtime: 'python3.10' } },
  { id: 'evt-1001', type: 'member.invited', actor: 'John Kamau', actorEmail: 'john@nextgengaming.com', actorType: 'Founder', target: 'Peter Mwangi', description: 'Invited a new associate to the organization.', ipAddress: '41.90.12.10', timestamp: '2026-12-20T09:00:00Z', requestId: 'req-8240' },
]

export const useAuditLogsStore = defineStore('org-audit-logs', () => {
  const events = ref<AuditEvent[]>(sampleEvents)
  const search = ref('')
  const category = ref<AuditCategory>('All events')
  const severity = ref<'All' | AuditSeverity>('All')
  const actor = ref('All')
  const dateFrom = ref('')
  const dateTo = ref('')
  const selectedEvent = ref<AuditEvent | null>(null)

  function definition(type: string) {
    return auditEventDefinitions[type] ?? {
      label: type, category: 'Organization' as AuditCategory, severity: 'info' as AuditSeverity,
    }
  }

  const filteredEvents = computed(() => events.value.filter(event => {
    const def = definition(event.type)
    const q = search.value.trim().toLowerCase()
    const matchesSearch = !q || [event.actor, event.actorEmail, event.target, event.description, event.type, event.resourceId ?? '']
      .some(value => value.toLowerCase().includes(q))
    const matchesCategory = category.value === 'All events' || def.category === category.value
    const matchesSeverity = severity.value === 'All' || def.severity === severity.value
    const matchesActor = actor.value === 'All' || event.actorType === actor.value
    const date = event.timestamp.slice(0, 10)
    return matchesSearch && matchesCategory && matchesSeverity && matchesActor
      && (!dateFrom.value || date >= dateFrom.value)
      && (!dateTo.value || date <= dateTo.value)
  }))

  function openEvent(event: AuditEvent) { selectedEvent.value = event }
  function closeEvent() { selectedEvent.value = null }
  function clearFilters() {
    search.value = ''
    category.value = 'All events'
    severity.value = 'All'
    actor.value = 'All'
    dateFrom.value = ''
    dateTo.value = ''
  }

  function exportCsv() {
    const header = ['Timestamp', 'Event', 'Actor', 'Actor type', 'Target', 'Description', 'Resource ID', 'Request ID']
    const rows = filteredEvents.value.map(event => [
      event.timestamp, definition(event.type).label, event.actor, event.actorType,
      event.target, event.description, event.resourceId ?? '', event.requestId,
    ])
    const escape = (value: string) => `"${String(value).replace(/"/g, '""')}"`
    const csv = [header, ...rows].map(row => row.map(escape).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'serwin-organization-audit-logs.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return {
    events, search, category, severity, actor, dateFrom, dateTo, selectedEvent,
    filteredEvents, definition, openEvent, closeEvent, clearFilters, exportCsv,
  }
})
