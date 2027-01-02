import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { allocationDefs } from '../config/allocationDefs'
import { useOrgStore } from './orgStore'

export interface Invoice {
  id: string
  number: string
  issueDate: string
  dueDate: string
  amount: number
  status: 'Paid' | 'Due' | 'Overdue' | 'Draft'
}

export interface UsageLine {
  key: string
  label: string
  used: number
  allocated: number
  unit: string
  amount: number
  color: string
}

export interface BillingFacility {
  name: string
  reference: string
  status: string
  startsAt: string
  renewsAt: string
}

export interface BillingAccount {
  holder: string
  reference: string
  paymentTermsDays: number | null
  contactEmail: string
}

interface BillingResponse {
  currency: string
  facility: BillingFacility
  account: BillingAccount
  usage: Omit<UsageLine, 'color'>[]
  invoices: Invoice[]
}

const COLORS: Record<string, string> = {
  cpu_hours: '#d89b16',
  gpu_hours: '#b7791f',
  storage_gb: '#64748b',
  lambda_hours: '#0f766e',
  network_gb: '#475569',
}

const API_URL = import.meta.env.VITE_API_URL ?? ''

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  // Change this if your app keeps the token somewhere else
  const token = localStorage.getItem('token')
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.message ?? `Request failed (${res.status})`)
  }
  return res
}

const monthLabel = (d: Date) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

/** "December 2026" -> "2026-12" */
const toPeriodParam = (label: string) => {
  const d = new Date(`1 ${label}`)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const emptyFacility = (): BillingFacility => ({ name: '', reference: '', status: '', startsAt: '', renewsAt: '' })
const emptyAccount = (): BillingAccount => ({ holder: '', reference: '', paymentTermsDays: null, contactEmail: '' })

export const useBillingStore = defineStore('org-billing', () => {
  const orgStore = useOrgStore()

  const currency = ref('KES')
  const period = ref(monthLabel(new Date()))
  const facility = ref<BillingFacility>(emptyFacility())
  const account = ref<BillingAccount>(emptyAccount())
  const usage = ref<UsageLine[]>([])
  const invoices = ref<Invoice[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  let latestRequest = 0
  let loadedOrgId: string | null = null

  const basePath = (orgId: string) => `/api/orgs/${encodeURIComponent(orgId)}/billing`

  function clear() {
    currency.value = 'KES'
    facility.value = emptyFacility()
    account.value = emptyAccount()
    usage.value = []
    invoices.value = []
    loadedOrgId = null
  }

  async function fetchBilling() {
    const requestId = ++latestRequest
    const orgId = orgStore.activeOrg?.id
    error.value = null

    // Never show one organization's money under another's name
    if (orgId !== loadedOrgId) clear()
    if (!orgId) {
      loading.value = false
      return
    }

    loading.value = true
    usage.value = []
    try {
      const res = await request(`${basePath(orgId)}?period=${toPeriodParam(period.value)}`)
      const data: BillingResponse = await res.json()
      if (requestId !== latestRequest) return

      currency.value = data.currency
      facility.value = data.facility
      account.value = data.account
      usage.value = data.usage.map(u => ({ ...u, color: COLORS[u.key] ?? '#64748b' }))
      invoices.value = data.invoices
      loadedOrgId = orgId
    } catch (e) {
      if (requestId !== latestRequest) return
      error.value = e instanceof Error ? e.message : 'Could not load billing.'
    } finally {
      if (requestId === latestRequest) loading.value = false
    }
  }

  function previousPeriod() {
    const d = new Date(`1 ${period.value}`)
    period.value = monthLabel(new Date(d.getFullYear(), d.getMonth() - 1, 1))
  }

  async function saveAccount(details: Pick<BillingAccount, 'holder' | 'contactEmail'>) {
    const orgId = orgStore.activeOrg?.id
    if (!orgId) return
    const res = await request(`${basePath(orgId)}/account`, { method: 'PUT', body: JSON.stringify(details) })
    const updated: BillingAccount = await res.json()
    if (loadedOrgId === orgId) account.value = updated
  }

  async function downloadInvoice(invoice: Invoice) {
    const orgId = orgStore.activeOrg?.id
    if (!orgId) return
    const res = await request(`${basePath(orgId)}/invoices/${encodeURIComponent(invoice.id)}/pdf`)
    const url = URL.createObjectURL(await res.blob())
    const a = document.createElement('a')
    a.href = url
    a.download = `${invoice.number}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalUsed = computed(() => usage.value.reduce((sum, item) => sum + item.amount, 0))
  const outstanding = computed(() => invoices.value
    .filter(item => item.status === 'Due' || item.status === 'Overdue')
    .reduce((sum, item) => sum + item.amount, 0))
  const paid = computed(() => invoices.value
    .filter(item => item.status === 'Paid')
    .reduce((sum, item) => sum + item.amount, 0))

  function formatMoney(value: number) {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency', currency: currency.value, maximumFractionDigits: 0,
    }).format(value)
  }

  // Keep allocationDefs available to billing UI for consistent resource terminology.
  const allocationLabels = computed(() =>
    allocationDefs.reduce<Record<string, string>>((result, item) => {
      result[item.key] = item.label
      return result
    }, {}),
  )

  // Loads on first use, and again when the organization or period changes
  watch([() => orgStore.activeOrg?.id, period], fetchBilling, { immediate: true })

  return {
    currency, period, facility, account, usage, invoices, loading, error,
    totalUsed, outstanding, paid, allocationLabels,
    formatMoney, fetchBilling, previousPeriod, saveAccount, downloadInvoice,
  }
})