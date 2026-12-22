<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useMemberStore, type OrgMember } from '../../store/memberStore'
import type { MemberResource, ResourceType } from '../../store/memberDetailsStore'

const props = defineProps<{ open: boolean; member: OrgMember; resources: MemberResource[] }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const memberStore = useMemberStore()

type OptKey = 'deleteBuckets' | 'releaseVms' | 'releaseDatabases' | 'releaseProjects'

const rows: { key: OptKey; label: string; desc: string; types: ResourceType[]; danger?: boolean }[] = [
    { key: 'deleteBuckets', label: 'Delete buckets and files', types: ['bucket'], danger: true,
      desc: 'Permanently deletes every bucket and object this member owns. Cannot be undone.' },
    { key: 'releaseVms', label: 'Snapshot and release VMs', types: ['vm', 'gpu'],
      desc: 'Snapshots each VM into the default_suspended bucket, then frees the compute.' },
    { key: 'releaseDatabases', label: 'Snapshot and release databases', types: ['database'],
      desc: 'Snapshots each database into the default_suspended bucket, then releases it.' },
    { key: 'releaseProjects', label: 'Snapshot and release ML projects', types: ['sagemaker'],
      desc: 'Snapshots each project into the default_suspended bucket, then releases it.' },
]

const fresh = () => ({ deleteBuckets: false, releaseVms: false, releaseDatabases: false, releaseProjects: false })
const choices = ref<Record<OptKey, boolean>>(fresh())
const reason = ref('')
const typed = ref('')
const submitting = ref(false)
const error = ref('')

watch(() => props.open, (o) => {
    if (o) { choices.value = fresh(); reason.value = ''; typed.value = ''; error.value = ''; submitting.value = false }
})

const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && props.open && !submitting.value) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))

const count = (types: ResourceType[]) => props.resources.filter(r => types.includes(r.type)).length
const setAll = (on: boolean) => (Object.keys(choices.value) as OptKey[]).forEach(k => (choices.value[k] = on))

const confirmed = computed(() =>
    !choices.value.deleteBuckets || typed.value.trim().toLowerCase() === props.member.name.toLowerCase()
)
const anySelected = computed(() => Object.values(choices.value).some(Boolean))

const submit = async () => {
    if (!confirmed.value) return
    submitting.value = true
    error.value = ''
    try {
        await memberStore.suspendMember(props.member.id, { ...choices.value, reason: reason.value.trim() || undefined })
        emit('close')
    } catch (e: any) {
        error.value = e?.message ?? 'Could not start the suspension. Please try again.'
    } finally {
        submitting.value = false
    }
}
</script>

<template>
    <Transition name="fade">
        <div v-if="open" class="fixed inset-0 z-[200] bg-[#232f3e]/40 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto"
            @click.self="!submitting && emit('close')">
            <form @submit.prevent="submit" role="dialog" aria-modal="true" aria-labelledby="suspend_title"
                class="w-full max-w-xl bg-white border-2 border-[#232f3e] p-8 relative overflow-hidden shadow-2xl my-auto">
                <div class="absolute top-0 right-0 w-2 h-full bg-red-500"></div>

                <h2 id="suspend_title" class="text-2xl font-black text-[#232f3e] uppercase tracking-tighter mb-1">
                    Suspend {{ member.name }}
                </h2>
                <p class="text-xs font-bold text-[#545b64] mb-5">
                    Access is blocked immediately. Choose what happens to their resources.
                </p>

                <div class="flex gap-2 mb-4 text-[9px] font-black uppercase tracking-widest">
                    <button type="button" @click="setAll(false)"
                        class="px-3 py-1.5 border-2 border-[#eaeded] text-[#545b64] hover:border-[#232f3e] transition-colors">Restrict access only</button>
                    <button type="button" @click="setAll(true)"
                        class="px-3 py-1.5 border-2 border-[#eaeded] text-[#545b64] hover:border-red-500 hover:text-red-600 transition-colors">Release everything</button>
                </div>

                <ul class="border-2 border-[#eaeded] divide-y divide-[#eaeded]">
                    <li v-for="r in rows" :key="r.key" class="flex items-center gap-4 px-4 py-3"
                        :class="choices[r.key] && r.danger ? 'bg-red-50' : ''">
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2">
                                <span class="text-xs font-black uppercase tracking-wider"
                                    :class="r.danger ? 'text-red-700' : 'text-[#232f3e]'">{{ r.label }}</span>
                                <span class="px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] text-[9px] font-black text-[#879196]">
                                    {{ count(r.types) }} found
                                </span>
                            </div>
                            <p class="text-[10px] font-bold text-[#879196] mt-1">{{ r.desc }}</p>
                        </div>
                        <button type="button" role="switch" :aria-checked="choices[r.key]" :aria-label="r.label"
                            @click="choices[r.key] = !choices[r.key]"
                            class="relative w-10 h-5 border-2 transition-colors shrink-0"
                            :class="choices[r.key] ? (r.danger ? 'bg-red-500 border-red-500' : 'bg-[#ff9900] border-[#ff9900]') : 'bg-white border-[#eaeded]'">
                            <span class="absolute top-0.5 w-3 h-3 transition-all"
                                :class="choices[r.key] ? 'left-[22px] bg-white' : 'left-0.5 bg-[#879196]'"></span>
                        </button>
                    </li>
                </ul>

                <p class="mt-3 text-[10px] font-bold" :class="anySelected ? 'text-amber-700' : 'text-[#545b64]'">
                    {{ anySelected
                        ? 'Selected resources are handled as described above. Anything left unchecked stays untouched.'
                        : 'Nothing will be deleted or released. Their access is blocked and resources are left as they are.' }}
                </p>

                <label for="suspend_reason" class="block mt-5 mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e]">
                    Reason <span class="text-[#879196] font-bold normal-case tracking-normal">(optional, kept in the audit log)</span>
                </label>
                <textarea id="suspend_reason" v-model="reason" rows="2" maxlength="200"
                    class="w-full px-4 py-3 bg-white border-2 border-[#eaeded] text-xs font-bold text-[#232f3e] outline-none focus:border-[#232f3e] resize-none"></textarea>

                <div v-if="choices.deleteBuckets" class="mt-4">
                    <label for="suspend_confirm" class="block mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-red-700">
                        Type "{{ member.name }}" to confirm permanent deletion
                    </label>
                    <input id="suspend_confirm" v-model="typed" type="text" autocomplete="off"
                        class="w-full px-4 py-3 bg-white border-2 border-red-300 text-xs font-bold text-[#232f3e] outline-none focus:border-red-500" />
                </div>

                <p v-if="error" role="alert" class="mt-4 text-[10px] font-bold text-red-600">{{ error }}</p>

                <div class="flex justify-end gap-3 mt-6">
                    <button type="button" @click="emit('close')" :disabled="submitting"
                        class="px-6 py-3 border-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:border-[#232f3e] hover:text-[#232f3e] transition-all">
                        Cancel
                    </button>
                    <button type="submit" id="confirm_suspend_btn" :disabled="!confirmed || submitting" :aria-busy="submitting"
                        class="px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                        {{ submitting ? 'Suspending…' : 'Suspend member' }}
                    </button>
                </div>
            </form>
        </div>
    </Transition>
</template>