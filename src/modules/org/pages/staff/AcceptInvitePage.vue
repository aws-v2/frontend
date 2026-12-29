<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
    getInvitation, acceptInvitation, InvitationError,
    type InvitationInfo,
} from '../../services/invitationService.ts'
import PasswordInput from '../components/PasswordInput.vue'

const route = useRoute()
const router = useRouter()

type Phase = 'loading' | 'ready' | 'problem' | 'success'
type Problem = 'invalid' | 'expired' | 'used' | 'network'

const token = computed(() => String(route.query.token ?? ''))

const phase = ref<Phase>('loading')
const problem = ref<Problem>('invalid')
const info = ref<InvitationInfo | null>(null)

const password = ref('')
const confirm = ref('')
const attempted = ref(false)
const submitting = ref(false)
const submitError = ref('')

const problemCopy: Record<Problem, { title: string; body: string }> = {
    invalid: {
        title: 'Invitation link not valid',
        body: 'This link is incomplete or was not recognised. Open the link from your invitation email again, or ask your organization admin to send a new one.',
    },
    expired: {
        title: 'Invitation expired',
        body: 'This invitation is no longer active. Ask your organization admin to send you a new invitation.',
    },
    used: {
        title: 'Invitation already accepted',
        body: 'A password has already been set for this invitation. You can sign in with your email and that password.',
    },
    network: {
        title: "Couldn't reach the server",
        body: 'Check your connection and try again.',
    },
}

const load = async () => {
    if (!token.value) { problem.value = 'invalid'; phase.value = 'problem'; return }
    phase.value = 'loading'
    try {
        info.value = await getInvitation(token.value)
        phase.value = 'ready'
    } catch (e) {
        const code = e instanceof InvitationError ? e.code : 'invalid'
        problem.value = (['expired', 'used', 'network'] as string[]).includes(code) ? (code as Problem) : 'invalid'
        phase.value = 'problem'
    }
}
onMounted(load)

/* ---------- Validation (the backend stays the authority) ---------- */
const rules = computed(() => [
    { label: 'At least 8 characters', ok: password.value.length >= 8 },
    { label: 'Contains a letter', ok: /[A-Za-z]/.test(password.value) },
    { label: 'Contains a number', ok: /\d/.test(password.value) },
])
const rulesOk = computed(() => rules.value.every(r => r.ok))
const mismatch = computed(() => confirm.value.length > 0 && password.value !== confirm.value)
const canSubmit = computed(() => rulesOk.value && confirm.value.length > 0 && !mismatch.value)

const confirmError = computed(() => {
    if (mismatch.value) return 'Passwords do not match'
    if (attempted.value && !confirm.value) return 'Confirm your password'
    return ''
})
const passwordError = computed(() =>
    attempted.value && !rulesOk.value ? 'Your password does not meet the requirements below' : ''
)

/* ---------- Submit ---------- */
const submit = async () => {
    attempted.value = true
    submitError.value = ''
    if (!canSubmit.value) return

    submitting.value = true
    try {
        await acceptInvitation(token.value, password.value)
        password.value = ''
        confirm.value = ''
        phase.value = 'success'
    } catch (e) {
        if (e instanceof InvitationError) {
            // The link itself died while the form was open
            if (e.code === 'expired' || e.code === 'used' || e.code === 'invalid') {
                problem.value = e.code
                phase.value = 'problem'
                return
            }
            submitError.value = e.message
        } else {
            submitError.value = 'Something went wrong. Please try again.'
        }
    } finally {
        submitting.value = false
    }
}

const goToLogin = () => router.push('/login')
</script>

<template>
    <div class="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center p-6 font-urbanist">

        <!-- Brand -->
        <div class="flex items-center gap-3 mb-8">
            <div class="w-10 h-10 bg-[#232f3e] text-[#ff9900] flex items-center justify-center font-black text-xl">S</div>
            <div class="font-black text-2xl tracking-tighter text-[#232f3e]">
                Serwin<span class="font-normal text-[#545b64]">Sys</span>
            </div>
        </div>

        <div class="w-full max-w-md bg-white border-2 border-[#232f3e] p-8 relative overflow-hidden shadow-xl">
            <div class="absolute top-0 right-0 w-2 h-full bg-[#ff9900]"></div>

            <!-- Loading -->
            <div v-if="phase === 'loading'" class="py-10 text-center" aria-busy="true">
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196]">Checking your invitation…</div>
            </div>

            <!-- Link problem -->
            <div v-else-if="phase === 'problem'" class="text-center py-2" role="alert">
                <div class="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center mb-5">
                    <svg class="w-7 h-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>
                <h1 class="text-xl font-black text-[#232f3e] uppercase tracking-tighter mb-3">{{ problemCopy[problem].title }}</h1>
                <p class="text-xs font-bold text-[#545b64] mb-8">{{ problemCopy[problem].body }}</p>

                <button v-if="problem === 'network'" type="button" @click="load"
                    class="w-full py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">
                    Try again
                </button>
                <button v-else-if="problem === 'used'" type="button" @click="goToLogin"
                    class="w-full py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">
                    Go to login
                </button>
            </div>

            <!-- Success -->
            <div v-else-if="phase === 'success'" class="text-center py-2" role="status">
                <div class="w-14 h-14 mx-auto rounded-full bg-emerald-50 flex items-center justify-center mb-5">
                    <svg class="w-7 h-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 class="text-xl font-black text-[#232f3e] uppercase tracking-tighter mb-3">You're all set</h1>
                <p class="text-xs font-bold text-[#545b64] mb-8">
                    Your password has been set. Sign in with
                    <span class="text-[#232f3e]">{{ info?.email }}</span>
                    to start working in {{ info?.orgName }}.
                </p>
                <button type="button" id="invite_go_login" @click="goToLogin"
                    class="w-full py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">
                    Go to login
                </button>
            </div>

            <!-- Form -->
            <form v-else @submit.prevent="submit" novalidate>
                <h1 class="text-2xl font-black text-[#232f3e] uppercase tracking-tighter mb-2">Set your password</h1>
                <p class="text-xs font-bold text-[#545b64] mb-6">
                    <template v-if="info?.invitedBy">{{ info.invitedBy }} invited you to join </template>
                    <template v-else>You've been invited to join </template>
                    <span class="text-[#232f3e]">{{ info?.orgName }}</span>.
                    Create a password for <span class="text-[#232f3e]">{{ info?.email }}</span>.
                </p>

                <div class="space-y-5">
                    <PasswordInput id="invite_password" label="Password" v-model="password"
                        :error="passwordError" placeholder="Create a password" />

                    <ul class="space-y-1.5" aria-label="Password requirements">
                        <li v-for="r in rules" :key="r.label" class="flex items-center gap-2 text-[10px] font-bold"
                            :class="r.ok ? 'text-emerald-600' : 'text-[#879196]'">
                            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path v-if="r.ok" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                                <circle v-else cx="12" cy="12" r="8" stroke-width="2.5" />
                            </svg>
                            {{ r.label }}
                        </li>
                    </ul>

                    <PasswordInput id="invite_confirm" label="Confirm password" v-model="confirm"
                        :error="confirmError" placeholder="Re-enter your password" />
                </div>

                <p v-if="submitError" role="alert"
                    class="mt-6 px-4 py-3 bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                    {{ submitError }}
                </p>

                <button type="submit" id="invite_submit" :disabled="submitting" :aria-busy="submitting"
                    class="w-full mt-8 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {{ submitting ? 'Setting password…' : 'Set password and continue' }}
                </button>
            </form>
        </div>
    </div>
</template>