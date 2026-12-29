import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { normalizeOrgUserType, type OrgUserType } from '../config/orgUserType'
import apiClient from '@/shared/api/apiClient'
export type OrgRole = 'org_admin' | 'org_staff'

export interface OrgMembership {
    id: string
    name: string
    slug: string
    domain?: string
    role: OrgRole
}

export type ActiveContext =
    | { type: 'personal' }
    | { type: 'org'; orgId: string }

export type OrgSize = '1-10' | '11-50' | '51-200' | '201-1000' | '1000+'

// apiClient reads the first path segment as the service key (featureFlags.getServiceUrl),
// so '/org' needs an 'org' entry whose base URL ends in /api/v1 (the controller is /api/v1/org).
const ORG_ENDPOINT = '/org'

/** What GET /api/v1/org returns (OrgMembershipResponse). Null fields are omitted. */
interface OrgMembershipDto {
    id: string
    name: string
    slug: string
    domain?: string | null
    role?: string | null
}
// The backend sends the MembershipRole enum name lowercased. Unknown values get the least privilege.
const toOrgRole = (raw?: string | null): OrgRole => {
    switch ((raw ?? '').toLowerCase()) {
        case 'org_admin':
        case 'admin':
        case 'owner':
            return 'org_admin'
        case 'org_staff':
        case 'staff':
        case 'member':
        case 'associate':
            return 'org_staff'
        default:
            console.warn(`[org] unknown membership role "${raw}", treating it as org_staff`)
            return 'org_staff'
    }
}

const toMembership = (dto: OrgMembershipDto): OrgMembership => ({
    id: dto.id,
    name: dto.name,
    slug: dto.slug,
    domain: dto.domain ?? undefined,
    role: toOrgRole(dto.role),
})

const error = ref('')
let fetchSeq = 0
export interface CreateOrgPayload {
    name: string
    slug: string
    domain: string
    description: string
    size: OrgSize
}

const STORAGE_KEY = 'serwin.activeContext'

const loadContext = (): ActiveContext => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) return JSON.parse(raw) as ActiveContext
    } catch { /* ignore corrupt or unavailable storage */ }
    return { type: 'personal' }
}

// Until the backend sends org_user_type this defaults to 'admin', so nothing changes today.
// To preview the staff UI: localStorage.setItem('serwin.mockUserType', 'staff') and reload.
const initialUserType = (): OrgUserType => 'normal_user'





export const useOrgStore = defineStore('org', () => {
    const memberships = ref<OrgMembership[]>([])
    const context = ref<ActiveContext>(loadContext())
    const loading = ref(false)

    // admin | staff | normal_user, from the backend user details (org_user_type)
    const userType = ref<OrgUserType>(initialUserType())

    // Staff are org-only users: they have no private account
    const hasPersonal = computed(() => userType.value !== 'org_staff')

    const activeOrg = computed(() =>
        context.value.type === 'org'
            ? memberships.value.find(o => o.id === (context.value as { orgId: string }).orgId) ?? null
            : null
    )

    const isOrgContext = computed(() => !!activeOrg.value)
    const isOrgAdmin = computed(() => activeOrg.value?.role === 'org_admin')

    const toFirstOrg = (): ActiveContext =>
        memberships.value.length
            ? { type: 'org', orgId: memberships.value[0]?.id||"org_id_not" }
            : { type: 'personal' }

    function setContext(next: ActiveContext) {
        context.value = next
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { 
            
            alert("could not set  context to ${next.}")
        }
    }

    /** Call with the user details returned by the backend (login or profile fetch) */
    function applyUserProfile(profile: { org_user_type?: string | null }) {
        userType.value = normalizeOrgUserType(profile.org_user_type)
    }

   async function fetchMemberships() {
    const seq = ++fetchSeq          // ignore responses from superseded calls
    loading.value = true
    error.value = ''
    try {
        const { data } = await apiClient.get<OrgMembershipDto[]>(ORG_ENDPOINT)
        if (seq !== fetchSeq) return

        if (!Array.isArray(data)) throw new Error('Unexpected response from the organizations service')
        memberships.value = data.map(toMembership)

        // Drop a stale saved context (org removed, or membership revoked)
        if (context.value.type === 'org' && !activeOrg.value) {
            setContext(hasPersonal.value ? { type: 'personal' } : toFirstOrg())
        }

        userType.value = memberships.value.some(m => m.role === 'org_admin')
    ? 'org_admin'
    : memberships.value.length ? 'org_staff' : 'normal_user'




    
    } catch (e: any) {
        if (seq !== fetchSeq) return
        // The saved context is left alone on failure, so a network blip never kicks you out of your org
        error.value = e?.response?.data?.message ?? e?.message ?? 'Could not load your organizations.'
        console.error('[org] fetchMemberships failed', e)
    } finally {
        if (seq === fetchSeq) loading.value = false
    }
}

   
async function createOrganization(payload: CreateOrgPayload): Promise<OrgMembership> {
    const response = await apiClient.post<OrgMembership>(
        '/org',
        payload
    )

    const created = response.data

    memberships.value.push(created)

    return created
}

    function reset() {
        memberships.value = []
        userType.value = 'normal_user'
        setContext({ type: 'personal' })
    }

    return {
        memberships, context, loading, error,userType, hasPersonal,
        activeOrg, isOrgContext, isOrgAdmin,
        fetchMemberships, createOrganization, applyUserProfile, setContext, reset,
    }
})