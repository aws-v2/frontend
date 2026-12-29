export type OrgUserType = 'org_admin' | 'org_staff' | 'normal_user'

/** Maps whatever the backend sends onto the three types the UI knows */
export const normalizeOrgUserType = (raw?: string | null): OrgUserType => {
    const v = (raw ?? '').trim().toLowerCase()
    switch (v) {
        case 'admin':
        case 'org_admin':
            return 'org_admin'
        case 'staff':
        case 'org_staff':
        case 'associate':
        case 'org_associate':
            return 'org_staff'
        case '':
        case 'normal_user':
            return 'normal_user'
        default:
            console.warn(`[org] unknown org_user_type "${raw}", treating it as normal_user`)
            return 'normal_user'
    }
}



/** Where each type lands when it enters the org area */
export const orgHome = (t: OrgUserType) => {
    alert(`====== final org type used: ${t} ======== orgUserType.ts =========`)

    return t === 'org_admin' ? '/org/overview' : t === 'org_staff' ? '/org/my/overview' : '/account'
}