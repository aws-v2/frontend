<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ code: string }>()

const copied = ref(false)
const copy = async () => {
    try {
        await navigator.clipboard.writeText(props.code)
        copied.value = true
        setTimeout(() => { copied.value = false }, 1500)
    } catch { /* clipboard unavailable */ }
}
</script>

<template>
    <div class="relative bg-[#232f3e]">
        <button type="button" @click="copy"
            class="absolute top-3 right-3 px-3 py-1.5 border border-slate-500 text-[9px] font-black uppercase tracking-widest text-slate-300 hover:border-[#ff9900] hover:text-[#ff9900] transition-colors">
            {{ copied ? 'Copied' : 'Copy' }}
        </button>
        <pre class="p-5 pr-24 overflow-x-auto text-[11px] leading-relaxed text-slate-100"><code>{{ code }}</code></pre>
    </div>
</template>