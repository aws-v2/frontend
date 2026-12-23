
import type { RouteRecordRaw } from 'vue-router'

const adminRoutes: RouteRecordRaw[] = [
  {
    path: '/admin',
    component: () => import('./layouts/AdminLayout.vue'),
    meta: {
      requiresAuth: true,
      title: 'Serwin Admin'
    },
    children: [
      // SYSTEM
      {
        path: '',
        redirect: { name: 'admin-dashboard' }
      },
      {
        path: 'overview',
        name: 'admin-dashboard',
        component: () => import('./pages/system/AdminDashboardPage.vue'),
        meta: { title: 'System Overview' }
      },
      {
        path: 'system/api-keys',
        name: 'admin-api-keys',
        component: () => import('./pages/system/SystemApiKeysPage.vue'),
        meta: { title: 'System API Keys' }
      },
      {
        path: 'system/analytics',
        name: 'admin-analytics',
        component: () => import('./pages/system/ModuleAnalyticsPage.vue'),
        meta: { title: 'Module Analytics' }
      },
      {
        path: 'system/monitoring',
        name: 'admin-monitoring',
        component: () => import('./pages/system/MonitoringIssuesPage.vue'),
        meta: { title: 'Monitoring & Issues' }
      },

      // HOSTS
      {
        path: 'hosts',
        name: 'admin-hosts-overview',
        component: () => import('./pages/hosts/HostOverviewPage.vue'),
        meta: { title: 'Host Overview' }
      },
      {
        path: 'hosts/inventory',
        name: 'admin-host-inventory',
        component: () => import('./pages/hosts/HostInventoryPage.vue'),
        meta: { title: 'Host Inventory' }
      },
      {
        path: 'hosts/metrics',
        name: 'admin-host-metrics',
        component: () => import('./pages/hosts/HostMetricsPage.vue'),
        meta: { title: 'Host Metrics' }
      },

      // ORGANIZATIONS
      {
        path: 'organizations',
        name: 'admin-organizations',
        component: () => import('./pages/organizations/OrganizationOverviewPage.vue'),
        meta: { title: 'Organizations' }
      },
      {
        path: 'organizations/applications',
        name: 'admin-business-applications',
        component: () => import('./pages/organizations/BusinessApplicationsPage.vue'),
        meta: { title: 'Business Applications' }
      },
      {
        path: 'organizations/compute-requests',
        name: 'admin-compute-requests',
        component: () => import('./pages/organizations/ComputeRequestsPage.vue'),
        meta: { title: 'Compute Requests' }
      },

      // USERS
      {
        path: 'users',
        name: 'admin-users',
        component: () => import('./pages/users/UserDirectoryPage.vue'),
        meta: { title: 'User Directory' }
      },
      {
        path: 'users/access',
        name: 'admin-user-access',
        component: () => import('./pages/users/UserAccessPage.vue'),
        meta: { title: 'Roles & Access' }
      },
      // USERS
{
  path: 'users',
  name: 'admin-users',
  component: () => import('./pages/users/UserDirectoryPage.vue'),
  meta: { title: 'User Directory' }
},
{
  path: 'users/access',
  name: 'admin-user-access',
  component: () => import('./pages/users/UserAccessPage.vue'),
  meta: { title: 'Roles & Access' }
},
{
  path: 'users/:userId',
  name: 'admin-user-details',
  component: () => import('./pages/users/UserDetailsPage.vue'),
  meta: { title: 'User Details' }
}
,{
  path: 'users/access',
  name: 'admin-user-access',
  component: () => import('./pages/users/UserAccessPage.vue'),
  meta: { title: 'Roles & Access' }
}
    ]
  }
]

export default adminRoutes
