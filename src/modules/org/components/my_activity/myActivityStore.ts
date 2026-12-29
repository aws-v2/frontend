import { ref } from 'vue'
import { defineStore } from 'pinia'

export type ActivityCategory = 'resource' | 'request' | 'access' | 'account' | 'billing'

export const categoryLabels: Record<ActivityCategory, string> = {
  resource: 'Resource', request: 'Request', access: 'Access', account: 'Account', billing: 'Billing',
}

export interface Activity {
  id: string
  category: ActivityCategory
  action: string
  description: string
  occurredAt: string
  status?: string | null
  resourceName?: string | null
  resourceId?: string | null
}

export const useMyActivityStore = defineStore('myActivity', () => {
  const activities = ref<Activity[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  let sequence = 0

  async function fetchActivity(orgId: string) {
    const call = ++sequence
    loading.value = true
    error.value = null
    try {
      // TODO: use your existing API client or token source here
      const res = await fetch(`/api/orgs/${encodeURIComponent(orgId)}/activity`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      if (!res.ok) throw new Error(`Could not load your activity (${res.status}).`)
      const list: Activity[] = await res.json()
      if (call === sequence) activities.value = list
    } catch (e) {
      if (call === sequence) error.value = e instanceof Error ? e.message : 'Could not load your activity.'
    } finally {
      if (call === sequence) loading.value = false
    }
  }

  function reset() {
    sequence++
    activities.value = []
    loading.value = false
    error.value = null
  }

  return { activities, loading, error, fetchActivity, reset }
})
