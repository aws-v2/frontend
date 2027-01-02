<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOrgStore } from '../store/orgStore'
import { useMemberStore, type OrgMember } from '../store/memberStore'
import { permissionGroups, highImpactIds, type PermissionGroup } from '../config/permissions'
import MemberAvatar from '../components/member/MemberAvatar.vue'
import MemberStatusBadge from '../components/member/MemberStatusBadge.vue'

const router = useRouter()
const orgStore = useOrgStore()
const memberStore = useMemberStore()

watch(() => orgStore.activeOrg?.id, () => memberStore.fetchMembers(), { immediate: true })

/* ---------- Filters ---------- */
type Quick = 'all' | 'high' | 'none' | 'suspended'
const search = ref('')
const quick = ref<Quick>('all')
const service = ref<'all' | string>('all')
const selectedPerm = ref<string | null>(null)

const toggleQuick = (k: Quick) => { quick.value = quick.value === k ? 'all' : k }
const togglePerm = (id: string) => { selectedPerm.value = selectedPerm.value === id ? null : id }

/* ---------- Helpers ---------- */
const isHigh = (m: OrgMember) => m.permissions.some(p => highImpactIds.has(p))
const has = (m: OrgMember, id: string) => m.type === 'founder' || m.permissions.includes(id)

const stats = computed(() => {
    const a = memberStore.members.filter(m => m.type === 'associate')
    return {
        high: a.filter(m => m.status === 'active' && isHigh(m)).length,
        none: a.filter(m => m.status === 'active' && !m.permissions.length).length,
        suspended: a.filter(m => m.status === 'suspended' && m.permissions.length > 0).length,
        grants: a.reduce((s, m) => s + m.permissions.length, 0),
    }
})

const accessGroups = computed<PermissionGroup[]>(() => {
    const groups = permissionGroups.map(g => ({ ...g, permissions: [...g.permissions] }))
    const known = new Set(groups.flatMap(g => g.permissions.map(p => p.id)))

    for (const id of memberStore.members.flatMap(m => m.permissions)) {
        if (known.has(id)) continue
        const serviceName = id.split(/[.:]/, 1)[0] ?? 'other'
        let group = groups.find(g => g.service === serviceName)
        if (!group) {
            group = { service: serviceName, label: serviceName.toUpperCase(), permissions: [] }
            groups.push(group)
        }
        group.permissions.push({ id, label: id, description: '' })
        known.add(id)
    }

    return groups
})

const visibleGroups = computed(() =>
    service.value === 'all' ? accessGroups.value : accessGroups.value.filter(g => g.service === service.value)
)
const colCount = computed(() => visibleGroups.value.reduce((n, g) => n + g.permissions.length, 0))
const selectedLabel = computed(() =>
    accessGroups.value.flatMap(g => g.permissions).find(p => p.id === selectedPerm.value)?.label
)

const rows = computed(() => {
    const q = search.value.trim().toLowerCase()
    return memberStore.members
        .filter(m => !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q))
        .filter(m => {
            if (m.type === 'founder') return quick.value === 'all'
            if (quick.value === 'high') return m.status === 'active' && isHigh(m)
            if (quick.value === 'none') return m.status === 'active' && !m.permissions.length
            if (quick.value === 'suspended') return m.status === 'suspended' && m.permissions.length > 0
            return true
        })
        .filter(m => !selectedPerm.value || has(m, selectedPerm.value))
        .sort((a, b) => (a.type === 'founder' ? 0 : 1) - (b.type === 'founder' ? 0 : 1) || a.name.localeCompare(b.name))
})

const openPermissions = (m: OrgMember) =>
    router.push({ name: 'org-member-details', params: { memberId: m.id }, query: { tab: 'permissions' } })

const cards = computed(() => [
    { key: 'high' as const, label: 'High-impact access', value: stats.value.high, hint: 'Active members who can do costly or destructive things' },
    { key: 'none' as const, label: 'No permissions', value: stats.value.none, hint: 'Active members who cannot do anything yet' },
    { key: 'suspended' as const, label: 'Suspended with grants', value: stats.value.suspended, hint: 'Blocked, but still holding permissions' },
])
</script>

<template>
    <section class="max-w-7xl space-y-8">
        <header>
            <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">People</div>
            <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">Access control</h1>
            <p class="mt-2 text-xs font-bold text-[#545b64]">
                Who can do what in {{ orgStore.activeOrg?.name }}. Click a cell to edit that member's permissions.
            </p>
        </header>

        <!-- Health cards (click to filter) -->
        <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <button v-for="c in cards" :key="c.key" type="button" @click="toggleQuick(c.key)" :aria-pressed="quick === c.key"
                class="text-left p-6 border-2 transition-colors"
                :class="quick === c.key ? 'bg-[#232f3e] border-[#232f3e]' : 'bg-white border-[#eaeded] hover:border-[#232f3e]'">
                <div class="text-[10px] font-black uppercase tracking-widest mb-3"
                    :class="quick === c.key ? 'text-slate-400' : 'text-[#879196]'">{{ c.label }}</div>
                <div class="text-4xl font-black" :class="quick === c.key ? 'text-[#ff9900]' : 'text-[#232f3e]'">{{ c.value }}</div>
                <div class="mt-2 text-[10px] font-bold" :class="quick === c.key ? 'text-slate-400' : 'text-[#879196]'">{{ c.hint }}</div>
            </button>

            <div class="p-6 border-2 border-[#eaeded] bg-white">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Permissions granted</div>
                <div class="text-4xl font-black text-[#232f3e]">{{ stats.grants }}</div>
                <div class="mt-2 text-[10px] font-bold text-[#879196]">Across all associates</div>
            </div>
        </div>

        <!-- Matrix -->
        <div class="bg-white border-2 border-[#eaeded]">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#eaeded]">
                <div class="relative w-full lg:max-w-xs">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg class="h-4 w-4 text-[#879196]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input v-model="search" type="text" placeholder="Search name or email" aria-label="Search members"
                        class="block w-full pl-10 pr-3 py-2.5 bg-white border-2 border-[#eaeded] text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none focus:border-[#232f3e] transition-colors" />
                </div>

                <div class="flex flex-wrap gap-2">
                    <button type="button" @click="service = 'all'"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                        :class="service === 'all' ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">All</button>
                    <button v-for="g in accessGroups" :key="g.service" type="button" @click="service = g.service"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                        :class="service === g.service ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                        {{ g.service }}
                    </button>
                </div>
            </div>

            <!-- Active permission filter -->
            <div v-if="selectedPerm" class="flex items-center justify-between gap-4 px-6 py-3 bg-[#fff4e0] border-b-2 border-[#ffd699]">
                <span class="text-[11px] font-black uppercase tracking-widest text-[#b36b00]">
                    {{ rows.length }} {{ rows.length === 1 ? 'member' : 'members' }} can: {{ selectedLabel }}
                </span>
                <button type="button" @click="selectedPerm = null"
                    class="text-[9px] font-black uppercase tracking-widest text-[#b36b00] underline">Clear</button>
            </div>

            <div v-if="memberStore.loading" class="px-8 py-14 text-center text-[10px] font-black uppercase tracking-widest text-[#879196]">
                Loading access…
            </div>

            <div v-else-if="memberStore.error" class="px-8 py-12 text-center" role="alert">
                <h3 class="text-sm font-black text-red-700 uppercase tracking-widest mb-2">Could not load access</h3>
                <p class="text-xs font-bold text-[#545b64]">{{ memberStore.error }}</p>
                <button type="button" @click="memberStore.fetchMembers()"
                    class="mt-4 px-5 py-2 border-2 border-[#232f3e] text-[10px] font-black uppercase tracking-widest text-[#232f3e] hover:bg-[#232f3e] hover:text-white transition-colors">
                    Try again
                </button>
            </div>

            <div v-else class="overflow-x-auto">
                <table class="border-collapse w-full">
                    <thead>
                        <tr>
                            <th rowspan="2" class="sticky left-0 z-20 bg-white border-r-2 border-b-2 border-[#eaeded] px-6 py-4 text-left align-bottom min-w-[15rem] text-[10px] font-black uppercase tracking-widest text-[#879196]">
                                Member
                            </th>
                            <th v-for="g in visibleGroups" :key="g.service" :colspan="g.permissions.length"
                                class="px-3 py-2 bg-[#fafafa] border-l-2 border-b border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#232f3e]">
                                {{ g.label }}
                            </th>
                        </tr>
                        <tr>
                            <template v-for="g in visibleGroups" :key="g.service">
                                <th v-for="(p, i) in g.permissions" :key="p.id" class="w-12 min-w-[3rem] h-44 border-b-2 border-[#eaeded] p-0 align-bottom"
                                    :class="[i === 0 ? 'border-l-2' : 'border-l', selectedPerm === p.id ? 'bg-[#fff4e0]' : '']">
                                    <button type="button" @click="togglePerm(p.id)" :aria-pressed="selectedPerm === p.id"
                                        :title="`${p.label}: show who has this`"
                                        class="w-full h-full px-2 py-3 flex items-end justify-center text-[9px] font-black uppercase tracking-widest hover:text-[#ff9900] transition-colors"
                                        :class="p.highImpact ? 'text-[#b36b00]' : 'text-[#545b64]'">
                                        <span class="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap">{{ p.label }}</span>
                                    </button>
                                </th>
                            </template>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="m in rows" :key="m.id" class="border-b border-[#eaeded]">
                            <td class="sticky left-0 z-10 bg-white border-r-2 border-[#eaeded] px-6 py-3">
                                <div class="flex items-center gap-3">
                                    <MemberAvatar :name="m.name" />
                                    <div class="min-w-0">
                                        <router-link :to="{ name: 'org-member-details', params: { memberId: m.id } }"
                                            class="block text-xs font-black text-[#232f3e] uppercase tracking-wider hover:text-[#ff9900] transition-colors truncate">
                                            {{ m.name }}
                                        </router-link>
                                        <div class="mt-1"><MemberStatusBadge :status="m.status" /></div>
                                    </div>
                                </div>
                            </td>

                            <td v-if="m.type === 'founder'" :colspan="colCount"
                                class="px-6 text-[10px] font-black uppercase tracking-widest text-[#b36b00] bg-[#fff4e0]/50">
                                Founder: full access to everything, not limited by grants
                            </td>

                            <template v-else>
                                <template v-for="g in visibleGroups" :key="g.service">
                                    <td v-for="(p, i) in g.permissions" :key="p.id" class="p-0 text-center"
                                        :class="[i === 0 ? 'border-l-2 border-[#eaeded]' : 'border-l border-[#f3f4f4]', selectedPerm === p.id ? 'bg-[#fff4e0]/60' : '']">
                                        <button type="button" @click="openPermissions(m)"
                                            :aria-label="`${m.name}: ${p.label}, ${m.permissions.includes(p.id) ? 'granted' : 'not granted'}`"
                                            class="w-full h-12 flex items-center justify-center hover:bg-[#fafafa] transition-colors">
                                            <span v-if="m.permissions.includes(p.id)" class="w-3.5 h-3.5 rounded-full"
                                                :class="p.highImpact ? 'bg-[#ff9900]' : 'bg-[#232f3e]'"></span>
                                            <span v-else class="w-1 h-1 rounded-full bg-[#d5dbdb]"></span>
                                        </button>
                                    </td>
                                </template>
                            </template>
                        </tr>

                        <tr v-if="!rows.length">
                            <td :colspan="colCount + 1" class="px-8 py-14 text-center text-xs font-bold text-[#545b64]">
                                No members match these filters.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Legend -->
            <div class="flex flex-wrap gap-x-6 gap-y-2 px-6 py-4 border-t-2 border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#545b64]">
                <span class="flex items-center gap-2"><i class="w-3 h-3 rounded-full bg-[#232f3e] inline-block"></i> Granted</span>
                <span class="flex items-center gap-2"><i class="w-3 h-3 rounded-full bg-[#ff9900] inline-block"></i> High-impact granted</span>
                <span class="flex items-center gap-2"><i class="w-1.5 h-1.5 rounded-full bg-[#d5dbdb] inline-block"></i> Not granted</span>
                <span class="text-[#b36b00]">Amber labels are high-impact permissions</span>
            </div>
        </div>
    </section>
</template>