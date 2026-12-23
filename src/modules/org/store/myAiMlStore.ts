
import { defineStore } from 'pinia'

export type AiWorkloadType = 'training' | 'inference' | 'endpoint'

export type AiWorkloadStatus =
  | 'running'
  | 'queued'
  | 'completed'
  | 'failed'
  | 'inactive'
  | 'provisioning'

export interface AiMlWorkload {
  id: string
  organizationId: string
  name: string
  type: AiWorkloadType
  model: string
  framework: string
  compute: string
  status: AiWorkloadStatus
  createdAt: string
  updatedAt: string
  lastRunAt?: string
  durationHours?: number
  endpointUrl?: string
}

export const useMyAiMlStore = defineStore('myAiMl', {
  state: () => ({
    workloads: [] as AiMlWorkload[],
    loading: false,
    error: null as string | null,
    activeOrgId: null as string | null,
  }),

  getters: {
    runningWorkloads: (state) =>
      state.workloads.filter((item) => item.status === 'running'),

    trainingJobs: (state) =>
      state.workloads.filter((item) => item.type === 'training'),

    inferenceWorkloads: (state) =>
      state.workloads.filter((item) => item.type === 'inference'),

    endpoints: (state) =>
      state.workloads.filter((item) => item.type === 'endpoint'),

    completedJobs: (state) =>
      state.workloads.filter((item) => item.status === 'completed'),

    totalTrainingHours: (state) =>
      state.workloads
        .filter((item) => item.type === 'training')
        .reduce((total, item) => total + (item.durationHours ?? 0), 0),
  },

  actions: {
    async fetchWorkloads(organizationId: string) {
      if (!organizationId) return

      this.loading = true
      this.error = null
      this.activeOrgId = organizationId

      try {
        // TODO:
        // GET /api/v1/orgs/{organizationId}/me/ai-workloads

        await new Promise((resolve) => setTimeout(resolve, 300))

        this.workloads = [
          {
            id: 'ml-job-001',
            organizationId,
            name: 'Customer Classification Training',
            type: 'training',
            model: 'CustomerClassifier-v1',
            framework: 'PyTorch',
            compute: '2 vCPU · 8 GB RAM',
            status: 'completed',
            createdAt: '2026-12-01T09:00:00Z',
            updatedAt: '2026-12-01T13:30:00Z',
            lastRunAt: '2026-12-01T13:30:00Z',
            durationHours: 4.5,
          },
          {
            id: 'ml-endpoint-001',
            organizationId,
            name: 'Customer Classification API',
            type: 'endpoint',
            model: 'CustomerClassifier-v1',
            framework: 'ONNX Runtime',
            compute: '2 vCPU · 4 GB RAM',
            status: 'running',
            createdAt: '2026-12-03T10:00:00Z',
            updatedAt: '2026-12-22T08:00:00Z',
            endpointUrl: 'https://ml-api.serwin.internal/v1/classify',
          },
          {
            id: 'ml-job-002',
            organizationId,
            name: 'Image Recognition Experiment',
            type: 'training',
            model: 'ImageClassifier-v2',
            framework: 'PyTorch',
            compute: '4 vCPU · 16 GB RAM',
            status: 'queued',
            createdAt: '2026-12-22T11:00:00Z',
            updatedAt: '2026-12-22T11:00:00Z',
            durationHours: 0,
          },
        ]
      } catch (error) {
        this.error = 'Unable to load your AI and ML workloads.'
        console.error(error)
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.workloads = []
      this.loading = false
      this.error = null
      this.activeOrgId = null
    },
  },
})
