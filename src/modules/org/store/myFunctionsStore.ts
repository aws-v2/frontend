
import { defineStore } from 'pinia'

export type FunctionStatus =
  | 'active'
  | 'inactive'
  | 'provisioning'
  | 'failed'
  | 'queued'

export interface FunctionWorkload {
  id: string
  organizationId: string
  name: string
  runtime: string
  handler: string
  memoryMb: number
  timeoutSeconds: number
  invocations30d: number
  lastInvokedAt?: string
  status: FunctionStatus
  version: string
  createdAt: string
}

export const useMyFunctionsStore = defineStore('myFunctions', {
  state: () => ({
    functions: [] as FunctionWorkload[],
    loading: false,
    error: null as string | null,
    activeOrgId: null as string | null,
  }),

  getters: {
    activeFunctions: (state) =>
      state.functions.filter((fn) => fn.status === 'active'),

    totalInvocations: (state) =>
      state.functions.reduce(
        (total, fn) => total + fn.invocations30d,
        0,
      ),

    runtimes: (state) =>
      [...new Set(state.functions.map((fn) => fn.runtime))],
  },

  actions: {
    async fetchFunctions(organizationId: string) {
      if (!organizationId) return

      this.loading = true
      this.error = null
      this.activeOrgId = organizationId

      try {
        // TODO:
        // GET /api/v1/orgs/{organizationId}/me/functions

        await new Promise((resolve) => setTimeout(resolve, 300))

        this.functions = [
          {
            id: 'fn-001',
            organizationId,
            name: 'report-export',
            runtime: 'Python 3.10',
            handler: 'main.handler',
            memoryMb: 512,
            timeoutSeconds: 60,
            invocations30d: 1842,
            lastInvokedAt: '2026-12-21T15:30:00Z',
            status: 'active',
            version: 'v1',
            createdAt: '2026-11-10T09:00:00Z',
          },
          {
            id: 'fn-002',
            organizationId,
            name: 'image-thumbnail',
            runtime: 'Python 3.10',
            handler: 'thumbnail.handler',
            memoryMb: 256,
            timeoutSeconds: 30,
            invocations30d: 5290,
            lastInvokedAt: '2026-12-22T08:15:00Z',
            status: 'active',
            version: 'v3',
            createdAt: '2026-11-16T11:30:00Z',
          },
          {
            id: 'fn-003',
            organizationId,
            name: 'data-cleanup',
            runtime: 'Python 3.10',
            handler: 'cleanup.handler',
            memoryMb: 1024,
            timeoutSeconds: 120,
            invocations30d: 0,
            status: 'inactive',
            version: 'v1',
            createdAt: '2026-12-01T10:00:00Z',
          },
        ]
      } catch (error) {
        this.error = 'Unable to load your functions.'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.functions = []
      this.loading = false
      this.error = null
      this.activeOrgId = null
    },
  },
})
