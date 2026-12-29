import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type WorkloadType = 'training' | 'inference' | 'notebook'
export type WorkloadStatus = 'running' | 'completed' | 'queued' | 'failed' | 'stopped'

export interface AiWorkload {
  id: string
  name: string
  type: WorkloadType
  model: string
  framework: string
  vcpu: number
  memoryGb: number
  gpu: number
  status: WorkloadStatus
  updatedAt: string
  endpointUrl?: string
}

export interface AiAllocation {
  id: string
  label: string
  used: number
  limit: number
  unit?: string
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

const mockWorkloads = (): AiWorkload[] => [
  { id: 'ai-7f21', name: 'support-classifier', type: 'inference', model: 'DistilBERT', framework: 'PyTorch', vcpu: 4, memoryGb: 16, gpu: 0, status: 'running', updatedAt: hoursAgo(2), endpointUrl: 'https://api.example.com/v1/support-classifier' },
  { id: 'ai-3b90', name: 'demand-forecast', type: 'training', model: 'XGBoost', framework: 'Scikit-learn', vcpu: 8, memoryGb: 32, gpu: 0, status: 'completed', updatedAt: hoursAgo(26) },
  { id: 'ai-9c44', name: 'vision-finetune', type: 'training', model: 'ResNet-50', framework: 'TensorFlow', vcpu: 16, memoryGb: 64, gpu: 1, status: 'queued', updatedAt: hoursAgo(5) },
  { id: 'ai-1d08', name: 'research-notebook', type: 'notebook', model: 'Custom', framework: 'Jupyter', vcpu: 2, memoryGb: 8, gpu: 0, status: 'stopped', updatedAt: hoursAgo(72) },
]

const mockAllocation = (): AiAllocation[] => [
  { id: 'vcpu', label: 'vCPUs', used: 4, limit: 32 },
  { id: 'memory', label: 'Memory', used: 16, limit: 128, unit: 'GB' },
  { id: 'gpu', label: 'GPUs', used: 0, limit: 2 },
]

export const useMyAiMlStore = defineStore('myAiMl', () => {
  const workloads = ref<AiWorkload[]>([])
  const allocation = ref<AiAllocation[] | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  let requestId = 0

  const running = computed(() => workloads.value.filter((w) => w.status === 'running'))

  async function fetchWorkloads(orgId: string) {
    const current = ++requestId
    loading.value = true
    error.value = null
    try {
      // TODO: replace with your API call, using orgId
      await new Promise((resolve) => setTimeout(resolve, 400))
      if (current !== requestId) return
      workloads.value = mockWorkloads()
      allocation.value = mockAllocation()
    } catch (e) {
      if (current === requestId) error.value = e instanceof Error ? e.message : 'Could not load workloads.'
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  function reset() {
    requestId++
    workloads.value = []
    allocation.value = null
    loading.value = false
    error.value = null
  }

  return { workloads, allocation, loading, error, running, fetchWorkloads, reset }
})