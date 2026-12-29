import { defineStore } from 'pinia'
import apiClient from '@/shared/api/apiClient'

export interface DatabaseSummary {
  id: string
  name: string
  engine: string                // postgresql | mysql | mongodb
  version: string
  status: string                // available | stopped | provisioning | creating | maintenance | failed
  sizeClass: string
  vcpu: number
  memoryGb: number
  storageAllocatedGb: number
  storageUsedGb: number
  host: string | null
  port: number
  region: string
  createdByMe: boolean
  assignedToMe: boolean
  lastBackupAt: string | null
  createdAt: string
}

export interface DatabaseBackup {
  id: string
  createdAt: string
  sizeGb: number
  status: string                // completed | running | failed
  kind: string                  // automatic | manual
}

export interface DatabaseDetails extends DatabaseSummary {
  databaseName: string
  username: string
  tls: boolean
  canConnect: boolean
  connections: number
  maxConnections: number
  cpuPercent: number
  memoryPercent: number
  backupRetentionDays: number
  backupWindow: string | null
  maintenanceWindow: string | null
  backups: DatabaseBackup[]
}

export interface DatabaseAllocation {
  key: string
  label: string
  unit: string
  allocated: number
  used: number
}

/** Failed, in maintenance, or more than 85% full */
export const needsAttention = (d: DatabaseSummary) =>
  d.status === 'failed' || d.status === 'maintenance' ||
  (d.storageAllocatedGb > 0 && d.storageUsedGb / d.storageAllocatedGb >= 0.85)

export const useMyDatabasesStore = defineStore('orgMyDatabases', {
  state: () => ({
    activeOrgId: null as string | null,
    loading: false,
    error: null as string | null,
    databases: [] as DatabaseSummary[],
    allocations: [] as DatabaseAllocation[],
    capabilities: { canProvision: false, canConnect: false },

    details: {} as Record<string, DatabaseDetails>,
    detailLoading: false,
    detailError: null as 'not_found' | 'failed' | null,
  }),

  getters: {
    summary: (s) => ({
      total: s.databases.length,
      online: s.databases.filter((d) => d.status === 'available').length,
      stopped: s.databases.filter((d) => d.status === 'stopped').length,
      attention: s.databases.filter(needsAttention).length,
      storageUsedGb: s.databases.reduce((sum, d) => sum + d.storageUsedGb, 0),
      storageAllocatedGb: s.databases.reduce((sum, d) => sum + d.storageAllocatedGb, 0),
    }),
    hasTransitional: (s) =>
      s.databases.some((d) => ['provisioning', 'creating'].includes(d.status)),
  },

  actions: {
    reset() {
      this.activeOrgId = null
      this.loading = false
      this.error = null
      this.databases = []
      this.allocations = []
      this.capabilities = { canProvision: false, canConnect: false }
      this.details = {}
      this.detailLoading = false
      this.detailError = null
    },

    /** silent = background refresh: no skeleton, and errors don't replace what is on screen */
    async fetchDatabases(organizationId: string, silent = false) {
      if (!organizationId) return
      this.activeOrgId = organizationId
      if (!silent) {
        this.loading = true
        this.error = null
      }

      try {
        const { data } = await apiClient.get(`/org/${organizationId}/me/databases`)
        if (this.activeOrgId !== organizationId) return

        this.databases = (data.databases ?? []).map((d: any) => ({
          ...d,
          storageAllocatedGb: Number(d.storageAllocatedGb),
          storageUsedGb: Number(d.storageUsedGb),
          memoryGb: Number(d.memoryGb),
        }))
        this.allocations = (data.allocations ?? []).map((a: any) => ({
          key: a.key, label: a.label, unit: a.unit, allocated: Number(a.allocated), used: Number(a.used),
        }))
        this.capabilities = data.capabilities ?? { canProvision: false, canConnect: false }
      } catch (e: any) {
        if (this.activeOrgId !== organizationId || silent) return
        this.error = e?.response?.status === 404
          ? "You're not a member of this organization."
          : 'Unable to load your databases.'
        console.error(e)
      } finally {
        if (!silent && this.activeOrgId === organizationId) this.loading = false
      }
    },

    async fetchDatabase(organizationId: string, databaseId: string) {
      this.detailLoading = true
      this.detailError = null
      try {
        const { data } = await apiClient.get(`/org/${organizationId}/me/databases/${databaseId}`)
        this.details[databaseId] = {
          ...data,
          storageAllocatedGb: Number(data.storageAllocatedGb),
          storageUsedGb: Number(data.storageUsedGb),
          memoryGb: Number(data.memoryGb),
          backups: (data.backups ?? []).map((b: any) => ({ ...b, sizeGb: Number(b.sizeGb) })),
        }
      } catch (e: any) {
        this.detailError = e?.response?.status === 404 ? 'not_found' : 'failed'
        console.error(e)
      } finally {
        this.detailLoading = false
      }
    },
  },
})