
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type ManagedRole = 'normal_user' | 'org_admin' | 'org_staff'

export type RoleId = ManagedRole | 'admin'

export interface Permission {
  key: string
  label: string
  description: string
  group: string
}

export interface RoleDefinition {
  id: RoleId
  name: string
  description: string
  scope: string
  permissions: string[]
  protected?: boolean
}

export const permissionCatalogue: Permission[] = [
  {
    key: 'personal.resources.view',
    label: 'View personal resources',
    description: 'View personal compute, storage and other resources.',
    group: 'Personal workspace',
  },
  {
    key: 'personal.resources.create',
    label: 'Create personal resources',
    description: 'Provision resources under a personal account.',
    group: 'Personal workspace',
  },
  {
    key: 'personal.resources.manage',
    label: 'Manage personal resources',
    description: 'Start, stop, restart and delete personal resources.',
    group: 'Personal workspace',
  },
  {
    key: 'org.workspace.view',
    label: 'View organization workspace',
    description: 'Access an organization workspace the user belongs to.',
    group: 'Organization workspace',
  },
  {
    key: 'org.resources.view',
    label: 'View organization resources',
    description: 'View resources allocated to the organization.',
    group: 'Organization resources',
  },
  {
    key: 'org.resources.create',
    label: 'Request or create resources',
    description: 'Create resources within the organization\'s approved allocation.',
    group: 'Organization resources',
  },
  {
    key: 'org.resources.manage',
    label: 'Manage organization resources',
    description: 'Manage resources belonging to the organization.',
    group: 'Organization resources',
  },
  {
    key: 'org.members.view',
    label: 'View organization members',
    description: 'View the organization\'s member directory.',
    group: 'Organization administration',
  },
  {
    key: 'org.members.manage',
    label: 'Manage organization members',
    description: 'Invite, remove and manage organization members.',
    group: 'Organization administration',
  },
  {
    key: 'org.billing.view',
    label: 'View organization billing',
    description: 'View facilities, usage, invoices and statements.',
    group: 'Organization administration',
  },
  {
    key: 'org.requests.manage',
    label: 'Manage organization requests',
    description: 'Review and manage organization resource requests.',
    group: 'Organization administration',
  },
]

const initialRoles: RoleDefinition[] = [
  {
    id: 'normal_user',
    name: 'Normal User',
    description: 'Individual users operating within a personal workspace.',
    scope: 'Personal workspace',
    permissions: [
      'personal.resources.view',
      'personal.resources.create',
      'personal.resources.manage',
    ],
  },
  {
    id: 'org_admin',
    name: 'Organization Admin',
    description: 'Users responsible for managing an organization workspace.',
    scope: 'Organization',
    permissions: [
      'org.workspace.view',
      'org.resources.view',
      'org.resources.create',
      'org.resources.manage',
      'org.members.view',
      'org.members.manage',
      'org.billing.view',
      'org.requests.manage',
    ],
  },
  {
    id: 'org_staff',
    name: 'Organization Staff',
    description: 'Employees who use resources allocated to their organization.',
    scope: 'Organization',
    permissions: [
      'org.workspace.view',
      'org.resources.view',
      'org.resources.create',
    ],
  },
  {
    id: 'admin',
    name: 'Platform Admin',
    description: 'Serwin administrators with platform-wide administrative access.',
    scope: 'Entire platform',
    permissions: [],
    protected: true,
  },
]

export const useRoleAccessStore = defineStore('admin-role-access', () => {
  const roles = ref<RoleDefinition[]>(
    structuredClone(initialRoles),
  )

  const selectedRoleId = ref<RoleId>('normal_user')
  const saving = ref(false)
  const error = ref<string | null>(null)
  const successMessage = ref<string | null>(null)

  const selectedRole = computed(() =>
    roles.value.find(role => role.id === selectedRoleId.value) ?? null,
  )

  const editableRoles = computed(() =>
    roles.value.filter(role => !role.protected),
  )

  const permissionGroups = computed(() => {
    const groups = new Map<string, Permission[]>()

    for (const permission of permissionCatalogue) {
      const group = groups.get(permission.group) ?? []
      group.push(permission)
      groups.set(permission.group, group)
    }

    return Array.from(groups.entries()).map(([name, permissions]) => ({
      name,
      permissions,
    }))
  })

  function selectRole(roleId: RoleId) {
    selectedRoleId.value = roleId
    successMessage.value = null
    error.value = null
  }

  function hasPermission(permissionKey: string) {
    return selectedRole.value?.permissions.includes(permissionKey) ?? false
  }

  function togglePermission(permissionKey: string) {
    const role = selectedRole.value

    if (!role || role.protected) return

    const exists = role.permissions.includes(permissionKey)

    role.permissions = exists
      ? role.permissions.filter(key => key !== permissionKey)
      : [...role.permissions, permissionKey]

    successMessage.value = null
    error.value = null
  }

  async function savePolicy() {
    const role = selectedRole.value

    if (!role || role.protected || saving.value) return

    saving.value = true
    error.value = null
    successMessage.value = null

    try {
      // TODO: Replace with:
      // PATCH /api/v1/admin/roles/{role.id}/permissions
      //
      // Send the permission keys and let the backend validate
      // the policy before persisting it.

      await new Promise(resolve => setTimeout(resolve, 300))

      successMessage.value = `${role.name} policy saved.`
    } catch {
      error.value = 'Unable to save this role policy.'
    } finally {
      saving.value = false
    }
  }

  function resetPolicy() {
    const role = selectedRole.value

    if (!role || role.protected) return

    const original = initialRoles.find(item => item.id === role.id)
    if (!original) return

    role.permissions = [...original.permissions]
    successMessage.value = null
    error.value = null
  }

  return {
    roles,
    editableRoles,
    selectedRoleId,
    selectedRole,
    permissionGroups,
    saving,
    error,
    successMessage,
    selectRole,
    hasPermission,
    togglePermission,
    savePolicy,
    resetPolicy,
  }
})
