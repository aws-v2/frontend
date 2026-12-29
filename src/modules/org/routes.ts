import type { RouteRecordRaw } from 'vue-router'
import { audienceGuard, homeRedirect } from './guards'

const adminRoutes: RouteRecordRaw[] = [
  { path: 'overview', name: 'org-overview', component: () => import('./pages/OverviewPage.vue') },
  { path: 'infrastructure', name: 'org-infrastructure', component: () => import('./pages/InfrastructurePage.vue') },
  { path: 'requests', name: 'org-requests', component: () => import('./pages/ResourceRequestsPage.vue') },
  { path: 'requests/:requestId', name: 'org-request-details', component: () => import('./pages/ResourceRequestDetailsPage.vue') },
  { path: 'members', name: 'org-members', component: () => import('./pages/MembersPage.vue') },
  { path: 'members/:memberId', name: 'org-member-details', component: () => import('./pages/MemberDetailsPage.vue') },
  { path: 'members/:memberId/allocations', name: 'org-member-allocations', component: () => import('./pages/ManageAllocationsPage.vue') },
  { path: 'access', name: 'org-access', component: () => import('./pages/AccessControlPage.vue') },
  { path: 'credits', name: 'org-credits', component: () => import('./pages/CreditFacilitiesPage.vue') },
  { path: 'credits/:facilityKey', name: 'org-credit-details', component: () => import('./pages/CreditFacilityDetailsPage.vue') },
  { path: 'usage', name: 'org-usage', component: () => import('./pages/UsageAnalyticsPage.vue') },
  { path: 'billing', name: 'org-billing', component: () => import('./pages/BillingPage.vue') },
  { path: 'audit', name: 'org-audit', component: () => import('./pages/AuditLogsPage.vue') },
  { path: 'settings', name: 'org-settings', component: () => import('./pages/SettingsPage.vue') },
]

const staffRoutes: RouteRecordRaw[] = [
  { path: 'my/overview', name: 'org-my-overview', component: () => import('./pages/staff/MyOverviewPage.vue') },
  { path: 'my/compute', name: 'org-my-compute', component: () => import('./pages/staff/MyComputePage.vue') },
  { path: 'my/databases', name: 'org-my-databases', component: () => import('./pages/staff/MyDatabasesPage.vue') },
  { path: 'my/storage', name: 'org-my-storage', component: () => import('./pages/staff/MyStoragePage.vue') },
  { path: 'my/functions', name: 'org-my-functions', component: () => import('./pages/staff/MyFunctionsPage.vue') },
  { path: 'my/ai', name: 'org-my-ai', component: () => import('./pages/staff/MyAiMlPage.vue') },
  { path: 'my/requests', name: 'org-my-requests', component: () => import('./pages/staff/MyRequestsPage.vue') },
  { path: 'my/activity', name: 'org-my-activity', component: () => import('./pages/staff/MyActivityPage.vue') },
  { path: 'my/access', name: 'org-my-access', component: () => import('./pages/staff/MyAccessPage.vue') },
  { path: 'my/profile', name: 'org-my-profile', component: () => import('./pages/staff/MyProfilePage.vue') },
  { path: 'my/databases/:databaseId', name: 'org-my-database-details', component: () => import('./pages/staff/MyDatabaseDetailsPage.vue') },
]

// Lets only one audience into a set of routes; everyone else is sent to their own home
const guarded = (list: RouteRecordRaw[], guard: ReturnType<typeof audienceGuard>) =>
  list.map(r => ({ ...r, beforeEnter: guard }) as RouteRecordRaw)

const routes: RouteRecordRaw[] = [
  {
    path: '/org/create',
    name: 'org-create',
    component: () => import('./pages/CreateOrganizationPage.vue'),
    meta: { requiresAuth: true },
  },
  // Legacy path, still pushed from the account page and the switcher
  {
    path: '/org/dashboard',
    redirect: homeRedirect,
  },
  // Public page, so it must sit outside the /org layout
  {
    path: '/invite/accept',
    name: 'org-accept-invite',
    component: () => import('./pages/staff/AcceptInvitePage.vue'),
    meta: { requiresAuth: false, hideNavbar: true },
  },
  {
    path: '/org',
    component: () => import('./layouts/OrgLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: homeRedirect },
      ...guarded(adminRoutes, audienceGuard('org_admin')),
      ...guarded(staffRoutes, audienceGuard('org_staff')),
    ],
  },
]

export default routes