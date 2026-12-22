export type OrgUserType = 'admin' | 'staff' | 'normal_user'

/** Maps whatever the backend sends onto the three types the UI knows */
export const normalizeOrgUserType = (raw?: string | null): OrgUserType => {
    switch ((raw ?? '').trim().toLowerCase()) {
        case 'admin': return 'admin'
        case 'staff':
        case 'associate': return 'staff'
        default: return 'normal_user'
    }
}

/** Where each type lands when it enters the org area */
export const orgHome = (t: OrgUserType) =>
    t === 'admin' ? '/org/overview' : t === 'staff' ? '/org/my/overview' : '/account'