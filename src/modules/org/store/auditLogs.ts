import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { auditEventDefinitions, type AuditCategory, type AuditSeverity } from '../config/auditEvents'
import { useOrgStore } from './orgStore'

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

interface AuditPage {
  events: AuditEvent[]
  nextCursor: string | null
}

const PAGE_SIZE = 500
const MAX_EVENTS = 2000

const API_URL = import.meta.env.VITE_API_URL ?? ''

async function api<T>(path: string): Promise<T> {
  // Change this if your app keeps the token somewhere else
  const token = localStorage.getItem('token')
  const res = await fetch(`${API_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.message ?? `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

/** The calendar day in the viewer's time zone, as YYYY-MM-DD */
const localDay = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const useAuditLogsStore = defineStore('org-audit-logs', () => {
  const orgStore = useOrgStore()

  const events = ref<AuditEvent[]>([])
  const search = ref('')
  const category = ref<AuditCategory>('All events')
  const severity = ref<'All' | AuditSeverity>('All')
  const actor = ref('All')
  const dateFrom = ref('')
  const dateTo = ref('')
  const selectedEvent = ref<AuditEvent | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  /** True when more events exist than were loaded */
  const truncated = ref(false)

  let latestRequest = 0
  let loadedOrgId: string | null = null

  async function fetchEvents() {
    const requestId = ++latestRequest
    const orgId = orgStore.activeOrg?.id
    error.value = null

    // Never show one organization's activity under another's name
    if (orgId !== loadedOrgId) {
      events.value = []
      selectedEvent.value = null
      truncated.value = false
      loadedOrgId = null
    }
    if (!orgId) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      const query = new URLSearchParams({ limit: String(PAGE_SIZE) })
      if (dateFrom.value) query.set('from', new Date(`${dateFrom.value}T00:00:00`).toISOString())
      if (dateTo.value) query.set('to', new Date(`${dateTo.value}T23:59:59.999`).toISOString())

      const loaded: AuditEvent[] = []
      let cursor: string | null = null
      do {
        if (cursor) query.set('cursor', cursor)
        const page: AuditPage = await api<AuditPage>(
          `/api/orgs/${encodeURIComponent(orgId)}/audit-events?${query}`)
        if (requestId !== latestRequest) return
        loaded.push(...page.events)
        cursor = page.nextCursor
      } while (cursor && loaded.length < MAX_EVENTS)

      events.value = loaded
      truncated.value = cursor !== null
      loadedOrgId = orgId
    } catch (e) {
      if (requestId !== latestRequest) return
      events.value = []
      truncated.value = false
      error.value = e instanceof Error ? e.message : 'Could not load audit logs.'
    } finally {
      if (requestId === latestRequest) loading.value = false
    }
  }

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
    const date = localDay(event.timestamp)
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
    // A leading quote stops spreadsheets running user-supplied text as a formula
    const escape = (value: string) => {
      const text = String(value)
      const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
      return `"${safe.replace(/"/g, '""')}"`
    }
    const csv = [header, ...rows].map(row => row.map(escape).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'serwin-organization-audit-logs.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  // Loads on first use, and again when the organization or date range changes
  watch([() => orgStore.activeOrg?.id, dateFrom, dateTo], fetchEvents, { immediate: true })

  return {
    events, search, category, severity, actor, dateFrom, dateTo, selectedEvent,
    loading, error, truncated,
    fetchEvents, filteredEvents, definition, openEvent, closeEvent, clearFilters, exportCsv,
  }
})