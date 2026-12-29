import { defineStore } from 'pinia'
import apiClient from '@/shared/api/apiClient'

export interface ComputeInstance {
  id: string
  name: string
  status: string            // running | stopped | starting | stopping | provisioning | failed
  vcpu: number
  memoryGb: number
  diskGb: number
  gpuCount: number
  gpuModel: string | null
  image: string
  privateIp: string | null
  publicIp: string | null
  region: string
  createdByMe: boolean
  assignedToMe: boolean
  launchedAt: string | null
  createdAt: string
  startBlockedReason: string | null
}

export interface ComputeAllocation {
  key: string
  label: string
  unit: string
  allocated: number
  used: number
}

const emptySummary = () => ({ total: 0, running: 0, stopped: 0, gpu: 0 })
const emptyCaps = () => ({ canStart: false, canStop: false, canProvision: false, canProvisionGpu: false })

export const useMyComputeStore = defineStore('orgMyCompute', {
  state: () => ({
    activeOrgId: null as string | null,
    loading: false,
    error: null as string | null,
    actionError: null as string | null,
    busyIds: [] as string[],
    instances: [] as ComputeInstance[],
    allocations: [] as ComputeAllocation[],
    summary: emptySummary(),
    capabilities: emptyCaps(),
  }),

  getters: {
    hasTransitional: (s) =>
      s.instances.some((i) => ['starting', 'stopping', 'provisioning'].includes(i.status)),
  },

  actions: {
    reset() {
      this.activeOrgId = null
      this.loading = false
      this.error = null
      this.actionError = null
      this.busyIds = []
      this.instances = []
      this.allocations = []
      this.summary = emptySummary()
      this.capabilities = emptyCaps()
    },

    /** silent = background refresh: no skeleton, and errors don't replace what is on screen */
    async fetchCompute(organizationId: string, silent = false) {
      if (!organizationId) return
      this.activeOrgId = organizationId
      if (!silent) {
        this.loading = true
        this.error = null
      }

      try {
        const { data } = await apiClient.get(`/org/${organizationId}/me/compute`)
        if (this.activeOrgId !== organizationId) return

        this.instances = data.instances ?? []
        this.allocations = (data.allocations ?? []).map((a: any) => ({
          key: a.key, label: a.label, unit: a.unit, allocated: Number(a.allocated), used: Number(a.used),
        }))
        this.summary = data.summary ?? emptySummary()
        this.capabilities = data.capabilities ?? emptyCaps()
      } catch (e: any) {
        if (this.activeOrgId !== organizationId || silent) return
        this.error = e?.response?.status === 404
          ? "You're not a member of this organization."
          : 'Unable to load your virtual machines.'
        console.error(e)
      } finally {
        if (!silent && this.activeOrgId === organizationId) this.loading = false
      }
    },

    startInstance(organizationId: string, id: string) {
      return this.runAction(organizationId, id, 'start')
    },

    stopInstance(organizationId: string, id: string) {
      return this.runAction(organizationId, id, 'stop')
    },

    async runAction(organizationId: string, id: string, action: 'start' | 'stop') {
      this.actionError = null
      this.busyIds.push(id)
      try {
        const { data } = await apiClient.post(`/org/${organizationId}/me/compute/${id}/${action}`)
        const i = this.instances.findIndex((x) => x.id === id)
        if (i >= 0) this.instances[i] = data
        // limits and counts changed, so refresh everything quietly
        await this.fetchCompute(organizationId, true)
      } catch (e: any) {
        this.actionError =
          e?.response?.data?.message ?? `Could not ${action} this VM. Please try again.`
        await this.fetchCompute(organizationId, true)
      } finally {
        this.busyIds = this.busyIds.filter((x) => x !== id)
      }
    },
  },
})