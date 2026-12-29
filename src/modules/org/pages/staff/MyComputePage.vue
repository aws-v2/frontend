<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyComputeStore, type ComputeInstance } from '@/modules/org/store/myComputeStore'
import AllocationGauge from '@/modules/org/components/staff_account/AllocationGauge.vue'
import StatusPill from '@/modules/org/components/staff_account/StatusPill.vue'

const orgStore = useOrgStore()
const store = useMyComputeStore()

const orgId = computed(() => orgStore.activeOrg?.id)
const orgName = computed(() => orgStore.activeOrg?.name ?? 'your workspace')

watch(orgId, (id) => (id ? store.fetchCompute(id) : store.reset()), { immediate: true })

// Poll quickly while a VM is starting or stopping, then stop
let timer: number | undefined
watch(() => store.hasTransitional, (on) => {
    window.clearInterval(timer)
    if (on) timer = window.setInterval(() => { if (orgId.value) store.fetchCompute(orgId.value, true) }, 5000)
}, { immediate: true })
onBeforeUnmount(() => window.clearInterval(timer))

const retry = () => { if (orgId.value) store.fetchCompute(orgId.value) }

/* ---------- Filters ---------- */
type Filter = 'all' | 'running' | 'stopped' | 'gpu' | 'mine' | 'assigned'
const filter = ref<Filter>('all')
const search = ref('')

const matches = (i: ComputeInstance, f: Filter) => {
    switch (f) {
        case 'running': return i.status === 'running' || i.status === 'starting'
        case 'stopped': return i.status === 'stopped' || i.status === 'stopping'
        case 'gpu': return i.gpuCount > 0
        case 'mine': return i.createdByMe
        case 'assigned': return i.assignedToMe && !i.createdByMe
        default: return true
    }
}

const filters = computed(() => ([
    { key: 'all', label: 'All' }, { key: 'running', label: 'Running' }, { key: 'stopped', label: 'Stopped' },
    { key: 'gpu', label: 'GPU' }, { key: 'mine', label: 'Created by me' }, { key: 'assigned', label: 'Assigned to me' },
] as { key: Filter; label: string }[]).map(f => ({ ...f, count: store.instances.filter(i => matches(i, f.key)).length })))

const rows = computed(() => {
    const q = search.value.trim().toLowerCase()
    return store.instances
        .filter(i => matches(i, filter.value))
        .filter(i => !q || i.name.toLowerCase().includes(q) || i.image.toLowerCase().includes(q) || (i.publicIp ?? '').includes(q))
})

/* ---------- KPIs ---------- */
const coresRunning = computed(() =>
    store.instances.filter(i => i.status === 'running').reduce((s, i) => s + i.vcpu, 0))

/* ---------- Actions ---------- */
const confirmingId = ref<string | null>(null)
const isBusy = (i: ComputeInstance) => store.busyIds.includes(i.id)

const startBlocked = (i: ComputeInstance) =>
    !store.capabilities.canStart ? "You don't have permission to start VMs." : i.startBlockedReason

const start = (i: ComputeInstance) => { if (orgId.value) store.startInstance(orgId.value, i.id) }

const stop = (i: ComputeInstance) => {
    if (confirmingId.value !== i.id) { confirmingId.value = i.id; return }
    confirmingId.value = null
    if (orgId.value) store.stopInstance(orgId.value, i.id)
}

const copied = ref('')
const copy = async (text: string) => {
    try {
        await navigator.clipboard.writeText(text)
        copied.value = text
        setTimeout(() => { copied.value = '' }, 1500)
    } catch { /* clipboard unavailable */ }
}

/* ---------- Formatting ---------- */
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const relTime = (iso: string) => {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000
    const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]]
    for (const [unit, secs] of units) if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit)
    return 'just now'
}
const fullDate = (iso: string) =>
    new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
</script>

<template>
    <section class="max-w-7xl space-y-8">

        <!-- Header -->
        <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">My infrastructure</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">Compute</h1>
                <p class="mt-2 text-xs font-bold text-[#545b64]">Virtual machines you created or that were assigned to you in {{ orgName }}.</p>
            </div>
            <router-link :to="{ path: '/org/my/requests', query: { type: 'compute' } }" id="request_vm_btn"
                class="px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors self-start sm:self-auto">
                Request a VM
            </router-link>
        </header>

        <!-- Errors -->
        <div v-if="store.error" role="alert" class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-red-50 border-2 border-red-200">
            <span class="text-xs font-bold text-red-800">{{ store.error }}</span>
            <button type="button" @click="retry"
                class="px-4 py-2 border-2 border-red-300 text-red-700 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:border-red-600 hover:text-white transition-all">Try again</button>
        </div>

        <div v-if="store.actionError" role="alert" class="flex items-center justify-between gap-3 px-5 py-4 bg-red-50 border-2 border-red-200">
            <span class="text-xs font-bold text-red-800">{{ store.actionError }}</span>
            <button type="button" aria-label="Dismiss" @click="store.actionError = null" class="text-red-700 font-black">✕</button>
        </div>

        <!-- Loading skeleton -->
        <div v-if="store.loading" class="space-y-8 animate-pulse" aria-busy="true" aria-label="Loading your virtual machines">
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6"><div v-for="n in 4" :key="n" class="h-28 bg-[#eaeded]"></div></div>
            <div class="grid sm:grid-cols-3 gap-4"><div v-for="n in 3" :key="n" class="h-28 bg-[#eaeded]"></div></div>
            <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-6"><div v-for="n in 3" :key="n" class="h-64 bg-[#eaeded]"></div></div>
        </div>

        <template v-else-if="!store.error">
            <!-- KPIs -->
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <div class="bg-[#232f3e] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                    <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                    <div class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">My VMs</div>
                    <div class="text-4xl font-black text-white">{{ store.summary.total }}</div>
                    <div class="mt-2 text-[10px] font-bold text-slate-400">{{ store.summary.stopped }} stopped</div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Running</div>
                    <div class="text-4xl font-black text-emerald-600">{{ store.summary.running }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">Using your allocation right now</div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Cores running</div>
                    <div class="text-4xl font-black text-[#232f3e]">{{ coresRunning }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">vCPUs across running VMs</div>
                </div>
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">GPU VMs</div>
                    <div class="text-4xl font-black text-[#232f3e]">{{ store.summary.gpu }}</div>
                    <div class="mt-2 text-[10px] font-bold text-[#879196]">With a graphics card attached</div>
                </div>
            </div>

            <!-- Allocation -->
            <section>
                <div class="flex items-end justify-between mb-4">
                    <div>
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">My compute allocation</h2>
                        <p class="text-[10px] font-bold text-[#879196] mt-1">What you can run, and how much you have used.</p>
                    </div>
                    <router-link to="/org/my/access" class="text-[10px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">View my access →</router-link>
                </div>

                <div v-if="!store.allocations.length" class="bg-white border-2 border-dashed border-[#eaeded] px-8 py-8 text-center text-xs font-bold text-[#545b64]">
                    You don't have a compute allocation yet. Ask your admin to assign you one.
                </div>
                <div v-else class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    <AllocationGauge v-for="a in store.allocations" :key="a.key" :label="a.label" :used="a.used" :allocated="a.allocated" :unit="a.unit" />
                </div>
            </section>

            <!-- Permission notice -->
            <p v-if="store.instances.length && !store.capabilities.canStart && !store.capabilities.canStop"
                class="px-5 py-4 bg-[#fff4e0] border-2 border-[#ffd699] text-xs font-bold text-[#b36b00]">
                You can see your VMs but you don't have permission to start or stop them.
                <router-link to="/org/my/access" class="underline font-black">See my access</router-link>
            </p>

            <!-- Toolbar -->
            <div v-if="store.instances.length" class="space-y-4">
                <div class="relative w-full lg:max-w-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg class="h-4 w-4 text-[#879196]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input v-model="search" type="text" placeholder="Search name, image or IP" aria-label="Search virtual machines"
                        class="block w-full pl-10 pr-3 py-2.5 bg-white border-2 border-[#eaeded] text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none focus:border-[#232f3e] transition-colors" />
                </div>
                <div class="flex flex-wrap gap-2">
                    <button v-for="f in filters" :key="f.key" type="button" @click="filter = f.key" :aria-pressed="filter === f.key"
                        class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                        :class="filter === f.key ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                        {{ f.label }} <span class="opacity-60">{{ f.count }}</span>
                    </button>
                </div>
            </div>

            <!-- Empty -->
            <div v-if="!store.instances.length" class="bg-white border-2 border-[#eaeded] px-8 py-16 text-center">
                <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">No virtual machines yet</h3>
                <p class="text-xs font-bold text-[#545b64] max-w-md mx-auto mb-6">
                    VMs you create, or that your admin assigns to you, will show up here. You can ask for one now.
                </p>
                <router-link :to="{ path: '/org/my/requests', query: { type: 'compute' } }"
                    class="inline-block px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">Request a VM</router-link>
            </div>

            <div v-else-if="!rows.length" class="bg-white border-2 border-[#eaeded] px-8 py-12 text-center text-xs font-bold text-[#545b64]">
                No virtual machines match your filters.
            </div>

            <!-- Instances -->
            <div v-else class="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                <article v-for="i in rows" :key="i.id" class="bg-white border-2 border-[#eaeded] hover:border-[#ff9900] transition-colors flex flex-col">
                    <div class="p-6 flex-1">
                        <div class="flex items-start justify-between gap-3">
                            <div class="min-w-0">
                                <h3 class="text-sm font-black text-[#232f3e] truncate">{{ i.name }}</h3>
                                <div class="mt-2 flex flex-wrap gap-1.5">
                                    <span v-if="i.gpuCount" class="px-1.5 py-0.5 bg-indigo-50 border border-indigo-200 text-[9px] font-black uppercase tracking-widest text-indigo-700">
                                        {{ i.gpuCount }}× {{ i.gpuModel ?? 'GPU' }}
                                    </span>
                                    <span class="px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#545b64]">
                                        {{ i.createdByMe ? 'Created by you' : 'Assigned to you' }}
                                    </span>
                                </div>
                            </div>
                            <StatusPill :status="i.status" />
                        </div>

                        <dl class="mt-5 grid grid-cols-3 gap-3">
                            <div class="bg-[#fafafa] border border-[#eaeded] px-3 py-2">
                                <dt class="text-[9px] font-black uppercase tracking-widest text-[#879196]">vCPU</dt>
                                <dd class="text-sm font-black text-[#232f3e]">{{ i.vcpu }}</dd>
                            </div>
                            <div class="bg-[#fafafa] border border-[#eaeded] px-3 py-2">
                                <dt class="text-[9px] font-black uppercase tracking-widest text-[#879196]">Memory</dt>
                                <dd class="text-sm font-black text-[#232f3e]">{{ i.memoryGb }} GB</dd>
                            </div>
                            <div class="bg-[#fafafa] border border-[#eaeded] px-3 py-2">
                                <dt class="text-[9px] font-black uppercase tracking-widest text-[#879196]">Disk</dt>
                                <dd class="text-sm font-black text-[#232f3e]">{{ i.diskGb }} GB</dd>
                            </div>
                        </dl>

                        <div class="mt-4 space-y-2">
                            <div v-for="ip in [{ label: 'Public IP', value: i.publicIp }, { label: 'Private IP', value: i.privateIp }]" :key="ip.label"
                                class="flex items-center justify-between gap-3 text-[11px] font-bold">
                                <span class="text-[#879196] uppercase tracking-widest text-[9px] font-black">{{ ip.label }}</span>
                                <span v-if="ip.value" class="flex items-center gap-2 text-[#232f3e]">
                                    <code>{{ ip.value }}</code>
                                    <button type="button" @click="copy(ip.value!)" :aria-label="`Copy ${ip.label}`"
                                        class="text-[9px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">
                                        {{ copied === ip.value ? 'Copied' : 'Copy' }}
                                    </button>
                                </span>
                                <span v-else class="text-[#c9cfd2]">None</span>
                            </div>
                        </div>

                        <div class="mt-4 text-[10px] font-bold text-[#879196]">
                            {{ i.image }} · {{ i.region }} ·
                            <time :datetime="i.createdAt" :title="fullDate(i.createdAt)">created {{ relTime(i.createdAt) }}</time>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="px-6 py-4 border-t-2 border-[#eaeded] bg-[#fafafa]">
                        <template v-if="i.status === 'stopped'">
                            <button type="button" @click="start(i)" :disabled="!!startBlocked(i) || isBusy(i)" :aria-busy="isBusy(i)"
                                class="w-full py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                                {{ isBusy(i) ? 'Starting…' : 'Start VM' }}
                            </button>
                            <p v-if="startBlocked(i)" class="mt-2 text-[10px] font-bold text-amber-700">{{ startBlocked(i) }}</p>
                        </template>

                        <template v-else-if="i.status === 'running'">
                            <div v-if="confirmingId === i.id" class="space-y-3">
                                <p class="text-[11px] font-bold text-[#545b64]">Stop {{ i.name }}? Anything running on it will end.</p>
                                <div class="flex gap-3">
                                    <button type="button" @click="confirmingId = null"
                                        class="flex-1 py-2.5 border-2 border-[#eaeded] bg-white text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:border-[#232f3e] transition-all">Keep running</button>
                                    <button type="button" @click="stop(i)"
                                        class="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-widest transition-colors">Stop VM</button>
                                </div>
                            </div>
                            <template v-else>
                                <button type="button" @click="stop(i)" :disabled="!store.capabilities.canStop || isBusy(i)" :aria-busy="isBusy(i)"
                                    class="w-full py-3 border-2 border-red-300 text-red-600 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:border-red-600 hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                                    {{ isBusy(i) ? 'Stopping…' : 'Stop VM' }}
                                </button>
                                <p v-if="!store.capabilities.canStop" class="mt-2 text-[10px] font-bold text-amber-700">You don't have permission to stop VMs.</p>
                            </template>
                        </template>

                        <button v-else type="button" disabled
                            class="w-full py-3 border-2 border-[#eaeded] bg-white text-[10px] font-black uppercase tracking-widest text-[#879196] cursor-not-allowed">
                            {{ i.status === 'failed' ? 'Failed. Contact your admin' : 'Working…' }}
                        </button>
                    </div>
                </article>
            </div>
        </template>
    </section>
</template>