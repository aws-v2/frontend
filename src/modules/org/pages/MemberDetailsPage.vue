<script setup lang="ts">
import { computed, watch,ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrgStore } from '../store/orgStore'
import { useMemberStore, memberTypeLabel } from '../store/memberStore'
import { useMemberDetailsStore } from '../store/memberDetailsStore'
import MemberAvatar from '../components/member/MemberAvatar.vue'
import MemberStatusBadge from '../components/member/MemberStatusBadge.vue'
import MemberOverviewTab from '../components/member/MemberOverviewTab.vue'
import MemberResourcesTab from '../components/member/MemberResourcesTab.vue'
import MemberPermissionsTab from '../components/member/MemberPermissionsTab.vue'
import MemberAllocationsTab from '../components/member/MemberAllocationsTab.vue'
import MemberMessagesTab from '../components/member/MemberMessagesTab.vue'
import SuspendMemberModal from '../components/member/SuspendMemberModal.vue'

const route = useRoute()
const router = useRouter()
const orgStore = useOrgStore()
const memberStore = useMemberStore()
const detailsStore = useMemberDetailsStore()

const memberId = computed(() => route.params.memberId as string)
const member = computed(() => memberStore.byId(memberId.value))
const details = computed(() => detailsStore.details[memberId.value])

const suspendOpen = ref(false)
const reactivating = ref(false)

const reactivate = async () => {
    if (!member.value) return
    if (!window.confirm(`Reactivate ${member.value.name}? They regain access immediately. Snapshotted resources are not restored automatically.`)) return
    reactivating.value = true
    try { await memberStore.reactivateMember(member.value.id) } finally { reactivating.value = false }
}
// Direct visits and refreshes need the member list loaded too
watch(() => orgStore.activeOrg?.id, () => {
    if (!memberStore.loaded) memberStore.fetchMembers()
}, { immediate: true })

watch([memberId, member], ([id, m]) => {
    if (m && !detailsStore.details[id]) detailsStore.fetchDetails(id)
}, { immediate: true })

/* ---------- Tabs (kept in the URL: ?tab=permissions) ---------- */
type TabKey = 'overview' | 'resources' | 'permissions' | 'allocations' | 'messages'

const tabs = computed(() => {
    const all: { key: TabKey; label: string }[] = [
        { key: 'overview', label: 'Overview' },
        { key: 'resources', label: 'Resources' },
        { key: 'permissions', label: 'Permissions' },
        { key: 'allocations', label: 'Allocations' },
        { key: 'messages', label: 'Messages' },
    ]
    // Founders are implicitly allowed everything and draw on the org facility directly
    return member.value?.type === 'founder'
        ? all.filter(t => t.key !== 'permissions' && t.key !== 'allocations')
        : all
})

const activeTab = computed<TabKey>(() => {
    const q = route.query.tab as string | undefined
    return tabs.value.find(t => t.key === q)?.key ?? 'overview'
})

const setTab = (key: string) => router.replace({ query: { ...route.query, tab: key } })
</script>

<template>
    <section class="max-w-6xl">
        <router-link to="/org/members"
            class="inline-block mb-8 text-[10px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors">
            ← Back to members
        </router-link>

        <div v-if="memberStore.loading" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">
            Loading member…
        </div>

        <div v-else-if="!member" class="bg-white border-2 border-[#eaeded] px-8 py-16 text-center">
            <h2 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Member not found</h2>
            <p class="text-xs font-bold text-[#545b64]">They may have been removed from this organization.</p>
        </div>

        <template v-else>
           <header class="flex flex-col sm:flex-row sm:items-center gap-5 mb-8">
    <MemberAvatar :name="member.name" size="lg" />
    <div class="min-w-0 flex-1">
        <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter truncate">{{ member.name }}</h1>
        <p class="mt-1 text-xs font-bold text-[#545b64]">{{ member.email }}</p>
        <div class="mt-3 flex items-center gap-3">
            <span class="inline-block px-2.5 py-1 border text-[9px] font-black uppercase tracking-widest"
                :class="member.type === 'founder'
                    ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]'
                    : 'text-[#545b64] border-[#eaeded]'">
                {{ memberTypeLabel(member.type) }}
            </span>
            <MemberStatusBadge :status="member.status" />
        </div>
    </div>

    <template v-if="member.type !== 'founder'">
        <button v-if="member.status === 'active'" type="button" id="suspend_member_btn" @click="suspendOpen = true"
            class="px-5 py-3 border-2 border-red-300 text-red-600 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:border-red-600 hover:text-white transition-all self-start sm:self-auto">
            Suspend
        </button>
        <button v-else-if="member.status === 'suspended'" type="button" id="reactivate_member_btn"
            :disabled="reactivating" @click="reactivate"
            class="px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50 self-start sm:self-auto">
            {{ reactivating ? 'Reactivating…' : 'Reactivate' }}
        </button>
    </template>
</header>

            <!-- Tab bar -->
            <div class="flex gap-1 border-b-2 border-[#eaeded] mb-8 overflow-x-auto" role="tablist">
                <button v-for="t in tabs" :key="t.key" type="button" role="tab" :id="`member_tab_${t.key}`"
                    :aria-selected="activeTab === t.key" @click="setTab(t.key)"
                    class="px-5 py-3 -mb-[2px] text-[11px] font-black uppercase tracking-widest border-b-4 whitespace-nowrap transition-colors"
                    :class="activeTab === t.key
                        ? 'text-[#232f3e] border-[#ff9900]'
                        : 'text-[#879196] border-transparent hover:text-[#232f3e]'">
                    {{ t.label }}
                </button>
            </div>

            <div v-if="!details" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">
                Loading details…
            </div>

            <template v-else>
                <SuspendMemberModal :open="suspendOpen" :member="member" :resources="details?.resources ?? []"
    @close="suspendOpen = false" />
                <MemberOverviewTab v-if="activeTab === 'overview'" :member="member" :details="details" @go-tab="setTab" />
                <MemberResourcesTab v-else-if="activeTab === 'resources'" :resources="details.resources" />
                <MemberPermissionsTab v-else-if="activeTab === 'permissions'" :member="member" />
                <MemberAllocationsTab v-else-if="activeTab === 'allocations'" :member="member" :details="details" />
                <!-- <MemberAllocationsTab v-else-if="activeTab === 'allocations'" :member="member" :details="details" @go-tab="setTab" /> -->
                <MemberMessagesTab v-else-if="activeTab === 'messages'" :member="member" :details="details" />
            </template>
        </template>
    </section>
</template>