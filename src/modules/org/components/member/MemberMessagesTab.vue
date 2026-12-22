<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useAuthStore } from '@/modules/auth/store/authStore'
import { useMemberDetailsStore, type MemberDetails } from '../../store/memberDetailsStore.ts'
import type { OrgMember } from '../../store/memberStore.ts'
import MemberAvatar from './../member/MemberAvatar.vue'

const props = defineProps<{ member: OrgMember; details: MemberDetails }>()

const authStore = useAuthStore()
const detailsStore = useMemberDetailsStore()

const body = ref('')
const sending = ref(false)
const scroller = ref<HTMLElement | null>(null)

const messages = computed(() => props.details.messages)
const me = computed(() => authStore.email?.split('@')[0] ?? 'admin')
const canMessage = computed(() => props.member.status !== 'pending')

const scrollDown = () => nextTick(() => {
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
})
watch(() => messages.value.length, scrollDown)
onMounted(scrollDown)

const fmt = (iso: string) =>
    new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const send = async () => {
    const text = body.value.trim()
    if (!text || sending.value || !canMessage.value) return
    sending.value = true
    try {
        await detailsStore.sendMessage(props.member.id, text, me.value)
        body.value = ''
    } finally {
        sending.value = false
    }
}
</script>

<template>
    <div class="bg-white border-2 border-[#eaeded] flex flex-col h-[32rem]">
        <div class="px-6 py-4 border-b-2 border-[#eaeded] text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e]">
            Conversation with {{ member.name }}
        </div>

        <div ref="scroller" class="flex-1 overflow-y-auto px-6 py-5 space-y-4 bg-[#fafafa]">
            <p v-if="!messages.length" class="text-center text-xs font-bold text-[#879196] py-10">
                No messages yet. Send {{ member.name }} a note about their usage, access or requests.
            </p>

            <div v-for="m in messages" :key="m.id" class="flex gap-3" :class="m.from === 'admin' ? 'flex-row-reverse' : ''">
                <MemberAvatar :name="m.author" />
                <div class="max-w-[75%]">
                    <div class="px-4 py-3 text-xs font-bold leading-relaxed whitespace-pre-wrap break-words"
                        :class="m.from === 'admin' ? 'bg-[#232f3e] text-white' : 'bg-white border-2 border-[#eaeded] text-[#232f3e]'">
                        {{ m.body }}
                    </div>
                    <div class="mt-1 text-[9px] font-black uppercase tracking-widest text-[#879196]"
                        :class="m.from === 'admin' ? 'text-right' : ''">
                        {{ m.author }} · {{ fmt(m.at) }}
                    </div>
                </div>
            </div>
        </div>

        <form @submit.prevent="send" class="border-t-2 border-[#eaeded] p-4">
            <p v-if="!canMessage" class="text-[10px] font-bold text-[#879196]">
                You can message {{ member.name }} once they accept their invitation.
            </p>
            <div v-else class="flex gap-3 items-end">
                <textarea v-model="body" rows="2" placeholder="Write a message (Enter to send, Shift+Enter for a new line)"
                    aria-label="Message" @keydown.enter.exact.prevent="send"
                    class="flex-1 px-4 py-3 bg-white border-2 border-[#eaeded] text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none focus:border-[#232f3e] transition-colors resize-none"></textarea>
                <button type="submit" :disabled="sending || !body.trim()" :aria-busy="sending"
                    class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {{ sending ? 'Sending…' : 'Send' }}
                </button>
            </div>
        </form>
    </div>
</template>