<script setup lang="ts">
import { ref, computed } from 'vue'
import type { MemberResource, ResourceStatus, ResourceType } from '../../store/memberDetailsStore'

const props = defineProps<{ resources: MemberResource[] }>()

const typeMeta: Record<ResourceType, { label: string; plural: string; style: string }> = {
    vm: { label: 'VM', plural: 'VMs', style: 'bg-blue-50 text-blue-700 border-blue-200' },
    gpu: { label: 'GPU VM', plural: 'GPU VMs', style: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    database: { label: 'Database', plural: 'Databases', style: 'bg-purple-50 text-purple-700 border-purple-200' },
    bucket: { label: 'Bucket', plural: 'Buckets', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    lambda: { label: 'Lambda', plural: 'Lambdas', style: 'bg-orange-50 text-orange-700 border-orange-200' },
    sagemaker: { label: 'AI & ML', plural: 'AI & ML projects', style: 'bg-pink-50 text-pink-700 border-pink-200' },
}

const statusStyle: Record<ResourceStatus, string> = {
    running: 'text-emerald-600',
    available: 'text-emerald-600',
    stopped: 'text-[#879196]',
    failed: 'text-red-600',
}

const types = Object.keys(typeMeta) as ResourceType[]
const filter = ref<'all' | ResourceType>('all')

const tiles = computed(() => [
    { key: 'all' as const, label: 'All', count: props.resources.length },
    ...types.map(t => ({ key: t, label: typeMeta[t].plural, count: props.resources.filter(r => r.type === t).length })),
])

const rows = computed(() =>
    props.resources
        .filter(r => filter.value === 'all' || r.type === filter.value)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
)

const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
    <div class="space-y-6">
        <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
            <button v-for="t in tiles" :key="t.key" type="button" @click="filter = t.key"
                class="text-left p-4 border-2 transition-colors"
                :class="filter === t.key ? 'bg-[#232f3e] border-[#232f3e]' : 'bg-white border-[#eaeded] hover:border-[#232f3e]'">
                <div class="text-2xl font-black" :class="filter === t.key ? 'text-[#ff9900]' : 'text-[#232f3e]'">{{ t.count }}</div>
                <div class="text-[9px] font-black uppercase tracking-widest mt-1"
                    :class="filter === t.key ? 'text-slate-300' : 'text-[#879196]'">{{ t.label }}</div>
            </button>
        </div>

        <div class="bg-white border-2 border-[#eaeded]">
            <div v-if="!rows.length" class="px-8 py-16 text-center">
                <h3 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Nothing here yet</h3>
                <p class="text-xs font-bold text-[#545b64]">Resources this member creates will appear here.</p>
            </div>

            <div v-else class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead>
                        <tr class="border-b-2 border-[#eaeded]">
                            <th class="px-8 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Name</th>
                            <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Type</th>
                            <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Details</th>
                            <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Status</th>
                            <th class="px-8 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Created</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="r in rows" :key="r.id" class="border-b border-[#eaeded] hover:bg-[#fafafa] transition-colors">
                            <td class="px-8 py-4 text-xs font-black text-[#232f3e]">{{ r.name }}</td>
                            <td class="px-4 py-4">
                                <span class="inline-block px-2 py-1 border text-[9px] font-black uppercase tracking-widest"
                                    :class="typeMeta[r.type].style">{{ typeMeta[r.type].label }}</span>
                            </td>
                            <td class="px-4 py-4 text-xs font-bold text-[#545b64]">{{ r.detail }}</td>
                            <td class="px-4 py-4 text-[10px] font-black uppercase tracking-widest" :class="statusStyle[r.status]">{{ r.status }}</td>
                            <td class="px-8 py-4 text-xs font-bold text-[#545b64]">{{ fmtDate(r.createdAt) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>