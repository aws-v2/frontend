<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useMyDatabasesStore } from '@/modules/org/store/myDatabasesStore'
import { buildSnippets } from '@/modules/org/utils/databaseSnippets'
import StatusPill from '@/modules/org/components/staff_account/StatusPill.vue'
import EngineBadge from '@/modules/org/components/staff_account/EngineBadge.vue'
import CopyField from '@/modules/org/components/staff_account/CopyField.vue'
import CodeSnippet from '@/modules/org/components/staff_account/CodeSnippet.vue'
import UsageMeter from '@/modules/org/components/member/UsageMeter.vue'

const route = useRoute()
const orgStore = useOrgStore()
const store = useMyDatabasesStore()

const orgId = computed(() => orgStore.activeOrg?.id)
const databaseId = computed(() => route.params.databaseId as string)

watch([orgId, databaseId], ([o, d]) => { if (o && d) store.fetchDatabase(o, d) }, { immediate: true })

const db = computed(() => store.details[databaseId.value])

/* ---------- Connection snippets ---------- */
const snippets = computed(() => (db.value ? buildSnippets(db.value) : {}))
const tabs = computed(() => Object.keys(snippets.value))
const tab = ref('URI')
watch(tabs, (t) => { if (!t.includes(tab.value)) tab.value = t[0] ?? 'URI' })

/* ---------- Health ---------- */
const tone = (pct: number) => (pct >= 90 ? 'bg-red-500' : pct >= 75 ? 'bg-amber-500' : 'bg-[#ff9900]')
const health = computed(() => {
    if (!db.value) return []
    const d = db.value
    const connPct = d.maxConnections ? (d.connections / d.maxConnections) * 100 : 0
    const storagePct = d.storageAllocatedGb ? (d.storageUsedGb / d.storageAllocatedGb) * 100 : 0
    return [
        { label: 'CPU', pct: d.cpuPercent, text: `${Math.round(d.cpuPercent)}%` },
        { label: 'Memory', pct: d.memoryPercent, text: `${Math.round(d.memoryPercent)}%` },
        { label: 'Connections', pct: connPct, text: `${d.connections} of ${d.maxConnections}` },
        { label: 'Storage', pct: storagePct, text: `${d.storageUsedGb} of ${d.storageAllocatedGb} GB` },
    ]
})

/* ---------- Formatting ---------- */
const fullDate = (iso: string) =>
    new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const backupStyle: Record<string, string> = {
    completed: 'text-emerald-600', running: 'text-blue-600', failed: 'text-red-600',
}
</script>

<template>
    <section class="max-w-6xl space-y-8">
        <router-link to="/org/my/databases"
            class="inline-block text-[10px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors">
            ← Back to databases
        </router-link>

        <!-- Loading -->
        <div v-if="store.detailLoading && !db" class="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading database">
            <div class="h-16 w-2/3 bg-[#eaeded]"></div>
            <div class="grid xl:grid-cols-3 gap-8"><div class="xl:col-span-2 h-80 bg-[#eaeded]"></div><div class="h-80 bg-[#eaeded]"></div></div>
        </div>

        <!-- Errors -->
        <div v-else-if="store.detailError === 'not_found'" class="bg-white border-2 border-[#eaeded] px-8 py-16 text-center">
            <h2 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Database not found</h2>
            <p class="text-xs font-bold text-[#545b64]">It may have been deleted, or it isn't shared with you.</p>
        </div>
        <div v-else-if="store.detailError === 'failed' && !db" role="alert" class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-red-50 border-2 border-red-200">
            <span class="text-xs font-bold text-red-800">Unable to load this database.</span>
            <button type="button" @click="orgId && store.fetchDatabase(orgId, databaseId)"
                class="px-4 py-2 border-2 border-red-300 text-red-700 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:border-red-600 hover:text-white transition-all">Try again</button>
        </div>

        <template v-else-if="db">
            <!-- Header -->
            <header>
                <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196] mb-2">Database</div>
                <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter break-all">{{ db.name }}</h1>
                <div class="mt-4 flex flex-wrap items-center gap-3">
                    <EngineBadge :engine="db.engine" :version="db.version" />
                    <StatusPill :status="db.status" />
                    <span class="text-[10px] font-bold text-[#879196]">{{ db.createdByMe ? 'Created by you' : 'Assigned to you' }} · {{ db.region }}</span>
                </div>
            </header>

            <div class="grid xl:grid-cols-3 gap-8 items-start">
                <div class="xl:col-span-2 space-y-8">

                    <!-- Connection -->
                    <section class="bg-white border-2 border-[#eaeded]">
                        <div class="px-6 py-4 border-b-2 border-[#eaeded]">
                            <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">Connection</h2>
                        </div>

                        <div v-if="!db.canConnect" class="px-6 py-10 text-center">
                            <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Connection details are locked</h3>
                            <p class="text-xs font-bold text-[#545b64] mb-5">You need the permission to connect to databases before you can see how to reach this one.</p>
                            <router-link :to="{ path: '/org/my/requests', query: { for: 'rds.database.connect' } }"
                                class="inline-block px-5 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors">Request access</router-link>
                        </div>

                        <template v-else>
                            <div class="px-6 py-5 space-y-3 border-b border-[#eaeded]">
                                <CopyField label="Host" :value="db.host" />
                                <CopyField label="Port" :value="db.port" />
                                <CopyField label="Database" :value="db.databaseName" />
                                <CopyField label="Username" :value="db.username" />
                                <div class="flex items-center justify-between gap-3">
                                    <span class="text-[9px] font-black uppercase tracking-widest text-[#879196]">Encryption</span>
                                    <span class="text-[11px] font-bold" :class="db.tls ? 'text-emerald-600' : 'text-amber-700'">{{ db.tls ? 'TLS required' : 'TLS off' }}</span>
                                </div>
                                <p class="text-[10px] font-bold text-[#879196]">For your security the password is never shown here. Use the one you were given when the database was created.</p>
                            </div>

                            <div class="px-6 pt-5 flex flex-wrap gap-2" role="tablist">
                                <button v-for="t in tabs" :key="t" type="button" role="tab" :aria-selected="tab === t" @click="tab = t"
                                    class="px-3 py-2 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                                    :class="tab === t ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]' : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">{{ t }}</button>
                            </div>
                            <div class="p-6"><CodeSnippet :code="snippets[tab] ?? ''" /></div>
                        </template>
                    </section>

                    <!-- Backups -->
                    <section class="bg-white border-2 border-[#eaeded]">
                        <div class="flex items-center justify-between px-6 py-4 border-b-2 border-[#eaeded]">
                            <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">Backups</h2>
                            <span class="text-[10px] font-bold text-[#879196]">Kept for {{ db.backupRetentionDays }} days</span>
                        </div>

                        <p v-if="!db.backups.length" class="px-6 py-10 text-center text-xs font-bold text-[#545b64]">No backups yet. The first automatic backup runs in the backup window.</p>

                        <div v-else class="overflow-x-auto">
                            <table class="w-full text-left">
                                <thead>
                                    <tr class="border-b-2 border-[#eaeded]">
                                        <th class="px-6 py-3 text-[10px] font-black text-[#879196] uppercase tracking-widest">When</th>
                                        <th class="px-4 py-3 text-[10px] font-black text-[#879196] uppercase tracking-widest">Type</th>
                                        <th class="px-4 py-3 text-[10px] font-black text-[#879196] uppercase tracking-widest">Size</th>
                                        <th class="px-6 py-3 text-[10px] font-black text-[#879196] uppercase tracking-widest">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="b in db.backups" :key="b.id" class="border-b border-[#eaeded] last:border-b-0">
                                        <td class="px-6 py-3 text-xs font-bold text-[#545b64] whitespace-nowrap">{{ fullDate(b.createdAt) }}</td>
                                        <td class="px-4 py-3 text-xs font-bold text-[#545b64] capitalize">{{ b.kind }}</td>
                                        <td class="px-4 py-3 text-xs font-bold text-[#545b64]">{{ b.sizeGb }} GB</td>
                                        <td class="px-6 py-3 text-[10px] font-black uppercase tracking-widest" :class="backupStyle[b.status] ?? 'text-[#545b64]'">{{ b.status }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>

                <aside class="space-y-8">
                    <!-- Health -->
                    <section class="bg-[#fafafa] border-2 border-[#232f3e] p-6 relative overflow-hidden">
                        <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
                        <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-5">Health</h2>
                        <div class="space-y-5">
                            <div v-for="h in health" :key="h.label">
                                <div class="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
                                    <span class="text-[#545b64]">{{ h.label }}</span>
                                    <span class="text-[#232f3e]">{{ h.text }}</span>
                                </div>
                                <div class="w-full h-1.5 bg-white border border-[#eaeded]">
                                    <div class="h-full transition-all duration-700" :class="tone(h.pct)" :style="{ width: Math.min(100, h.pct) + '%' }"></div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <!-- Configuration -->
                    <section class="bg-white border-2 border-[#eaeded]">
                        <div class="px-6 py-4 border-b-2 border-[#eaeded]">
                            <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">Configuration</h2>
                        </div>
                        <dl class="px-6 py-5 space-y-3">
                            <div v-for="row in [
                                { k: 'Size', v: db.sizeClass },
                                { k: 'Compute', v: `${db.vcpu} vCPU · ${db.memoryGb} GB` },
                                { k: 'Storage', v: `${db.storageAllocatedGb} GB` },
                                { k: 'Region', v: db.region },
                                { k: 'Backup window', v: db.backupWindow ?? '—' },
                                { k: 'Maintenance', v: db.maintenanceWindow ?? '—' },
                                { k: 'Created', v: fullDate(db.createdAt) },
                            ]" :key="row.k" class="flex justify-between gap-4 text-xs">
                                <dt class="text-[9px] font-black uppercase tracking-widest text-[#879196] pt-0.5">{{ row.k }}</dt>
                                <dd class="font-bold text-[#232f3e] text-right">{{ row.v }}</dd>
                            </div>
                        </dl>
                    </section>
                </aside>
            </div>
        </template>
    </section>
</template>