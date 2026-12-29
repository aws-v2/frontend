
import { defineStore } from 'pinia'
import apiClient from '@/shared/api/apiClient'

export type DashboardRequestStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'provisioning'

export interface DashboardAllocation {
  key: string
  label: string
  unit: string
  allocated: number
  used: number
}

export interface DashboardResourceSummary {
  compute: number
  databases: number
  storageBuckets: number
  functions: number
  aiWorkloads: number
}

export interface DashboardRequest {
  id: string
  title: string
  resourceType: string
  requestedAt: string
  status: DashboardRequestStatus
}

export interface DashboardActivity {
  id: string
  title: string
  description: string
  resourceType: string
  createdAt: string
  status: string
}

export const useMyDashboardStore = defineStore('myDashboard', {
  state: () => ({
    resources: {
      compute: 0,
      databases: 0,
      storageBuckets: 0,
      functions: 0,
      aiWorkloads: 0,
    } as DashboardResourceSummary,

    allocations: [] as DashboardAllocation[],

    requests: [] as DashboardRequest[],

    activities: [] as DashboardActivity[],

    loading: false,
    error: null as string | null,
    activeOrgId: null as string | null,
  }),

  getters: {
    pendingRequests: (state) =>
      state.requests.filter(
        (request) => request.status === 'pending',
      ),

    activeRequests: (state) =>
      state.requests.filter(
        (request) =>
          request.status === 'pending' ||
          request.status === 'approved' ||
          request.status === 'provisioning',
      ),

    totalResources: (state) =>
      Object.values(state.resources).reduce(
        (total, count) => total + count,
        0,
      ),
  },

  actions: {
  async fetchDashboard(organizationId: string) {
  if (!organizationId) return

  this.loading = true
  this.error = null
  this.activeOrgId = organizationId

  try {
    const { data } = await apiClient.get(`/org/${organizationId}/me/dashboard`)

    // The user switched organization while this was loading: let the newer call win
    if (this.activeOrgId !== organizationId) return

    this.resources = {
      compute: Number(data.resources?.compute ?? 0),
      databases: Number(data.resources?.databases ?? 0),
      storageBuckets: Number(data.resources?.storageBuckets ?? 0),
      functions: Number(data.resources?.functions ?? 0),
      aiWorkloads: Number(data.resources?.aiWorkloads ?? 0),
    }

    this.allocations = (data.allocations ?? []).map((a: any) => ({
      key: a.key,
      label: a.label,
      unit: a.unit,
      allocated: Number(a.allocated),
      used: Number(a.used),
    }))

    // Newest first, as the backend sends them
    this.requests = data.requests ?? []
    this.activities = data.activities ?? []
  } catch (error: any) {
    if (this.activeOrgId !== organizationId) return

    const status = error?.response?.status
    this.error = status === 404
      ? "You're not a member of this organization."
      : 'Unable to load your dashboard.'
    console.error(error)
  } finally {
    if (this.activeOrgId === organizationId) this.loading = false
  }
},

    reset() {
      this.resources = {
        compute: 0,
        databases: 0,
        storageBuckets: 0,
        functions: 0,
        aiWorkloads: 0,
      }

      this.allocations = []
      this.requests = []
      this.activities = []
      this.loading = false
      this.error = null
      this.activeOrgId = null
    },
  },
})
