
import { defineStore } from 'pinia'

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
        // TODO:
        // GET /api/v1/orgs/{organizationId}/me/dashboard
        //
        // The backend should aggregate only resources, allocations,
        // requests and activity visible to the authenticated employee.

        await new Promise((resolve) => setTimeout(resolve, 300))

        this.resources = {
          compute: 2,
          databases: 1,
          storageBuckets: 2,
          functions: 2,
          aiWorkloads: 1,
        }

        this.allocations = [
          {
            key: 'vcpu',
            label: 'Compute',
            unit: 'vCPU',
            allocated: 8,
            used: 6,
          },
          {
            key: 'memory',
            label: 'Memory',
            unit: 'GB',
            allocated: 16,
            used: 12,
          },
          {
            key: 'storage',
            label: 'Storage',
            unit: 'GB',
            allocated: 100,
            used: 42.6,
          },
        ]

        this.requests = [
          {
            id: 'req-001',
            title: 'Additional development VM',
            resourceType: 'Compute',
            requestedAt: '2026-12-21T09:30:00Z',
            status: 'pending',
          },
          {
            id: 'req-002',
            title: 'Additional storage allocation',
            resourceType: 'Storage',
            requestedAt: '2026-12-18T14:00:00Z',
            status: 'provisioning',
          },
        ]

        this.activities = [
          {
            id: 'activity-001',
            title: 'Virtual machine started',
            description: 'Development VM was started.',
            resourceType: 'Compute',
            createdAt: '2026-12-22T10:30:00Z',
            status: 'completed',
          },
          {
            id: 'activity-002',
            title: 'Function deployed',
            description: 'image-thumbnail was deployed successfully.',
            resourceType: 'Functions',
            createdAt: '2026-12-21T15:20:00Z',
            status: 'completed',
          },
          {
            id: 'activity-003',
            title: 'Resource request submitted',
            description: 'Additional development VM requested.',
            resourceType: 'Compute',
            createdAt: '2026-12-21T09:30:00Z',
            status: 'pending',
          },
          {
            id: 'activity-004',
            title: 'Model training completed',
            description: 'CustomerClassifier-v1 training completed.',
            resourceType: 'AI & ML',
            createdAt: '2026-12-01T13:30:00Z',
            status: 'completed',
          },
        ]
      } catch (error) {
        this.error = 'Unable to load your dashboard.'
        console.error(error)
      } finally {
        this.loading = false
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
