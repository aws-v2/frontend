
import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ActivityCategory =
    | 'resource'
    | 'request'
    | 'access'
    | 'account'
    | 'billing'

export interface MyActivity {
    id: string
    organizationId: string
    category: ActivityCategory
    action: string
    description: string
    resourceName?: string
    resourceId?: string
    occurredAt: string
    status?: string
}

export const useMyActivityStore = defineStore('myActivity', () => {
    const activities = ref<MyActivity[]>([])
    const loading = ref(false)
    const error = ref<string | null>(null)
    const activeOrgId = ref<string | null>(null)

    async function fetchActivity(organizationId: string) {
        if (!organizationId) return

        if (activeOrgId.value === organizationId && activities.value.length) {
            return
        }

        loading.value = true
        error.value = null
        activeOrgId.value = organizationId

        try {
            // TODO: GET /api/v1/orgs/{organizationId}/me/activity
            //
            // The backend should return only events the authenticated
            // employee is permitted to see.

            activities.value = [
                {
                    id: 'ACT-001',
                    organizationId,
                    category: 'request',
                    action: 'Resource request submitted',
                    description: 'You submitted a request for a development VM.',
                    resourceName: 'Development VM',
                    resourceId: 'REQ-2026-0042',
                    occurredAt: '2026-12-18T09:30:00Z',
                    status: 'Pending',
                },
                {
                    id: 'ACT-002',
                    organizationId,
                    category: 'access',
                    action: 'Workspace access updated',
                    description: 'Your access to the compute service was updated.',
                    occurredAt: '2026-12-16T13:10:00Z',
                    status: 'Updated',
                },
                {
                    id: 'ACT-003',
                    organizationId,
                    category: 'request',
                    action: 'Resource request approved',
                    description: 'Your PostgreSQL database request was approved.',
                    resourceName: 'PostgreSQL database',
                    resourceId: 'REQ-2026-0038',
                    occurredAt: '2026-12-13T08:00:00Z',
                    status: 'Approved',
                },
                {
                    id: 'ACT-004',
                    organizationId,
                    category: 'resource',
                    action: 'Database provisioned',
                    description: 'A database was provisioned following your approved request.',
                    resourceName: 'Reporting database',
                    resourceId: 'db-reporting-01',
                    occurredAt: '2026-12-13T09:20:00Z',
                    status: 'Active',
                },
                {
                    id: 'ACT-005',
                    organizationId,
                    category: 'account',
                    action: 'Profile updated',
                    description: 'Your workspace profile information was updated.',
                    occurredAt: '2026-12-10T15:45:00Z',
                },
                {
                    id: 'ACT-006',
                    organizationId,
                    category: 'request',
                    action: 'Resource request declined',
                    description: 'Your additional storage request was declined.',
                    resourceName: 'Additional object storage',
                    resourceId: 'REQ-2026-0031',
                    occurredAt: '2026-12-06T11:00:00Z',
                    status: 'Rejected',
                },
            ]
        } catch {
            error.value = 'Unable to load your activity.'
        } finally {
            loading.value = false
        }
    }

    function reset() {
        activities.value = []
        activeOrgId.value = null
        error.value = null
        loading.value = false
    }

    return {
        activities,
        loading,
        error,
        activeOrgId,
        fetchActivity,
        reset,
    }
})
