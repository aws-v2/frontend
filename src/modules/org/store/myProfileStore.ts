import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAuthStore } from '@/modules/auth/store/authStore'
import type { MemberStatus } from './memberStore'

export interface NotificationPrefs {
    requestUpdates: boolean
    allocationAlerts: boolean
    adminMessages: boolean
}

export interface MyProfile {
    name: string
    email: string
    status: MemberStatus
    joinedAt: string
    invitedBy?: string
    notifications: NotificationPrefs
}

/** Lets the page put a backend message under the right field */
export class ProfileError extends Error {
    constructor(public field: 'current_password' | 'new_password' | 'general', message: string) {
        super(message)
    }
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

export const useMyProfileStore = defineStore('orgMyProfile', () => {
    const profile = ref<MyProfile | null>(null)
    const loading = ref(false)

    async function fetchProfile() {
        loading.value = true
        try {
            // TODO: GET /api/me (name, email, joined date, inviter, notification preferences)
            await delay(400)
            const email = useAuthStore().email ?? ''
            const local = email.split('@')[0] || 'member'
            profile.value = {
                name: local.charAt(0).toUpperCase() + local.slice(1),
                email,
                status: 'active',
                joinedAt: new Date(Date.now() - 40 * 864e5).toISOString(),
                invitedBy: 'John',
                notifications: { requestUpdates: true, allocationAlerts: true, adminMessages: true },
            }
        } finally {
            loading.value = false
        }
    }

    async function updateName(name: string) {
        // TODO: PATCH /api/me { name }
        await delay(400)
        if (profile.value) profile.value.name = name
    }

    async function changePassword(current: string, next: string) {
        // TODO: POST /api/me/password { currentPassword, newPassword }
        // Map 400/401 to ProfileError('current_password' | 'new_password', backend message)
        await delay(600)
        // Mock: a current password of "wrong" fails, and a new password containing "password" is rejected
        if (current === 'wrong') throw new ProfileError('current_password', 'Your current password is incorrect.')
        if (next.toLowerCase().includes('password'))
            throw new ProfileError('new_password', 'That password is too common. Choose something harder to guess.')
    }

    async function saveNotifications(prefs: NotificationPrefs) {
        // TODO: PUT /api/me/notifications
        await delay(300)
        if (profile.value) profile.value.notifications = { ...prefs }
    }

    return { profile, loading, fetchProfile, updateName, changePassword, saveNotifications }
})