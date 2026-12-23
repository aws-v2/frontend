
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type UserCategory =
  | 'admin'
  | 'normal_user'
  | 'org_admin'
  | 'org_staff'

export type UserStatus =
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'PENDING'

export type UserActivityType =
  | 'account'
  | 'authentication'
  | 'security'
  | 'organization'
  | 'resource'

export interface OrganizationMembership {
  id: string
  organizationId: string
  organizationName: string
  role: string
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED'
  joinedAt: string
}

export interface UserActivity {
  id: string
  type: UserActivityType
  title: string
  description: string
  timestamp: string
  ipAddress?: string
  location?: string
  successful?: boolean
}

export interface UserRecord {
  id: string
  firstName: string
  lastName: string
  email: string
  category: UserCategory
  status: UserStatus
  phone?: string
  avatarUrl?: string
  emailVerified: boolean
  mfaEnabled: boolean
  registeredAt: string
  lastLoginAt?: string
  lastLoginIp?: string
  memberships: OrganizationMembership[]
  activities: UserActivity[]
}

export type UserStatusFilter = 'ALL' | UserStatus
export type UserCategoryFilter = 'ALL' | UserCategory

const mockUsers: UserRecord[] = [
  {
    id: 'usr-001',
    firstName: 'John',
    lastName: 'Kamau',
    email: 'john@serwin.cloud',
    category: 'admin',
    status: 'ACTIVE',
    phone: '+254 700 000 001',
    emailVerified: true,
    mfaEnabled: true,
    registeredAt: '2025-09-01T08:00:00Z',
    lastLoginAt: '2026-12-22T08:30:00Z',
    lastLoginIp: '102.68.12.10',
    memberships: [],
    activities: [
      {
        id: 'act-001',
        type: 'authentication',
        title: 'Successful login',
        description: 'Administrator signed in successfully.',
        timestamp: '2026-12-22T08:30:00Z',
        ipAddress: '102.68.12.10',
        location: 'Nairobi, Kenya',
        successful: true
      },
      {
        id: 'act-002',
        type: 'security',
        title: 'Multi-factor authentication enabled',
        description: 'Account security settings were updated.',
        timestamp: '2026-12-18T10:15:00Z'
      },
      {
        id: 'act-003',
        type: 'account',
        title: 'Account created',
        description: 'Administrator account was registered.',
        timestamp: '2025-09-01T08:00:00Z'
      }
    ]
  },
  {
    id: 'usr-002',
    firstName: 'Mary',
    lastName: 'Wanjiku',
    email: 'mary@example.com',
    category: 'org_admin',
    status: 'ACTIVE',
    phone: '+254 700 000 002',
    emailVerified: true,
    mfaEnabled: true,
    registeredAt: '2026-02-12T09:20:00Z',
    lastLoginAt: '2026-12-21T15:45:00Z',
    lastLoginIp: '102.68.12.22',
    memberships: [
      {
        id: 'mem-001',
        organizationId: 'org-001',
        organizationName: 'NextGen Gaming',
        role: 'Organization Administrator',
        status: 'ACTIVE',
        joinedAt: '2026-02-12T09:20:00Z'
      }
    ],
    activities: [
      {
        id: 'act-004',
        type: 'authentication',
        title: 'Successful login',
        description: 'User signed in successfully.',
        timestamp: '2026-12-21T15:45:00Z',
        ipAddress: '102.68.12.22',
        location: 'Nairobi, Kenya',
        successful: true
      },
      {
        id: 'act-005',
        type: 'organization',
        title: 'Organization created',
        description: 'Created the NextGen Gaming workspace.',
        timestamp: '2026-02-12T09:30:00Z'
      }
    ]
  },
  {
    id: 'usr-003',
    firstName: 'Peter',
    lastName: 'Mwangi',
    email: 'peter@example.com',
    category: 'org_staff',
    status: 'ACTIVE',
    emailVerified: true,
    mfaEnabled: false,
    registeredAt: '2026-04-03T11:00:00Z',
    lastLoginAt: '2026-12-20T12:10:00Z',
    lastLoginIp: '197.232.10.14',
    memberships: [
      {
        id: 'mem-002',
        organizationId: 'org-001',
        organizationName: 'NextGen Gaming',
        role: 'Developer',
        status: 'ACTIVE',
        joinedAt: '2026-04-03T11:00:00Z'
      }
    ],
    activities: [
      {
        id: 'act-006',
        type: 'resource',
        title: 'Compute instance started',
        description: 'Started development-vm-01.',
        timestamp: '2026-12-20T12:10:00Z'
      },
      {
        id: 'act-007',
        type: 'authentication',
        title: 'Successful login',
        description: 'User signed in successfully.',
        timestamp: '2026-12-20T12:00:00Z',
        ipAddress: '197.232.10.14',
        successful: true
      }
    ]
  },
  {
    id: 'usr-004',
    firstName: 'Grace',
    lastName: 'Njeri',
    email: 'grace@example.com',
    category: 'normal_user',
    status: 'ACTIVE',
    emailVerified: true,
    mfaEnabled: false,
    registeredAt: '2026-05-17T07:30:00Z',
    lastLoginAt: '2026-12-19T09:00:00Z',
    lastLoginIp: '105.163.20.11',
    memberships: [],
    activities: [
      {
        id: 'act-008',
        type: 'authentication',
        title: 'Successful login',
        description: 'User signed in successfully.',
        timestamp: '2026-12-19T09:00:00Z',
        ipAddress: '105.163.20.11',
        successful: true
      }
    ]
  },
  {
    id: 'usr-005',
    firstName: 'David',
    lastName: 'Otieno',
    email: 'david@example.com',
    category: 'org_staff',
    status: 'SUSPENDED',
    emailVerified: true,
    mfaEnabled: false,
    registeredAt: '2026-06-20T13:00:00Z',
    lastLoginAt: '2026-11-12T16:00:00Z',
    lastLoginIp: '41.90.10.20',
    memberships: [
      {
        id: 'mem-003',
        organizationId: 'org-002',
        organizationName: 'Cloud Analytics Ltd',
        role: 'Developer',
        status: 'SUSPENDED',
        joinedAt: '2026-06-20T13:00:00Z'
      }
    ],
    activities: [
      {
        id: 'act-009',
        type: 'security',
        title: 'Account suspended',
        description: 'Account access was suspended by an administrator.',
        timestamp: '2026-12-01T10:00:00Z'
      },
      {
        id: 'act-010',
        type: 'authentication',
        title: 'Failed login',
        description: 'An authentication attempt was rejected.',
        timestamp: '2026-11-12T16:00:00Z',
        ipAddress: '41.90.10.20',
        successful: false
      }
    ]
  },
  {
    id: 'usr-006',
    firstName: 'Anne',
    lastName: 'Akinyi',
    email: 'anne@example.com',
    category: 'normal_user',
    status: 'PENDING',
    emailVerified: false,
    mfaEnabled: false,
    registeredAt: '2026-12-20T08:00:00Z',
    memberships: [],
    activities: [
      {
        id: 'act-011',
        type: 'account',
        title: 'Account registered',
        description: 'Registration completed. Email verification is pending.',
        timestamp: '2026-12-20T08:00:00Z'
      }
    ]
  }
]

export const useUserDirectoryStore = defineStore(
  'admin-user-directory',
  () => {
    const users = ref<UserRecord[]>([])
    const selectedUser = ref<UserRecord | null>(null)

    const loading = ref(false)
    const detailLoading = ref(false)
    const actionLoading = ref(false)
    const error = ref<string | null>(null)

    const searchQuery = ref('')
    const categoryFilter = ref<UserCategoryFilter>('ALL')
    const statusFilter = ref<UserStatusFilter>('ALL')

    const currentPage = ref(1)
    const pageSize = ref(10)

    const filteredUsers = computed(() => {
      const query = searchQuery.value.trim().toLowerCase()

      return users.value.filter(user => {
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase()

        const matchesSearch =
          !query ||
          fullName.includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.id.toLowerCase().includes(query)

        const matchesCategory =
          categoryFilter.value === 'ALL' ||
          user.category === categoryFilter.value

        const matchesStatus =
          statusFilter.value === 'ALL' ||
          user.status === statusFilter.value

        return matchesSearch && matchesCategory && matchesStatus
      })
    })

    const totalPages = computed(() =>
      Math.max(1, Math.ceil(filteredUsers.value.length / pageSize.value))
    )

    const paginatedUsers = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value
      return filteredUsers.value.slice(start, start + pageSize.value)
    })

    const statistics = computed(() => ({
      total: users.value.length,
      active: users.value.filter(user => user.status === 'ACTIVE').length,
      suspended: users.value.filter(user => user.status === 'SUSPENDED').length,
      pending: users.value.filter(user => user.status === 'PENDING').length,
      administrators: users.value.filter(user => user.category === 'admin').length,
      organizationUsers: users.value.filter(
        user => user.category === 'org_admin' || user.category === 'org_staff'
      ).length
    }))

    function setSearchQuery(value: string) {
      searchQuery.value = value
      currentPage.value = 1
    }

    function setCategoryFilter(value: UserCategoryFilter) {
      categoryFilter.value = value
      currentPage.value = 1
    }

    function setStatusFilter(value: UserStatusFilter) {
      statusFilter.value = value
      currentPage.value = 1
    }

    function clearFilters() {
      searchQuery.value = ''
      categoryFilter.value = 'ALL'
      statusFilter.value = 'ALL'
      currentPage.value = 1
    }

    function setPage(page: number) {
      currentPage.value = Math.min(Math.max(page, 1), totalPages.value)
    }

    async function fetchUsers() {
      loading.value = true
      error.value = null

      try {
        // TODO: Replace with:
        // GET /api/v1/admin/users
        // Pass search, category, status, page and pageSize as query parameters.
        users.value = [...mockUsers]
      } catch {
        error.value = 'Unable to load users.'
      } finally {
        loading.value = false
      }
    }

    async function fetchUserById(userId: string) {
      detailLoading.value = true
      error.value = null
      selectedUser.value = null

      try {
        // TODO: Replace with:
        // GET /api/v1/admin/users/{userId}
        const user = users.value.find(item => item.id === userId)

        if (!user) {
          throw new Error('User not found.')
        }

        selectedUser.value = user
      } catch (err) {
        error.value = err instanceof Error ? err.message : 'Unable to load user.'
      } finally {
        detailLoading.value = false
      }
    }

    async function updateUserStatus(
      userId: string,
      newStatus: UserStatus,
      reason?: string
    ) {
      actionLoading.value = true
      error.value = null

      try {
        const user = users.value.find(item => item.id === userId)

        if (!user) {
          throw new Error('User not found.')
        }

        // TODO: Replace with an authorized backend action:
        // PATCH /api/v1/admin/users/{userId}/status
        // { status: newStatus, reason }
        //
        // The backend must authorize the administrator, record the actor,
        // reason and timestamp, and enforce protection for privileged accounts.

        user.status = newStatus

        const activity: UserActivity = {
          id: `act-${Date.now()}`,
          type: 'security',
          title: newStatus === 'SUSPENDED'
            ? 'Account suspended'
            : newStatus === 'ACTIVE'
              ? 'Account reactivated'
              : 'Account status changed',
          description: reason?.trim() || `Account status changed to ${newStatus}.`,
          timestamp: new Date().toISOString()
        }

        user.activities.unshift(activity)

        if (selectedUser.value?.id === userId) {
          selectedUser.value = user
        }

        return true
      } catch (err) {
        error.value = err instanceof Error ? err.message : 'Unable to update account.'
        return false
      } finally {
        actionLoading.value = false
      }
    }

    function getCategoryLabel(category: UserCategory) {
      const labels: Record<UserCategory, string> = {
        admin: 'Platform Admin',
        normal_user: 'Normal User',
        org_admin: 'Org Admin',
        org_staff: 'Org Staff'
      }

      return labels[category]
    }

    function resetFilters() {
      clearFilters()
    }

    return {
      users,
      selectedUser,
      loading,
      detailLoading,
      actionLoading,
      error,
      searchQuery,
      categoryFilter,
      statusFilter,
      currentPage,
      pageSize,
      filteredUsers,
      paginatedUsers,
      totalPages,
      statistics,
      setSearchQuery,
      setCategoryFilter,
      setStatusFilter,
      clearFilters,
      setPage,
      fetchUsers,
      fetchUserById,
      updateUserStatus,
      getCategoryLabel,
      resetFilters
    }
  }
)
