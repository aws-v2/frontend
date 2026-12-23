import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { normalizeOrgUserType, type OrgUserType } from '../config/orgUserType'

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
const initialUserType = (): OrgUserType => {
    try {
        const mock = localStorage.getItem('serwin.mockUserType')
        return mock ? normalizeOrgUserType(mock) : 'org_staff'
    } catch {
        return 'org_admin'
    }
}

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
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { /* ignore */ }
    }

    /** Call with the user details returned by the backend (login or profile fetch) */
    function applyUserProfile(profile: { org_user_type?: string | null }) {
        userType.value = normalizeOrgUserType(profile.org_user_type)
    }

    async function fetchMemberships() {
        loading.value = true
        try {
            // TODO: replace with real call, e.g. GET /api/orgs/mine
            memberships.value = [
                { id: 'org-1', name: 'NextGen Gaming', slug: 'nextgen-gaming', role: 'org_admin' },
                { id: 'org-2', name: 'Pixel Solutions', slug: 'pixel-solutions', role: 'org_staff' },
            ]

            // Drop a stale saved context (org removed, or membership revoked)
            if (context.value.type === 'org' && !activeOrg.value) {
                setContext(hasPersonal.value ? { type: 'personal' } : toFirstOrg())
            }
        } finally {
            loading.value = false
        }
    }

    async function createOrganization(payload: CreateOrgPayload): Promise<OrgMembership> {
        // TODO: POST /api/orgs
        // Backend: insert org with the caller as owner, add an org_admin membership
        // in the same transaction. Duplicate slug should return 409 with a message.
        await new Promise(resolve => setTimeout(resolve, 600)) // mock latency

        const created: OrgMembership = {
            id: crypto.randomUUID(),
            name: payload.name,
            slug: payload.slug,
            domain: payload.domain || undefined,
            role: 'org_admin',
        }
        memberships.value.push(created)
        return created
    }

    function reset() {
        memberships.value = []
        userType.value = 'normal_user'
        setContext({ type: 'personal' })
    }

    return {
        memberships, context, loading, userType, hasPersonal,
        activeOrg, isOrgContext, isOrgAdmin,
        fetchMemberships, createOrganization, applyUserProfile, setContext, reset,
    }
})