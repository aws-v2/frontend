import type { NavigationGuard } from 'vue-router'
import { useOrgStore } from './store/orgStore'
import { orgHome, type OrgUserType } from './config/orgUserType'

/** Lets only one audience into a route; everyone else is sent to their own home */
export const audienceGuard = (allowed: OrgUserType): NavigationGuard => () => {
    const type = useOrgStore().userType
    return type === allowed ? true : orgHome(type)
}

export const homeRedirect = () => orgHome(useOrgStore().userType)