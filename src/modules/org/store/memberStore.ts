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
    /** service.resource.action, e.g. ec2.vm.gpu.provision */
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

    async function fetchMembers() {
        loading.value = true
        try {
            // TODO: GET /api/orgs/:orgId/members
            await new Promise(r => setTimeout(r, 400))
            members.value = [
                {
                    id: 'm-1', name: 'John', email: 'john@nextgengames.com',
                    type: 'founder', status: 'active', permissions: [],
                },
                {
                    id: 'm-2', name: 'Mike', email: 'mike@nextgengames.com',
                    type: 'associate', status: 'active',
                    permissions: [
                        'ec2.vm.provision', 'ec2.vm.gpu.provision', 'ec2.vm.start', 'ec2.vm.stop',
                        'rds.database.provision', 's3.bucket.provision',
                    ],
                },
                {
                    id: 'm-3', name: 'Sarah', email: 'sarah@nextgengames.com',
                    type: 'associate', status: 'active',
                    permissions: ['ec2.vm.provision', 'rds.database.connect', 'rds.database.admin', 's3.bucket.provision'],
                },
                {
                    id: 'm-4', name: 'Grace', email: 'grace@nextgengames.com',
                    type: 'associate', status: 'suspended',
                    permissions: ['ec2.vm.start', 'ec2.vm.stop'],
                },
                {
                    id: 'm-5', name: 'Peter', email: 'peter@nextgengames.com',
                    type: 'associate', status: 'pending', permissions: [],
                },
            ]
            loaded.value = true
        } finally {
            loading.value = false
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

    return { members, loading, loaded, fetchMembers, inviteMember, setPermissions,byId,reactivateMember,suspendMember }
})