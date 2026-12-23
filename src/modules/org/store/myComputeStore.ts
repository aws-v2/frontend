
import { defineStore } from 'pinia'

export type ComputeStatus =
  | 'running'
  | 'stopped'
  | 'provisioning'
  | 'failed'

export interface ComputeInstance {
  id: string
  organizationId: string
  name: string
  image: string
  vcpus: number
  memoryGb: number
  storageGb: number
  status: ComputeStatus
  privateIp?: string
  region: string
  createdAt: string
}

type ComputeAction = 'start' | 'stop' | 'restart'

export const useMyComputeStore = defineStore('myCompute', {
  state: () => ({
    instances: [] as ComputeInstance[],
    loading: false,
    error: null as string | null,
    activeOrgId: null as string | null,
    busyInstanceIds: [] as string[],
  }),

  getters: {
    runningInstances: (state) =>
      state.instances.filter((item) => item.status === 'running'),

    totalVcpus: (state) =>
      state.instances.reduce((total, item) => total + item.vcpus, 0),

    totalMemory: (state) =>
      state.instances.reduce((total, item) => total + item.memoryGb, 0),

    totalStorage: (state) =>
      state.instances.reduce((total, item) => total + item.storageGb, 0),
  },

  actions: {
    async fetchInstances(organizationId: string) {
      if (!organizationId) return

      this.loading = true
      this.error = null
      this.activeOrgId = organizationId

      try {
        // TODO:
        // GET /api/v1/orgs/{organizationId}/me/compute

        await new Promise((resolve) => setTimeout(resolve, 300))

        this.instances = [
          {
            id: 'vm-dev-014',
            organizationId,
            name: 'Development VM',
            image: 'Ubuntu 22.04',
            vcpus: 4,
            memoryGb: 8,
            storageGb: 60,
            status: 'running',
            privateIp: '10.20.0.14',
            region: 'Nairobi',
            createdAt: '2026-11-12T10:30:00Z',
          },
          {
            id: 'vm-test-006',
            organizationId,
            name: 'Integration Test VM',
            image: 'Ubuntu 22.04',
            vcpus: 2,
            memoryGb: 4,
            storageGb: 40,
            status: 'stopped',
            privateIp: '10.20.0.21',
            region: 'Nairobi',
            createdAt: '2026-11-18T08:15:00Z',
          },
        ]
      } catch (error) {
        this.error = 'Unable to load your compute instances.'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    async changeState(id: string, action: ComputeAction) {
      const instance = this.instances.find((item) => item.id === id)

      if (!instance || this.busyInstanceIds.includes(id)) return

      this.busyInstanceIds.push(id)

      try {
        // TODO:
        // Call the appropriate authorized EC2 lifecycle endpoint.
        // The backend must verify the user's permission and allocation.

        await new Promise((resolve) => setTimeout(resolve, 500))

        if (action === 'start') {
          instance.status = 'running'
        } else if (action === 'stop') {
          instance.status = 'stopped'
        } else if (action === 'restart') {
          instance.status = 'running'
        }
      } catch (error) {
        this.error = `Unable to ${action} instance.`
        console.error(error)
      } finally {
        this.busyInstanceIds = this.busyInstanceIds.filter(
          (instanceId) => instanceId !== id,
        )
      }
    },

    reset() {
      this.instances = []
      this.error = null
      this.loading = false
      this.activeOrgId = null
      this.busyInstanceIds = []
    },
  },
})
