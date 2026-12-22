<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useMemberStore } from '../../store/memberStore'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const memberStore = useMemberStore()

const email = ref('')
const error = ref('')
const submitting = ref(false)

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Reset the form each time the modal opens
watch(() => props.open, (o) => {
    if (o) { email.value = ''; error.value = ''; submitting.value = false }
})

const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && props.open) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))

const submit = async () => {
    error.value = ''
    const value = email.value.trim().toLowerCase()

    if (!emailRe.test(value)) { error.value = 'Enter a valid email address'; return }
    if (memberStore.members.some(m => m.email.toLowerCase() === value)) {
        error.value = 'This person is already a member or has a pending invitation'
        return
    }

    submitting.value = true
    try {
        await memberStore.inviteMember(value)
        emit('close')
    } catch (e: any) {
        error.value = e?.message ?? 'Could not send the invitation. Please try again.'
    } finally {
        submitting.value = false
    }
}
</script>

<template>
    <Transition name="fade">
        <div v-if="open" class="fixed inset-0 z-[200] bg-[#232f3e]/40 backdrop-blur-sm flex items-center justify-center p-6"
            @click.self="emit('close')">
            <form @submit.prevent="submit" novalidate role="dialog" aria-modal="true" aria-labelledby="invite_title"
                class="w-full max-w-md bg-white border-2 border-[#232f3e] p-8 relative overflow-hidden shadow-2xl">
                <div class="absolute top-0 right-0 w-2 h-full bg-[#ff9900]"></div>

                <h2 id="invite_title" class="text-2xl font-black text-[#232f3e] uppercase tracking-tighter mb-1">
                    Invite member
                </h2>
                <p class="text-xs font-bold text-[#545b64] mb-6">
                    They'll receive an email with a link to set their password. Their usage is billed to the organization.
                </p>

                <label for="invite_email" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">
                    Email address
                </label>
                <input id="invite_email" v-model="email" type="email" placeholder="mike@nextgengames.com" autofocus
                    class="w-full px-4 py-3 bg-white border-2 text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none transition-colors"
                    :class="error ? 'border-red-500' : 'border-[#eaeded] focus:border-[#232f3e]'" />
                <p v-if="error" role="alert" class="mt-2 text-[10px] font-bold text-red-600">{{ error }}</p>

                <div class="flex justify-end gap-3 mt-8">
                    <button type="button" @click="emit('close')"
                        class="px-6 py-3 border-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:border-[#232f3e] hover:text-[#232f3e] transition-all">
                        Cancel
                    </button>
                    <button type="submit" :disabled="submitting" :aria-busy="submitting" id="send_invite_btn"
                        class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {{ submitting ? 'Sending…' : 'Send invitation' }}
                    </button>
                </div>
            </form>
        </div>
    </Transition>
</template>