<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useOrgStore } from '../../store/orgStore'
import { useMyProfileStore, ProfileError, type NotificationPrefs } from '../../store/myProfileStore'
import MemberAvatar from '../../components/member/MemberAvatar.vue'
import MemberStatusBadge from '../../components/member/MemberStatusBadge.vue'
import PasswordInput from '../../components/staff_account/PasswordInput.vue'
import ToggleRow from '../../components/staff_account/ToggleRow.vue'

const orgStore = useOrgStore()
const store = useMyProfileStore()

watch(() => orgStore.activeOrg?.id, () => store.fetchProfile(), { immediate: true })

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/* ---------- Display name ---------- */
const name = ref('')
const nameSaving = ref(false)
const nameMsg = ref<{ ok: boolean; text: string } | null>(null)

watch(() => store.profile?.name, (n) => { if (n !== undefined) name.value = n }, { immediate: true })

const nameError = computed(() => {
    const n = name.value.trim()
    return n.length < 2 || n.length > 60 ? 'Name must be 2 to 60 characters' : ''
})
const nameDirty = computed(() => !!store.profile && name.value.trim() !== store.profile.name)

const saveName = async () => {
    nameMsg.value = null
    if (nameError.value || !nameDirty.value) return
    nameSaving.value = true
    try {
        await store.updateName(name.value.trim())
        nameMsg.value = { ok: true, text: 'Name updated.' }
    } catch (e: any) {
        nameMsg.value = { ok: false, text: e?.message ?? 'Could not update your name. Please try again.' }
    } finally {
        nameSaving.value = false
    }
}

/* ---------- Password ---------- */
const current = ref('')
const next = ref('')
const confirm = ref('')
const attempted = ref(false)
const pwSaving = ref(false)
const pwErrors = ref<{ current?: string; next?: string; general?: string }>({})
const pwDone = ref(false)

const rules = computed(() => [
    { label: 'At least 8 characters', ok: next.value.length >= 8 },
    { label: 'Contains a letter', ok: /[A-Za-z]/.test(next.value) },
    { label: 'Contains a number', ok: /\d/.test(next.value) },
])
const rulesOk = computed(() => rules.value.every(r => r.ok))
const mismatch = computed(() => confirm.value.length > 0 && next.value !== confirm.value)

const currentError = computed(() => pwErrors.value.current || (attempted.value && !current.value ? 'Enter your current password' : ''))
const nextError = computed(() => pwErrors.value.next || (attempted.value && !rulesOk.value ? 'Your new password does not meet the requirements below' : ''))
const confirmError = computed(() => mismatch.value ? 'Passwords do not match' : attempted.value && !confirm.value ? 'Confirm your new password' : '')

const changePassword = async () => {
    attempted.value = true
    pwErrors.value = {}
    pwDone.value = false
    if (!current.value || !rulesOk.value || next.value !== confirm.value) return

    pwSaving.value = true
    try {
        await store.changePassword(current.value, next.value)
        current.value = next.value = confirm.value = ''
        attempted.value = false
        pwDone.value = true
    } catch (e: any) {
        if (e instanceof ProfileError && e.field === 'current_password') pwErrors.value = { current: e.message }
        else if (e instanceof ProfileError && e.field === 'new_password') pwErrors.value = { next: e.message }
        else pwErrors.value = { general: e?.message ?? 'Could not change your password. Please try again.' }
    } finally {
        pwSaving.value = false
    }
}

/* ---------- Notifications (saved as you toggle) ---------- */
const prefsSaving = ref(false)
const prefsError = ref('')

const toggles: { key: keyof NotificationPrefs; label: string; description: string }[] = [
    { key: 'requestUpdates', label: 'Request updates', description: 'When your admin answers one of your requests' },
    { key: 'allocationAlerts', label: 'Allocation alerts', description: 'When you have used 90% of an allocation' },
    { key: 'adminMessages', label: 'Messages from my admin', description: 'When your admin sends you a message' },
]

const setPref = async (key: keyof NotificationPrefs, value: boolean) => {
    if (!store.profile) return
    prefsError.value = ''
    prefsSaving.value = true
    try {
        await store.saveNotifications({ ...store.profile.notifications, [key]: value })
    } catch (e: any) {
        prefsError.value = e?.message ?? 'Could not save your preferences. Please try again.'
    } finally {
        prefsSaving.value = false
    }
}
</script>

<template>
    <section class="max-w-5xl space-y-8">
        <header>
            <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">Account</div>
            <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">My profile</h1>
            <p class="mt-2 text-xs font-bold text-[#545b64]">Your details, sign-in and notifications.</p>
        </header>

        <div v-if="store.loading || !store.profile" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Loading your profile…</div>

        <template v-else>
            <!-- Identity -->
            <div class="bg-white border-2 border-[#eaeded] p-6 md:p-8">
                <div class="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 mb-6 border-b-2 border-[#eaeded]">
                    <MemberAvatar :name="store.profile.name" size="lg" />
                    <div class="min-w-0">
                        <h2 class="text-2xl font-black text-[#232f3e] uppercase tracking-tighter truncate">{{ store.profile.name }}</h2>
                        <p class="text-xs font-bold text-[#545b64]">{{ store.profile.email }}</p>
                        <div class="mt-3 flex items-center gap-3">
                            <span class="inline-block px-2.5 py-1 border border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#545b64]">
                                {{ orgStore.userType === 'org_admin' ? 'Admin' : 'Staff' }}
                            </span>
                            <MemberStatusBadge :status="store.profile.status" />
                        </div>
                    </div>
                </div>

                <dl class="grid sm:grid-cols-3 gap-6">
                    <div>
                        <dt class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-1">Organization</dt>
                        <dd class="text-xs font-black text-[#232f3e]">{{ orgStore.activeOrg?.name }}</dd>
                    </div>
                    <div>
                        <dt class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-1">Member since</dt>
                        <dd class="text-xs font-black text-[#232f3e]">{{ fmtDate(store.profile.joinedAt) }}</dd>
                    </div>
                    <div>
                        <dt class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-1">Invited by</dt>
                        <dd class="text-xs font-black text-[#232f3e]">{{ store.profile.invitedBy ?? '—' }}</dd>
                    </div>
                </dl>
            </div>

            <div class="grid lg:grid-cols-2 gap-8 items-start">
                <!-- Display name -->
                <form @submit.prevent="saveName" novalidate class="bg-white border-2 border-[#eaeded] p-6 md:p-8">
                    <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-5">Display name</h2>

                    <label for="profile_name" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">Name</label>
                    <input id="profile_name" v-model="name" type="text" maxlength="60" autocomplete="name"
                        class="w-full px-4 py-3 bg-white border-2 text-xs font-bold text-[#232f3e] outline-none transition-colors"
                        :class="nameError && nameDirty ? 'border-red-500' : 'border-[#eaeded] focus:border-[#232f3e]'" />
                    <p v-if="nameError && nameDirty" role="alert" class="mt-2 text-[10px] font-bold text-red-600">{{ nameError }}</p>

                    <label class="block mt-5 mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e]">Email</label>
                    <div class="w-full px-4 py-3 bg-[#fafafa] border-2 border-[#eaeded] text-xs font-bold text-[#879196]">{{ store.profile.email }}</div>
                    <p class="mt-2 text-[10px] font-bold text-[#879196]">Your email is how you sign in, so it can't be changed here.</p>

                    <p v-if="nameMsg" :role="nameMsg.ok ? 'status' : 'alert'" class="mt-4 text-[10px] font-bold" :class="nameMsg.ok ? 'text-emerald-600' : 'text-red-600'">{{ nameMsg.text }}</p>

                    <button type="submit" :disabled="!nameDirty || !!nameError || nameSaving" :aria-busy="nameSaving"
                        class="mt-6 px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                        {{ nameSaving ? 'Saving…' : 'Save name' }}
                    </button>
                </form>

                <!-- Password -->
                <form @submit.prevent="changePassword" novalidate class="bg-white border-2 border-[#eaeded] p-6 md:p-8">
                    <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-5">Change password</h2>

                    <div class="space-y-5">
                        <PasswordInput id="pw_current" label="Current password" v-model="current" autocomplete="current-password" :error="currentError" />
                        <PasswordInput id="pw_new" label="New password" v-model="next" :error="nextError" />

                        <ul class="space-y-1.5" aria-label="Password requirements">
                            <li v-for="r in rules" :key="r.label" class="flex items-center gap-2 text-[10px] font-bold" :class="r.ok ? 'text-emerald-600' : 'text-[#879196]'">
                                <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path v-if="r.ok" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                                    <circle v-else cx="12" cy="12" r="8" stroke-width="2.5" />
                                </svg>
                                {{ r.label }}
                            </li>
                        </ul>

                        <PasswordInput id="pw_confirm" label="Confirm new password" v-model="confirm" :error="confirmError" />
                    </div>

                    <p v-if="pwErrors.general" role="alert" class="mt-5 px-4 py-3 bg-red-50 border border-red-200 text-xs font-bold text-red-700">{{ pwErrors.general }}</p>
                    <p v-if="pwDone" role="status" class="mt-5 px-4 py-3 bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">Your password has been changed.</p>

                    <button type="submit" :disabled="pwSaving" :aria-busy="pwSaving"
                        class="mt-6 px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50">
                        {{ pwSaving ? 'Changing…' : 'Change password' }}
                    </button>
                </form>
            </div>

            <!-- Notifications -->
            <div class="bg-white border-2 border-[#eaeded] p-6 md:p-8">
                <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-2">Email notifications</h2>
                <div class="divide-y divide-[#eaeded]">
                    <ToggleRow v-for="t in toggles" :key="t.key" :label="t.label" :description="t.description"
                        :model-value="store.profile.notifications[t.key]" :disabled="prefsSaving"
                        @update:model-value="setPref(t.key, $event)" />
                </div>
                <p v-if="prefsError" role="alert" class="mt-3 text-[10px] font-bold text-red-600">{{ prefsError }}</p>
            </div>
        </template>
    </section>
</template>