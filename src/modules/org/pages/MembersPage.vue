<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOrgStore } from '../store/orgStore'
import { useMemberStore, memberCan, memberTypeLabel, type MemberStatus, type OrgMember } from '../store/memberStore'
import MemberAvatar from '../components/member/MemberAvatar.vue'
import MemberStatusBadge from '../components/member/MemberStatusBadge.vue'
import InviteMemberModal from '../components/member/InviteMemberModal.vue'

const router = useRouter()
const orgStore = useOrgStore()
const memberStore = useMemberStore()

const search = ref('')
const statusFilter = ref<'all' | MemberStatus>('all')
const inviteOpen = ref(false)

// Reload whenever the active organization changes
watch(() => orgStore.activeOrg?.id, () => memberStore.fetchMembers(), { immediate: true })

/* ---------- Analytics ---------- */
const stats = computed(() => {
    const all = memberStore.members
    const founders = all.filter(m => m.type === 'founder').length
    const active = all.filter(m => m.status === 'active').length
    return {
        total: all.length,
        founders,
        associates: all.length - founders,
        active,
        activePct: all.length ? Math.round((active / all.length) * 100) : 0,
        pending: all.filter(m => m.status === 'pending').length,
        gpu: all.filter(m => m.status === 'active' && memberCan(m, 'ec2.vm.gpu.provision')).length,
    }
})

/* ---------- Table ---------- */
const tabs = computed(() => [
    { key: 'all' as const, label: 'All', count: memberStore.members.length },
    { key: 'active' as const, label: 'Active', count: memberStore.members.filter(m => m.status === 'active').length },
    { key: 'pending' as const, label: 'Pending', count: memberStore.members.filter(m => m.status === 'pending').length },
    { key: 'suspended' as const, label: 'Suspended', count: memberStore.members.filter(m => m.status === 'suspended').length },
])

const rows = computed(() => {
    const q = search.value.trim().toLowerCase()
    return memberStore.members
        .filter(m => statusFilter.value === 'all' || m.status === statusFilter.value)
        .filter(m => !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q))
        .sort((a, b) =>
            (a.type === 'founder' ? 0 : 1) - (b.type === 'founder' ? 0 : 1) || a.name.localeCompare(b.name)
        )
})

const MAX_CHIPS = 2
const serviceStyles: Record<string, string> = {
    ec2: 'bg-blue-50 text-blue-700 border-blue-200',
    rds: 'bg-purple-50 text-purple-700 border-purple-200',
    s3: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    organization: 'bg-[#fff4e0] text-[#b36b00] border-[#ffd699]',
}
const chipStyle = (permission: string) =>
    serviceStyles[permission.split(/[.:]/)[0] ?? ''] ?? 'bg-[#fafafa] text-[#545b64] border-[#eaeded]'

const openMember = (m: OrgMember) =>
    router.push({ name: 'org-member-details', params: { memberId: m.id } })
</script>

<template>
    <section class="max-w-7xl space-y-8">

        <!-- Header -->
        <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">People</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">Members</h1>
                <p class="mt-2 text-xs font-bold text-[#545b64]">
                    Everyone invited into {{ orgStore.activeOrg?.name }}. Their usage is billed to the organization.
                </p>
            </div>
            <button type="button" id="invite_member_btn" @click="inviteOpen = true"
                class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors self-start sm:self-auto">
                Invite member
            </button>
        </header>

        <!-- Analytics -->
        <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <div class="bg-[#232f3e] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                <div class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Total members</div>
                <div class="text-4xl font-black text-white">{{ stats.total }}</div>
                <div class="mt-2 text-[10px] font-bold text-slate-400">
                    {{ stats.founders }} founder · {{ stats.associates }} associates
                </div>
            </div>

            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Active</div>
                <div class="text-4xl font-black text-[#232f3e]">{{ stats.active }}</div>
                <div class="w-full h-1.5 bg-white border border-[#eaeded] mt-3">
                    <div class="h-full bg-emerald-500" :style="{ width: stats.activePct + '%' }"></div>
                </div>
                <div class="mt-2 text-[10px] font-bold text-[#879196]">{{ stats.activePct }}% of members</div>
            </div>

            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Pending invitations</div>
                <div class="text-4xl font-black text-[#232f3e]">{{ stats.pending }}</div>
                <div class="mt-2 text-[10px] font-bold text-[#879196]">Awaiting acceptance</div>
            </div>

            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">GPU access</div>
                <div class="text-4xl font-black text-[#232f3e]">{{ stats.gpu }}</div>
                <div class="mt-2 text-[10px] font-bold text-[#879196]">Active members who can provision GPU VMs</div>
            </div>
        </div>

        <!-- Table card -->
        <div class="bg-white border-2 border-[#eaeded]">

            <!-- Toolbar -->
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#eaeded]">
                <div class="relative w-full lg:max-w-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg class="h-4 w-4 text-[#879196]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input v-model="search" type="text" placeholder="Search name or email" aria-label="Search members"
                        class="block w-full pl-10 pr-3 py-2.5 bg-white border-2 border-[#eaeded] text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none focus:border-[#232f3e] transition-colors" />
                </div>

                <div class="flex flex-wrap gap-2">
                    <button v-for="t in tabs" :key="t.key" type="button" @click="statusFilter = t.key"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                        :class="statusFilter === t.key
                            ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]'
                            : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                        {{ t.label }} <span class="opacity-60">{{ t.count }}</span>
                    </button>
                </div>
            </div>

            <!-- Loading skeleton -->
            <div v-if="memberStore.loading" class="divide-y divide-[#eaeded]" aria-busy="true">
                <div v-for="n in 4" :key="n" class="flex items-center gap-4 px-8 py-5 animate-pulse">
                    <div class="w-9 h-9 bg-[#eaeded]"></div>
                    <div class="h-3 w-40 bg-[#eaeded]"></div>
                    <div class="h-3 w-56 bg-[#eaeded] hidden md:block"></div>
                    <div class="h-3 w-24 bg-[#eaeded] ml-auto"></div>
                </div>
            </div>

            <div v-else-if="memberStore.error" class="px-8 py-12 text-center" role="alert">
                <h3 class="text-sm font-black text-red-700 uppercase tracking-widest mb-2">Could not load members</h3>
                <p class="text-xs font-bold text-[#545b64]">{{ memberStore.error }}</p>
                <button type="button" @click="memberStore.fetchMembers()"
                    class="mt-4 px-5 py-2 border-2 border-[#232f3e] text-[10px] font-black uppercase tracking-widest text-[#232f3e] hover:bg-[#232f3e] hover:text-white transition-colors">
                    Try again
                </button>
            </div>

            <!-- Empty -->
            <div v-else-if="!rows.length" class="px-8 py-16 text-center">
                <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">
                    {{ memberStore.members.length ? 'No members match your filters' : 'No members yet' }}
                </h3>
                <p class="text-xs font-bold text-[#545b64]">
                    {{ memberStore.members.length ? 'Try a different search or status.' : 'Invite your first team member to get started.' }}
                </p>
            </div>

            <!-- Table -->
            <div v-else class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead>
                        <tr class="border-b-2 border-[#eaeded]">
                            <th class="px-8 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Member</th>
                            <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Email</th>
                            <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Role</th>
                            <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Permissions</th>
                            <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Status</th>
                            <th class="px-8 py-4"><span class="sr-only">Open</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="m in rows" :key="m.id" tabindex="0" @click="openMember(m)"
                            @keydown.enter="openMember(m)"
                            class="border-b border-[#eaeded] hover:bg-[#fafafa] focus:bg-[#fafafa] focus:outline-none transition-colors cursor-pointer group">

                            <td class="px-8 py-4">
                                <div class="flex items-center gap-3">
                                    <MemberAvatar :name="m.name" />
                                    <router-link :to="{ name: 'org-member-details', params: { memberId: m.id } }" @click.stop
                                        class="text-xs font-black text-[#232f3e] uppercase tracking-wider hover:text-[#ff9900] transition-colors">
                                        {{ m.name }}
                                    </router-link>
                                </div>
                            </td>

                            <td class="px-4 py-4 text-xs font-bold text-[#545b64]">{{ m.email }}</td>

                            <td class="px-4 py-4">
                                <span class="inline-block px-2.5 py-1 border text-[9px] font-black uppercase tracking-widest"
                                    :class="m.type === 'founder'
                                        ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]'
                                        : 'text-[#545b64] border-[#eaeded]'">
                                    {{ memberTypeLabel(m.type) }}
                                </span>
                            </td>

                            <td class="px-4 py-4">
                                <span v-if="m.type === 'founder'"
                                    class="inline-block px-2 py-1 border text-[9px] font-black uppercase tracking-widest bg-[#fff4e0] text-[#b36b00] border-[#ffd699]">
                                    Full access
                                </span>
                                <span v-else-if="!m.permissions.length"
                                    class="text-[10px] font-bold text-[#879196]">No permissions</span>
                                <div v-else class="flex flex-wrap items-center gap-1.5" :title="m.permissions.join('\n')">
                                    <span v-for="p in m.permissions.slice(0, MAX_CHIPS)" :key="p"
                                        class="px-2 py-1 border text-[9px] font-bold" :class="chipStyle(p)">
                                        {{ p }}
                                    </span>
                                    <span v-if="m.permissions.length > MAX_CHIPS"
                                        class="px-2 py-1 border border-[#eaeded] text-[9px] font-black text-[#545b64]">
                                        +{{ m.permissions.length - MAX_CHIPS }} more
                                    </span>
                                </div>
                            </td>

                            <td class="px-4 py-4"><MemberStatusBadge :status="m.status" /></td>

                            <td class="px-8 py-4 text-right">
                                <svg class="w-4 h-4 inline text-[#879196] group-hover:text-[#ff9900] group-hover:translate-x-1 transition-all"
                                    fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M9 5l7 7-7 7" />
                                </svg>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="px-8 py-4 border-t-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#879196]">
                Showing {{ rows.length }} of {{ memberStore.members.length }} members
            </div>
        </div>

        <InviteMemberModal :open="inviteOpen" @close="inviteOpen = false" />
    </section>
</template>