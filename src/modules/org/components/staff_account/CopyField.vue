<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ label: string; value?: string | number | null }>()

const copied = ref(false)
const has = () => props.value !== null && props.value !== undefined && props.value !== ''

const copy = async () => {
    if (!has()) return
    try {
        await navigator.clipboard.writeText(String(props.value))
        copied.value = true
        setTimeout(() => { copied.value = false }, 1500)
    } catch { /* clipboard unavailable */ }
}
</script>

<template>
    <div class="flex items-center justify-between gap-3">
        <span class="text-[9px] font-black uppercase tracking-widest text-[#879196] shrink-0">{{ label }}</span>
        <span v-if="has()" class="flex items-center gap-3 min-w-0">
            <code class="text-[11px] font-bold text-[#232f3e] truncate">{{ value }}</code>
            <button type="button" @click="copy" :aria-label="`Copy ${label}`"
                class="text-[9px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors shrink-0">
                {{ copied ? 'Copied' : 'Copy' }}
            </button>
        </span>
        <span v-else class="text-[11px] font-bold text-[#c9cfd2]">Not available yet</span>
    </div>
</template>