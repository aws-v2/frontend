<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { permissionGroups, permissionTemplates, highImpactIds, permissionLabel } from '../../config/permissions'
import { useMemberStore, type OrgMember } from '../../store/memberStore'

const props = defineProps<{ member: OrgMember }>()
const memberStore = useMemberStore()

const draft = ref<Set<string>>(new Set(props.member.permissions))
const saving = ref(false)
const confirming = ref(false)
const error = ref('')

// Re-sync after a save, or when another member is opened
watch(() => props.member.permissions, (p) => { draft.value = new Set(p); confirming.value = false }, { deep: true })

const original = computed(() => new Set(props.member.permissions))
const added = computed(() => [...draft.value].filter(p => !original.value.has(p)))
const removed = computed(() => [...original.value].filter(p => !draft.value.has(p)))
const dirty = computed(() => added.value.length > 0 || removed.value.length > 0)
const highImpactAdded = computed(() => added.value.filter(p => highImpactIds.has(p)))

const toggle = (id: string) => {
    confirming.value = false
    draft.value.has(id) ? draft.value.delete(id) : draft.value.add(id)
}

const groupCount = (ids: string[]) => ids.filter(id => draft.value.has(id)).length
const setGroup = (ids: string[], on: boolean) => {
    confirming.value = false
    ids.forEach(id => (on ? draft.value.add(id) : draft.value.delete(id)))
}

const applyTemplate = (perms: string[]) => { confirming.value = false; draft.value = new Set(perms) }
const discard = () => { draft.value = new Set(props.member.permissions); confirming.value = false; error.value = '' }

const save = async () => {
    error.value = ''
    // Two-step: high-impact grants need an explicit confirmation
    if (highImpactAdded.value.length && !confirming.value) { confirming.value = true; return }

    saving.value = true
    try {
        await memberStore.setPermissions(props.member.id, [...draft.value])
        confirming.value = false
    } catch (e: any) {
        error.value = e?.message ?? 'Could not save permissions. Please try again.'
    } finally {
        saving.value = false
    }
}
</script>

<template>
    <div class="space-y-6 pb-24">
        <!-- Templates -->
        <div class="bg-[#fafafa] border-2 border-[#eaeded] p-6">
            <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-1">Templates</div>
            <p class="text-xs font-bold text-[#545b64] mb-4">
                A shortcut that fills in the toggles below, replacing the current selection. You can still adjust each permission.
            </p>
            <div class="flex flex-wrap gap-2">
                <button v-for="t in permissionTemplates" :key="t.key" type="button" @click="applyTemplate(t.permissions)"
                    class="px-4 py-2 bg-white border-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#232f3e] hover:border-[#ff9900] hover:text-[#ff9900] transition-all">
                    {{ t.label }}
                </button>
                <button type="button" @click="applyTemplate([])"
                    class="px-4 py-2 bg-white border-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#879196] hover:border-red-500 hover:text-red-600 transition-all">
                    Clear all
                </button>
            </div>
        </div>

        <!-- Groups -->
        <div v-for="g in permissionGroups" :key="g.service" class="bg-white border-2 border-[#eaeded]">
            <div class="flex items-center justify-between px-6 py-4 border-b-2 border-[#eaeded]">
                <div>
                    <h3 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">{{ g.label }}</h3>
                    <p class="text-[10px] font-bold text-[#879196] mt-1">
                        {{ groupCount(g.permissions.map(p => p.id)) }} of {{ g.permissions.length }} granted
                    </p>
                </div>
                <div class="flex gap-4 text-[9px] font-black uppercase tracking-widest">
                    <button type="button" @click="setGroup(g.permissions.map(p => p.id), true)"
                        class="text-[#ff9900] hover:text-[#232f3e] transition-colors">Select all</button>
                    <button type="button" @click="setGroup(g.permissions.map(p => p.id), false)"
                        class="text-[#879196] hover:text-[#232f3e] transition-colors">None</button>
                </div>
            </div>

            <ul>
                <li v-for="p in g.permissions" :key="p.id"
                    class="flex items-center gap-4 px-6 py-4 border-b border-[#eaeded] last:border-b-0 transition-colors"
                    :class="added.includes(p.id) ? 'bg-emerald-50/50' : removed.includes(p.id) ? 'bg-red-50/50' : ''">
                    <div class="flex-1 min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="text-xs font-black text-[#232f3e] uppercase tracking-wider">{{ p.label }}</span>
                            <span v-if="p.highImpact"
                                class="px-1.5 py-0.5 bg-[#fff4e0] text-[#b36b00] border border-[#ffd699] text-[8px] font-black uppercase tracking-widest">
                                High impact
                            </span>
                            <span v-if="added.includes(p.id)" class="text-[9px] font-black uppercase tracking-widest text-emerald-600">Will be added</span>
                            <span v-if="removed.includes(p.id)" class="text-[9px] font-black uppercase tracking-widest text-red-600">Will be removed</span>
                        </div>
                        <div class="text-[10px] font-bold text-[#879196] mt-1">{{ p.description }} · <code>{{ p.id }}</code></div>
                    </div>

                    <button type="button" role="switch" :aria-checked="draft.has(p.id)" :aria-label="p.label"
                        @click="toggle(p.id)"
                        class="relative w-10 h-5 border-2 transition-colors shrink-0"
                        :class="draft.has(p.id) ? 'bg-[#ff9900] border-[#ff9900]' : 'bg-white border-[#eaeded]'">
                        <span class="absolute top-0.5 w-3 h-3 transition-all"
                            :class="draft.has(p.id) ? 'left-[22px] bg-white' : 'left-0.5 bg-[#879196]'"></span>
                    </button>
                </li>
            </ul>
        </div>

        <!-- Save bar -->
        <Transition name="fade">
            <div v-if="dirty"
                class="fixed bottom-6 left-1/2 -translate-x-1/2 md:left-[calc(50%+8rem)] z-50 w-[min(44rem,calc(100%-2rem))] bg-[#232f3e] border-2 border-[#ff9900] p-4 shadow-2xl">
                <div class="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div class="flex-1 min-w-0">
                        <p v-if="!confirming" class="text-[10px] font-black uppercase tracking-widest text-white">
                            <span class="text-emerald-400">+{{ added.length }} added</span>
                            <span class="mx-2 text-slate-500">·</span>
                            <span class="text-red-400">−{{ removed.length }} removed</span>
                        </p>
                        <p v-else class="text-[11px] font-bold text-white leading-snug">
                            You're granting high-impact access:
                            <span class="text-[#ff9900]">{{ highImpactAdded.map(permissionLabel).join(', ') }}</span>.
                            Confirm to continue.
                        </p>
                        <p v-if="error" role="alert" class="mt-1 text-[10px] font-bold text-red-400">{{ error }}</p>
                    </div>
                    <div class="flex gap-3">
                        <button type="button" @click="discard" :disabled="saving"
                            class="px-4 py-2 border-2 border-slate-500 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:border-white hover:text-white transition-all">
                            Discard
                        </button>
                        <button type="button" @click="save" :disabled="saving" :aria-busy="saving"
                            class="px-5 py-2 bg-[#ff9900] text-[#232f3e] text-[10px] font-black uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50">
                            {{ saving ? 'Saving…' : confirming ? 'Confirm and save' : 'Save changes' }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>