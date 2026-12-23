<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useOrgStore } from '../../store/orgStore'
import { useMyAccessStore } from '../../store/myAccessStore'
import { permissionGroups } from '../../config/permissions'
import { allocationDefs, type AllocationDef } from '../../config/allocations'
import UsageMeter from '../../components/UsageMeter.vue'

const orgStore = useOrgStore()
const store = useMyAccessStore()

watch(() => orgStore.activeOrg?.id, () => store.fetchAccess(), { immediate: true })

const onlyGranted = ref(false)

const allPerms = permissionGroups.flatMap(g => g.permissions)
const granted = computed(() => new Set(store.access?.permissions ?? []))
const alloc = (d: AllocationDef) => store.access!.allocations[d.key]

const stats = computed(() => ({
    granted: allPerms.filter(p => granted.value.has(p.id)).length,
    total: allPerms.length,
    high: allPerms.filter(p => p.highImpact && granted.value.has(p.id)).length,
    allocations: store.access ? allocationDefs.filter(d => alloc(d).limit > 0).length : 0,
}))

const groups = computed(() =>
    permissionGroups
        .map(g => ({ ...g, permissions: g.permissions.filter(p => !onlyGranted.value || granted.value.has(p.id)) }))
        .filter(g => g.permissions.length)
)

const sections = [
    { title: 'Usage budgets', note: 'Used over time and reset each month.', defs: allocationDefs.filter(d => d.kind === 'budget') },
    { title: 'Resource limits', note: 'The most you can have at any one time.', defs: allocationDefs.filter(d => d.kind === 'limit') },
]

// Permission and allocation are separate checks: flag when one is missing the other
const allocNote = (d: AllocationDef) => {
    const a = alloc(d)
    if (d.requires && a.limit > 0 && !granted.value.has(d.requires)) return `You need the ${d.requires} permission to use this.`
    if (a.limit > 0 && a.used / a.limit >= 0.9) return 'Almost used up. Ask your admin for more.'
    return ''
}
const noAllocation = (permId: string) => {
    const defs = allocationDefs.filter(d => d.requires === permId)
    return defs.length > 0 && defs.every(d => alloc(d).limit === 0)
}
</script>

<template>
    <section class="max-w-6xl space-y-8">
        <header>
            <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">Account</div>
            <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">My access</h1>
            <p class="mt-2 text-xs font-bold text-[#545b64]">What you are allowed to do in {{ orgStore.activeOrg?.name }}, and how much of it you have.</p>
        </header>

        <div v-if="store.loading || !store.access" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Loading your access…</div>

        <template v-else>
            <div v-if="store.access.status === 'suspended'" role="alert"
                class="px-5 py-4 bg-red-50 border-2 border-red-200 text-xs font-bold text-red-800">
                Your access is suspended. You can't create or use resources until your admin reactivates your account.
            </div>

            <!-- Summary -->
            <div class="grid sm:grid-cols-3 gap-6">
                <div class="bg-[#232f3e] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                    <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                    <div class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Permissions</div>
                    <div class="text-4xl font-black text-white">{{ stats.granted }}<span class="text-sm text-slate-400"> of {{ stats.total }}</span></div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">High-impact access</div>
                    <div class="text-4xl font-black text-[#232f3e]">{{ stats.high }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">Costly or destructive actions</div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Active allocations</div>
                    <div class="text-4xl font-black text-[#232f3e]">{{ stats.allocations }}<span class="text-sm text-[#879196]"> of {{ allocationDefs.length }}</span></div>
                </div>
            </div>

            <div class="grid xl:grid-cols-2 gap-8 items-start">
                <!-- Allocation -->
                <div class="space-y-6">
                    <div v-for="s in sections" :key="s.title" class="bg-white border-2 border-[#eaeded]">
                        <div class="px-6 py-4 border-b-2 border-[#eaeded]">
                            <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">{{ s.title }}</h2>
                            <p class="text-[10px] font-bold text-[#879196] mt-1">{{ s.note }}</p>
                        </div>
                        <div v-for="d in s.defs" :key="d.key" class="px-6 py-4 border-b border-[#eaeded] last:border-b-0">
                            <UsageMeter v-if="alloc(d).limit > 0" :label="d.label" :used="alloc(d).used" :limit="alloc(d).limit" :unit="d.unit" />
                            <div v-else class="flex items-center justify-between">
                                <span class="text-[10px] font-black uppercase tracking-widest text-[#545b64]">{{ d.label }}</span>
                                <span class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Not allocated</span>
                            </div>
                            <p class="mt-1.5 text-[10px] font-bold text-[#879196]">{{ d.hint }}</p>
                            <p v-if="allocNote(d)" class="mt-1 text-[10px] font-bold text-amber-700">{{ allocNote(d) }}</p>
                        </div>
                    </div>
                </div>

                <!-- Permissions -->
                <div class="bg-white border-2 border-[#eaeded]">
                    <div class="flex items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#eaeded]">
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">Permissions</h2>
                        <button type="button" @click="onlyGranted = !onlyGranted" :aria-pressed="onlyGranted"
                            class="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                            :class="onlyGranted ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                            Only what I can do
                        </button>
                    </div>

                    <div v-if="!groups.length" class="px-6 py-12 text-center text-xs font-bold text-[#545b64]">
                        You don't have any permissions yet. Ask your admin for access.
                    </div>

                    <div v-for="g in groups" :key="g.service">
                        <div class="px-6 py-2 bg-[#fafafa] border-b border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#879196]">{{ g.label }}</div>
                        <ul>
                            <li v-for="p in g.permissions" :key="p.id" class="flex items-start gap-3 px-6 py-3 border-b border-[#eaeded] last:border-b-0"
                                :class="granted.has(p.id) ? '' : 'opacity-60'">
                                <svg v-if="granted.has(p.id)" class="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                                </svg>
                                <svg v-else class="w-4 h-4 mt-0.5 shrink-0 text-[#879196]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                <div class="flex-1 min-w-0">
                                    <div class="flex flex-wrap items-center gap-2">
                                        <span class="text-xs font-black text-[#232f3e] uppercase tracking-wider">{{ p.label }}</span>
                                        <span v-if="p.highImpact && granted.has(p.id)"
                                            class="px-1.5 py-0.5 bg-[#fff4e0] text-[#b36b00] border border-[#ffd699] text-[8px] font-black uppercase tracking-widest">High impact</span>
                                    </div>
                                    <div class="text-[10px] font-bold text-[#879196] mt-0.5">{{ p.description }}</div>
                                    <div v-if="granted.has(p.id) && noAllocation(p.id)" class="text-[10px] font-bold text-amber-700 mt-1">
                                        You have this permission but no allocation, so you can't use it yet.
                                    </div>
                                </div>
                                <router-link v-if="!granted.has(p.id)" :to="{ name: 'org-my-requests', query: { for: p.id } }"
                                    class="text-[9px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors whitespace-nowrap">
                                    Request access
                                </router-link>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </template>
    </section>
</template>