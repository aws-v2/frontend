<script setup lang="ts">
import { ref, computed } from 'vue'
import { allocationDefs } from '../../config/allocations.ts'
import type { OrgMember } from '../../store/memberStore.ts'
import type { MemberDetails } from '../../store/memberDetailsStore.ts'
import UtilizationChart from '../UtilizationChart.vue'
import UsageMeter from '../UsageMeter.vue'

const props = defineProps<{ member: OrgMember; details: MemberDetails }>()
const emit = defineEmits<{ (e: 'go-tab', tab: string): void }>()
const isFounder = computed(() => props.member.type === 'founder')



const metrics = [
    { key: 'cpuHours', label: 'CPU hours', unit: 'h', color: '#ff9900' },
    { key: 'gpuHours', label: 'GPU hours', unit: 'h', color: '#232f3e' },
    { key: 'storageGb', label: 'Storage', unit: 'GB', color: '#10b981' },
] as const

const metricKey = ref<(typeof metrics)[number]['key']>('cpuHours')
const metric = computed(() => metrics.find(m => m.key === metricKey.value)!)
const points = computed(() => props.details.usage.map(u => ({ label: u.label, value: u[metricKey.value] })))

const total = (k: 'cpuHours' | 'gpuHours') => +props.details.usage.reduce((s, u) => s + u[k], 0).toFixed(1)
const stats = computed(() => ({
    cpu: total('cpuHours'),
    gpu: total('gpuHours'),
    storage: props.details.usage.at(-1)?.storageGb ?? 0,
    active: props.details.resources.filter(r => r.status === 'running' || r.status === 'available').length,
}))

const snapshot = computed(() =>
    allocationDefs
        .filter(d => ['cpu_hours', 'gpu_hours', 'storage_gb'].includes(d.key))
        .map(d => ({ def: d, state: props.details.allocations[d.key] }))
        .filter(s => s.state.limit > 0)
)
</script>

<template>
    <div class="space-y-8">
        <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">CPU hours · 30 days</div>
                <div class="text-3xl font-black text-[#232f3e]">{{ stats.cpu }}<span class="text-sm text-[#879196]"> h</span></div>
            </div>
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">GPU hours · 30 days</div>
                <div class="text-3xl font-black text-[#232f3e]">{{ stats.gpu }}<span class="text-sm text-[#879196]"> h</span></div>
            </div>
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Storage now</div>
                <div class="text-3xl font-black text-[#232f3e]">{{ stats.storage }}<span class="text-sm text-[#879196]"> GB</span></div>
            </div>
            <div class="bg-white border-2 border-[#eaeded] p-6">
                <div class="text-[10px] font-black uppercase tracking-widest text-[#879196] mb-3">Active resources</div>
                <div class="text-3xl font-black text-[#232f3e]">{{ stats.active }}</div>
            </div>
        </div>

        <div class="grid xl:grid-cols-3 gap-8">
            <!-- Utilization -->
            <div class="xl:col-span-2 bg-white border-2 border-[#eaeded] p-6">
                <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em]">Utilization · last 30 days</h2>
                    <div class="flex gap-2">
                        <button v-for="m in metrics" :key="m.key" type="button" @click="metricKey = m.key"
                            class="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border-2 transition-colors"
                            :class="metricKey === m.key
                                ? 'bg-[#232f3e] text-[#ff9900] border-[#232f3e]'
                                : 'bg-white text-[#545b64] border-[#eaeded] hover:border-[#232f3e]'">
                            {{ m.label }}
                        </button>
                    </div>
                </div>
                <UtilizationChart :points="points" :unit="metric.unit" :color="metric.color" />
            </div>

            <!-- Allocation snapshot -->
        <div class="bg-[#fafafa] border-2 border-[#232f3e] p-6 relative overflow-hidden">
    <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>
    <h2 class="text-[10px] font-black text-[#232f3e] uppercase tracking-[0.2em] mb-6">Allocation</h2>

    <p v-if="isFounder" class="text-xs font-bold text-[#545b64]">
        Founders aren't limited by member allocations. They draw on the organization's credit facility directly.
    </p>

    <template v-else>
        <div v-if="snapshot.length" class="space-y-6">
            <UsageMeter v-for="s in snapshot" :key="s.def.key" :label="s.def.label"
                :used="s.state.used" :limit="s.state.limit" :unit="s.def.unit" />
        </div>
        <p v-else class="text-xs font-bold text-[#545b64]">
            {{ member.name }} has no allocation yet, so they can't provision anything.
        </p>

        <router-link :to="{ name: 'org-member-allocations', params: { memberId: member.id } }"
            class="block text-center w-full mt-8 py-3 border-2 border-[#232f3e] text-[9px] font-black uppercase tracking-[0.2em] hover:bg-[#232f3e] hover:text-white transition-all">
            Manage allocation
        </router-link>
    </template>
</div>
        </div>
    </div>
</template>