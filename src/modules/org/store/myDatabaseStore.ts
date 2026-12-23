
import { defineStore } from 'pinia'

export type DatabaseStatus =
  | 'running'
  | 'stopped'
  | 'provisioning'
  | 'failed'

export interface DatabaseInstance {
  id: string
  organizationId: string
  name: string
  engine: string
  version: string
  size: string
  status: DatabaseStatus
  endpoint: string
  port: number
  createdAt: string
}

export const useMyDatabaseStore = defineStore('myDatabase', {
  state: () => ({
    databases: [] as DatabaseInstance[],
    loading: false,
    error: null as string | null,
    activeOrgId: null as string | null,
  }),

  getters: {
    runningDatabases: (state) =>
      state.databases.filter((db) => db.status === 'running'),

    engines: (state) =>
      [...new Set(state.databases.map((db) => db.engine))],
  },

  actions: {
    async fetchDatabases(organizationId: string) {
      if (!organizationId) return

      this.loading = true
      this.error = null
      this.activeOrgId = organizationId

      try {
        // TODO:
        // GET /api/v1/orgs/{organizationId}/me/databases

        await new Promise((resolve) => setTimeout(resolve, 300))

        this.databases = [
          {
            id: 'db-001',
            organizationId,
            name: 'Reporting Database',
            engine: 'PostgreSQL',
            version: '17',
            size: 'db.small',
            status: 'running',
            endpoint: 'reporting-db.internal.serwin',
            port: 5432,
            createdAt: '2026-11-10T09:00:00Z',
          },
          {
            id: 'db-002',
            organizationId,
            name: 'Test Database',
            engine: 'PostgreSQL',
            version: '16',
            size: 'db.micro',
            status: 'stopped',
            endpoint: 'test-db.internal.serwin',
            port: 5432,
            createdAt: '2026-11-15T11:30:00Z',
          },
        ]
      } catch (error) {
        this.error = 'Unable to load your databases.'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.databases = []
      this.loading = false
      this.error = null
      this.activeOrgId = null
    },
  },
})
