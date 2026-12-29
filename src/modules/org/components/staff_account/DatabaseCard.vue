<script setup lang="ts">
import { computed } from 'vue'
import { needsAttention, type DatabaseSummary } from "../../store/myDatabaseStore.ts"
import StatusPill from './StatusPill.vue'
import EngineBadge from './EngineBadge.vue'
import CopyField from './CopyField.vue'
import UsageMeter from '@/modules/org/components/UsageMeter.vue'

const props = defineProps<{ db: DatabaseSummary; canConnect: boolean }>()

const endpoint = computed(() => (props.db.host ? `${props.db.host}:${props.db.port}` : null))
const attention = computed(() => needsAttention(props.db))
const nearlyFull = computed(() => props.db.storageAllocatedGb > 0 && props.db.storageUsedGb / props.db.storageAllocatedGb >= 0.85)

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const relTime = (iso: string) => {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000
    const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]]
    for (const [unit, secs] of units) if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit)
    return 'just now'
}
</script>

<template>
    <article class="bg-white border-2 hover:border-[#ff9900] transition-colors flex flex-col"
        :class="attention ? 'border-amber-300' : 'border-[#eaeded]'">
        <div class="p-6 flex-1">
            <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                    <router-link :to="{ name: 'org-my-database-details', params: { databaseId: db.id } }"
                        class="block text-sm font-black text-[#232f3e] truncate hover:text-[#ff9900] transition-colors">{{ db.name }}</router-link>
                    <div class="mt-2 flex flex-wrap items-center gap-1.5">
                        <EngineBadge :engine="db.engine" :version="db.version" />
                        <span class="px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#545b64]">{{ db.sizeClass }}</span>
                    </div>
                </div>
                <StatusPill :status="db.status" />
            </div>

            <div class="mt-5">
                <UsageMeter label="Storage" :used="db.storageUsedGb" :limit="db.storageAllocatedGb" unit="GB" />
                <p v-if="nearlyFull" class="mt-1.5 text-[10px] font-bold text-amber-700">Almost full. Ask your admin for more storage.</p>
            </div>

            <div class="mt-5">
                <CopyField v-if="canConnect" label="Endpoint" :value="endpoint" />
                <p v-else class="text-[10px] font-bold text-[#879196]">Connection details are hidden. You don't have permission to connect.</p>
            </div>

            <div class="mt-4 text-[10px] font-bold text-[#879196]">
                {{ db.vcpu }} vCPU · {{ db.memoryGb }} GB · {{ db.region }} ·
                {{ db.createdByMe ? 'Created by you' : 'Assigned to you' }}
            </div>
        </div>

        <div class="px-6 py-4 border-t-2 border-[#eaeded] bg-[#fafafa] flex items-center justify-between gap-3">
            <span class="text-[10px] font-bold" :class="db.lastBackupAt ? 'text-[#879196]' : 'text-amber-700'">
                {{ db.lastBackupAt ? `Backed up ${relTime(db.lastBackupAt)}` : 'No backup yet' }}
            </span>
            <router-link :to="{ name: 'org-my-database-details', params: { databaseId: db.id } }"
                class="text-[10px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors">Details →</router-link>
        </div>
    </article>
</template>