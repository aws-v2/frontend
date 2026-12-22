<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { allocationDefs, type AllocationDef, type AllocationKey } from '../config/allocations'
import { useOrgStore } from '../store/orgStore'
import { useMemberStore } from '../store/memberStore'
import { useMemberDetailsStore, type MemberDetails } from '../store/memberDetailsStore'
import MemberAvatar from '../components/member/MemberAvatar.vue'
import AllocationThrottle from '../components/member/AllocationThrottle.vue'

const route = useRoute()
const router = useRouter()
const orgStore = useOrgStore()
const memberStore = useMemberStore()
const detailsStore = useMemberDetailsStore()

const memberId = computed(() => route.params.memberId as string)
const member = computed(() => memberStore.byId(memberId.value))
const details = computed(() => detailsStore.details[memberId.value])

watch(() => orgStore.activeOrg?.id, () => {
    if (!memberStore.loaded) memberStore.fetchMembers()
}, { immediate: true })

watch([memberId, member], ([id, m]) => {
    if (m && !detailsStore.details[id]) detailsStore.fetchDetails(id)
}, { immediate: true })

// Founders have no member allocation, so send them back
watch(member, (m) => {
    if (m?.type === 'founder')
        router.replace({ name: 'org-member-details', params: { memberId: m.id } })
}, { immediate: true })

/* ---------- Draft state ---------- */
const limitsFrom = (d: MemberDetails) =>
    Object.fromEntries(allocationDefs.map(a => [a.key, d.allocations[a.key].limit])) as Record<AllocationKey, number>

const draft = ref<Record<AllocationKey, number>>(
    Object.fromEntries(allocationDefs.map(a => [a.key, 0])) as Record<AllocationKey, number>
)
const ready = ref(false)

watch(details, (d) => {
    if (d) { draft.value = limitsFrom(d); ready.value = true }
}, { immediate: true })

const sections = [
    { title: 'Usage budgets', note: 'Consumed over time and reset each month.', defs: allocationDefs.filter(d => d.kind === 'budget') },
    { title: 'Resource limits', note: 'The most they can have at any one time.', defs: allocationDefs.filter(d => d.kind === 'limit') },
]

const changes = computed(() => {
    if (!details.value) return []
    return allocationDefs.flatMap(d => {
        const diff = draft.value[d.key] - details.value!.allocations[d.key].limit
        return diff ? [{ label: d.label, diff }] : []
    })
})
const dirty = computed(() => changes.value.length > 0)

const summary = computed(() => {
    const shown = changes.value.slice(0, 3).map(c => `${c.label} ${c.diff > 0 ? '+' : '−'}${Math.abs(c.diff)}`)
    const more = changes.value.length - 3
    return shown.join(' · ') + (more > 0 ? ` · +${more} more` : '')
})

// Permission and allocation are separate checks, so flag mismatches between them
const warningFor = (d: AllocationDef) => {
    if (!d.requires || !member.value) return null
    const has = member.value.permissions.includes(d.requires)
    const v = draft.value[d.key]
    if (v > 0 && !has)
        return { text: `${member.value.name} needs the ${d.requires} permission to use this.`, action: true }
    if (v === 0 && has)
        return { text: `Has ${d.requires} but no allocation, so can't provision.`, action: false }
    return null
}

const openPermissions = () =>
    router.push({ name: 'org-member-details', params: { memberId: memberId.value }, query: { tab: 'permissions' } })

/* ---------- Save ---------- */
const saving = ref(false)
const saveError = ref('')
const justSaved = ref(false)

const discard = () => { if (details.value) draft.value = limitsFrom(details.value); saveError.value = '' }

const save = async () => {
    saving.value = true
    saveError.value = ''
    try {
        await detailsStore.saveAllocations(memberId.value, { ...draft.value })
        justSaved.value = true
        setTimeout(() => (justSaved.value = false), 3000)
    } catch (e: any) {
        saveError.value = e?.message ?? 'Could not save the allocation. Please try again.'
    } finally {
        saving.value = false
    }
}

onBeforeRouteLeave(() => {
    if (dirty.value && !saving.value)
        return window.confirm('You have unsaved allocation changes. Leave without saving?')
})
</script>

<template>
    <section class="max-w-6xl pb-28">
        <router-link v-if="member" :to="{ name: 'org-member-details', params: { memberId: member.id }, query: { tab: 'allocations' } }"
            class="inline-block mb-8 text-[10px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors">
            ← Back to {{ member.name }}
        </router-link>

        <div v-if="memberStore.loading" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">
            Loading member…
        </div>

        <div v-else-if="!member" class="bg-white border-2 border-[#eaeded] px-8 py-16 text-center">
            <h2 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Member not found</h2>
            <p class="text-xs font-bold text-[#545b64]">They may have been removed from this organization.</p>
        </div>

        <template v-else>
            <header class="flex items-center gap-5 mb-8">
                <MemberAvatar :name="member.name" size="lg" />
                <div class="min-w-0">
                    <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-1">Manage allocation</div>
                    <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter truncate">{{ member.name }}</h1>
                    <p class="mt-1 text-xs font-bold text-[#545b64]">
                        Set how much of {{ orgStore.activeOrg?.name }}'s infrastructure {{ member.name }} can use. Changes take effect when you save.
                    </p>
                </div>
            </header>

            <div v-if="justSaved" role="status"
                class="mb-6 px-4 py-3 bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                Allocation saved.
            </div>

            <div v-if="!ready" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">
                Loading allocation…
            </div>

            <template v-else-if="details">
                <!-- Legend -->
                <div class="flex flex-wrap gap-x-6 gap-y-2 mb-8 text-[9px] font-black uppercase tracking-widest text-[#545b64]">
                    <span class="flex items-center gap-2"><i class="w-3 h-3 bg-[#232f3e] inline-block"></i> In use</span>
                    <span class="flex items-center gap-2"><i class="w-3 h-3 bg-[#ff9900] inline-block"></i> Allocated</span>
                    <span class="flex items-center gap-2"><i class="w-3 h-3 bg-emerald-400 inline-block"></i> Adding</span>
                    <span class="flex items-center gap-2"><i class="w-3 h-3 bg-red-200 border border-red-400 inline-block"></i> Removing</span>
                    <span class="flex items-center gap-2"><i class="w-3 h-3 border border-dashed border-[#c9cfd2] inline-block"></i> Available in pool</span>
                </div>

                <div v-for="s in sections" :key="s.title" class="mb-10">
                    <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">{{ s.title }}</h2>
                    <p class="text-[10px] font-bold text-[#879196] mt-1 mb-4">{{ s.note }}</p>

                    <div class="grid lg:grid-cols-2 gap-6">
                        <AllocationThrottle v-for="d in s.defs" :key="d.key" :def="d"
                            :state="details.allocations[d.key]" :warning="warningFor(d)"
                            :model-value="draft[d.key]" @update:model-value="draft[d.key] = $event"
                            @open-permissions="openPermissions" />
                    </div>
                </div>
            </template>
        </template>

        <!-- Unsaved changes bar -->
        <Transition name="fade">
            <div v-if="dirty"
                class="fixed bottom-6 left-1/2 -translate-x-1/2 md:left-[calc(50%+8rem)] z-50 w-[min(44rem,calc(100%-2rem))] bg-[#232f3e] border-2 border-[#ff9900] p-4 shadow-2xl">
                <div class="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div class="flex-1 min-w-0">
                        <p class="text-[10px] font-black uppercase tracking-widest text-white truncate">{{ summary }}</p>
                        <p v-if="saveError" role="alert" class="mt-1 text-[10px] font-bold text-red-400">{{ saveError }}</p>
                    </div>
                    <div class="flex gap-3">
                        <button type="button" @click="discard" :disabled="saving"
                            class="px-4 py-2 border-2 border-slate-500 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:border-white hover:text-white transition-all">
                            Discard
                        </button>
                        <button type="button" @click="save" :disabled="saving" :aria-busy="saving" id="save_allocation_btn"
                            class="px-5 py-2 bg-[#ff9900] text-[#232f3e] text-[10px] font-black uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50">
                            {{ saving ? 'Saving…' : 'Save allocation' }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </section>
</template>