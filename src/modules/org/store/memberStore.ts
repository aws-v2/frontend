import { defineStore } from 'pinia'
import { ref } from 'vue'
import apiClient from '@/shared/api/apiClient'
import { useOrgStore } from './orgStore'

export type MemberType = 'founder' | 'associate'
export type MemberStatus = 'active' | 'pending' | 'suspended'

export interface OrgMember {
    id: string
    name: string
    email: string
    type: MemberType
    status: MemberStatus
    /** Permission IDs returned by the organization API. */
    permissions: string[]
}

interface MemberResponseDto {
    id: string
    name: string
    email: string
    type: string
    status: string
    permissions: string[]
}

export interface SuspendOptions {
    deleteBuckets: boolean
    releaseVms: boolean
    releaseDatabases: boolean
    releaseProjects: boolean
    reason?: string
}
export const memberTypeLabel = (t: MemberType) => (t === 'founder' ? 'Founder' : 'Associate')

/** Founders are implicitly allowed everything. The backend stays the real authority. */
export const memberCan = (m: OrgMember, permission: string) =>
    m.type === 'founder' || m.permissions.includes(permission)

export const useMemberStore = defineStore('orgMembers', () => {
    const members = ref<OrgMember[]>([])
    const loading = ref(false)
    const loaded = ref(false)
    const error = ref('')
    let latestRequest = 0

    async function fetchMembers() {
        const requestId = ++latestRequest
        const orgId = useOrgStore().activeOrg?.id

        if (!orgId) {
            members.value = []
            loaded.value = false
            loading.value = false
            error.value = ''
            return
        }

        loading.value = true
        loaded.value = false
        error.value = ''
        try {
            const { data } = await apiClient.get<MemberResponseDto[]>(
                `/api/orgs/${encodeURIComponent(orgId)}/members`,
            )
            if (requestId !== latestRequest) return
            if (!Array.isArray(data)) throw new Error('Unexpected response from the organization members service.')

            members.value = data.map(toMember)
            loaded.value = true
        } catch (e) {
            if (requestId !== latestRequest) return
            members.value = []
            error.value = e instanceof Error ? e.message : 'Could not load organization members.'
        } finally {
            if (requestId === latestRequest) loading.value = false
        }
    }

    function toMember(dto: MemberResponseDto): OrgMember {
        const type = dto.type.toLowerCase()
        const status = dto.status.toLowerCase()
        if (type !== 'founder' && type !== 'associate') {
            throw new Error(`Unknown member type: ${dto.type}`)
        }
        if (status !== 'active' && status !== 'suspended' && status !== 'pending') {
            throw new Error(`Unknown member status: ${dto.status}`)
        }
        if (!Array.isArray(dto.permissions) || !dto.permissions.every(p => typeof p === 'string')) {
            throw new Error(`Invalid permissions for member ${dto.id}`)
        }
        return {
            id: dto.id,
            name: dto.name,
            email: dto.email,
            type,
            status,
            permissions: dto.permissions,
        }
    }

async function suspendMember(id: string, options: SuspendOptions) {
    // TODO: POST /api/orgs/:orgId/members/:id/suspend
    // Backend: block access first, snapshot to the org's default_suspended bucket,
    // release a resource only after its snapshot succeeds (run as an async job).
    await new Promise(r => setTimeout(r, 600))
    const m = members.value.find(x => x.id === id)
    if (m) m.status = 'suspended'
}

async function reactivateMember(id: string) {
    // TODO: POST /api/orgs/:orgId/members/:id/reactivate
    await new Promise(r => setTimeout(r, 400))
    const m = members.value.find(x => x.id === id)
    if (m) m.status = 'active'
}

// add both to the returned object
async function setPermissions(id: string, permissions: string[]) {
    // TODO: PUT /api/orgs/:orgId/members/:id/permissions
    await new Promise(r => setTimeout(r, 400))
    const m = members.value.find(x => x.id === id)
    if (m) m.permissions = [...permissions]
}


async function inviteMember(email: string): Promise<OrgMember> {
    const orgId = useOrgStore().activeOrg?.id
    if (!orgId) throw new Error('Select an organization first.')

    const { data } = await apiClient.post<{ id: string; email: string }>(
        `/org/${orgId}/invitations`, { email })

    const local = data.email.split('@')[0] ?? data.email
    const member: OrgMember = {
        id: data.id,
        name: local.charAt(0).toUpperCase() + local.slice(1),
        email: data.email,
        type: 'associate',
        status: 'pending',
        permissions: [],
    }
    members.value = [...members.value.filter(m => m.email !== member.email), member]
    return member
}


    const byId = (id: string) => members.value.find(m => m.id === id)

    return {
        members, loading, loaded, error, fetchMembers, inviteMember, setPermissions,
        byId, reactivateMember, suspendMember,
    }
})