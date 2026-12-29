<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ engine: string; version?: string }>()

const meta: Record<string, { label: string; cls: string }> = {
    postgresql: { label: 'PostgreSQL', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    mysql: { label: 'MySQL', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    mongodb: { label: 'MongoDB', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}
const m = computed(() => meta[props.engine] ?? { label: props.engine, cls: 'bg-[#fafafa] text-[#545b64] border-[#eaeded]' })
</script>

<template>
    <span class="inline-flex items-center px-2 py-1 border text-[9px] font-black uppercase tracking-widest whitespace-nowrap" :class="m.cls">
        {{ m.label }}<span v-if="version" class="ml-1 opacity-70">{{ version }}</span>
    </span>
</template>