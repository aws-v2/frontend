
import { defineStore } from 'pinia'
import { ref } from 'vue'

export type RequestStatus =
    | 'pending'
    | 'under_review'
    | 'approved'
    | 'rejected'
    | 'cancelled'

export type RequestType =
    | 'compute'
    | 'database'
    | 'storage'
    | 'ai_ml'
    | 'other'

export interface ResourceRequest {
    id: string
    organizationId: string
    title: string
    type: RequestType
    description: string
    requestedCapacity: string
    justification: string
    status: RequestStatus
    submittedAt: string
    reviewedAt?: string
    reviewedBy?: string
    reviewNote?: string
}

export interface CreateResourceRequest {
    title: string
    type: RequestType
    description: string
    requestedCapacity: string
    justification: string
}

export const useMyRequestsStore = defineStore('myRequests', () => {
    const requests = ref<ResourceRequest[]>([])
    const loading = ref(false)
    const submitting = ref(false)
    const error = ref<string | null>(null)
    const activeOrgId = ref<string | null>(null)

    async function fetchRequests(organizationId: string) {
        if (!organizationId) return

        if (activeOrgId.value === organizationId && requests.value.length) {
            return
        }

        loading.value = true
        error.value = null
        activeOrgId.value = organizationId

        try {
            // TODO: GET /api/v1/orgs/{organizationId}/me/requests
            //
            // The backend must resolve the authenticated user from the
            // access token. Do not trust a user ID supplied by the frontend.

            requests.value = [
                {
                    id: 'REQ-2026-0042',
                    organizationId,
                    title: 'Development VM',
                    type: 'compute',
                    description: 'Ubuntu development environment for backend work.',
                    requestedCapacity: '4 vCPU, 8 GB RAM, 60 GB storage',
                    justification: 'Required for local integration testing and running development services.',
                    status: 'under_review',
                    submittedAt: '2026-12-18T09:30:00Z',
                },
                {
                    id: 'REQ-2026-0038',
                    organizationId,
                    title: 'PostgreSQL database',
                    type: 'database',
                    description: 'A database instance for the internal reporting application.',
                    requestedCapacity: '2 vCPU, 4 GB RAM, 30 GB storage',
                    justification: 'The application needs a persistent database for its reporting data.',
                    status: 'approved',
                    submittedAt: '2026-12-12T10:15:00Z',
                    reviewedAt: '2026-12-13T08:00:00Z',
                    reviewedBy: 'Workspace administrator',
                    reviewNote: 'Approved within the available database allocation.',
                },
                {
                    id: 'REQ-2026-0031',
                    organizationId,
                    title: 'Additional object storage',
                    type: 'storage',
                    description: 'Storage for project files and generated reports.',
                    requestedCapacity: '100 GB',
                    justification: 'Current storage allocation is insufficient for the project files.',
                    status: 'rejected',
                    submittedAt: '2026-12-05T14:20:00Z',
                    reviewedAt: '2026-12-06T11:00:00Z',
                    reviewedBy: 'Workspace administrator',
                    reviewNote: 'Please use the existing shared project storage allocation.',
                },
            ]
        } catch {
            error.value = 'Unable to load your resource requests.'
        } finally {
            loading.value = false
        }
    }

    async function submitRequest(
        organizationId: string,
        payload: CreateResourceRequest,
    ): Promise<ResourceRequest> {
        if (!organizationId) {
            throw new Error('No active organization selected.')
        }

        submitting.value = true
        error.value = null

        try {
            // TODO: POST /api/v1/orgs/{organizationId}/me/requests
            //
            // The backend should:
            // 1. Resolve the authenticated employee.
            // 2. Verify active organization membership.
            // 3. Validate the requested resource and justification.
            // 4. Create a pending request.
            // 5. Notify the appropriate organization administrator.

            const request: ResourceRequest = {
                id: `REQ-${Date.now()}`,
                organizationId,
                ...payload,
                status: 'pending',
                submittedAt: new Date().toISOString(),
            }

            requests.value.unshift(request)

            return request
        } catch (err) {
            error.value = 'Unable to submit your request.'
            throw err
        } finally {
            submitting.value = false
        }
    }

    async function cancelRequest(requestId: string) {
        const request = requests.value.find(item => item.id === requestId)

        if (!request || request.status !== 'pending') {
            throw new Error('Only pending requests can be cancelled.')
        }

        // TODO: POST /api/v1/orgs/{organizationId}/me/requests/{requestId}/cancel
        // The backend must verify ownership and current request status.

        request.status = 'cancelled'
    }

    function reset() {
        requests.value = []
        activeOrgId.value = null
        error.value = null
        loading.value = false
        submitting.value = false
    }

    return {
        requests,
        loading,
        submitting,
        error,
        activeOrgId,
        fetchRequests,
        submitRequest,
        cancelRequest,
        reset,
    }
})
