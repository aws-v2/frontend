import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { allocationDefs } from '../config/allocationDefs'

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

export const useBillingStore = defineStore('org-billing', () => {
  const currency = ref('KES')
  const period = ref('December 2026')
  const facility = ref({
    name: 'Next Gen Gaming - Infrastructure Facility',
    reference: 'SF-NGG-2026-001',
    status: 'Active',
    startsAt: '2026-12-01',
    renewsAt: '2027-01-01',
  })

  const usage = ref<UsageLine[]>([
    { key: 'cpu_hours', label: 'CPU hours', used: 4820, allocated: 10000, unit: 'h', amount: 9640, color: '#d89b16' },
    { key: 'gpu_hours', label: 'GPU hours', used: 324, allocated: 1000, unit: 'h', amount: 48600, color: '#b7791f' },
    { key: 'storage_gb', label: 'Storage', used: 680, allocated: 2000, unit: 'GB', amount: 6800, color: '#64748b' },
  ])

  const invoices = ref<Invoice[]>([
    { id: 'inv-001', number: 'SER-2026-012', issueDate: '2026-12-01', dueDate: '2026-12-15', amount: 65040, status: 'Due' },
    { id: 'inv-002', number: 'SER-2026-011', issueDate: '2026-11-01', dueDate: '2026-11-15', amount: 48200, status: 'Paid' },
    { id: 'inv-003', number: 'SER-2026-010', issueDate: '2026-10-01', dueDate: '2026-10-15', amount: 39100, status: 'Paid' },
  ])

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

  function updateInvoiceStatus(id: string, status: Invoice['status']) {
    const invoice = invoices.value.find(item => item.id === id)
    if (invoice) invoice.status = status
  }

  // Keep allocationDefs available to billing UI for consistent resource terminology.
  const allocationLabels = computed(() =>
    allocationDefs.reduce<Record<string, string>>((result, item) => {
      result[item.key] = item.label
      return result
    }, {}),
  )

  return {
    currency, period, facility, usage, invoices,
    totalUsed, outstanding, paid, allocationLabels,
    formatMoney, updateInvoiceStatus,
  }
})
