<script setup lang="ts">
import { computed } from 'vue'
import type { AllocationDef } from '../../config/allocations'
import type { AllocationState } from '../../store/memberDetailsStore'

const props = defineProps<{
    def: AllocationDef
    state: AllocationState
    modelValue: number
    warning?: { text: string; action?: boolean } | null
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', v: number): void
    (e: 'open-permissions'): void
}>()

const max = computed(() => props.state.poolMax)
const saved = computed(() => props.state.limit)
const used = computed(() => props.state.used)
const delta = computed(() => props.modelValue - saved.value)
const belowUsage = computed(() => props.modelValue < used.value)

// Small whole-number quantities read best as blocks; big ranges as a slider
const useBlocks = computed(() => props.def.step === 1 && max.value <= 20)

const clamp = (v: number) => Math.min(Math.max(Math.round(v) || 0, 0), max.value)
const set = (v: number) => emit('update:modelValue', clamp(v))
const nudge = (dir: 1 | -1) => set(props.modelValue + dir * props.def.step)
const pct = (v: number) => (max.value ? (v / max.value) * 100 : 0)

const onTyped = (e: Event) => set(Number((e.target as HTMLInputElement).value))

// Clicking the block you're already on steps down by one
const onBlock = (i: number) => set(props.modelValue === i ? i - 1 : i)

const blockClass = (i: number) => {
    const d = props.modelValue
    const isUsed = i <= used.value
    if (i > saved.value && i <= d) return 'bg-emerald-400 border-emerald-500'
    if (i > d && i <= saved.value)
        return isUsed ? 'bg-red-100 border-red-500 ring-1 ring-[#232f3e]' : 'bg-red-100 border-red-400 border-dashed'
    if (i <= d) return isUsed ? 'bg-[#232f3e] border-[#232f3e]' : 'bg-[#ff9900] border-[#ff9900]'
    return 'bg-white border-dashed border-[#c9cfd2] hover:border-[#ff9900]'
}
</script>

<template>
    <div class="bg-white border-2 p-6 transition-colors" :class="delta ? 'border-[#ff9900]' : 'border-[#eaeded]'">
        <!-- Header + readout -->
        <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
                <h3 class="text-xs font-black text-[#232f3e] uppercase tracking-wider">{{ def.label }}</h3>
                <p class="text-[10px] font-bold text-[#879196] mt-1">{{ def.hint }}</p>
            </div>
            <div class="flex items-baseline gap-2 shrink-0">
                <span v-if="delta" class="px-2 py-0.5 text-[10px] font-black"
                    :class="delta > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'">
                    {{ delta > 0 ? '+' : '−' }}{{ Math.abs(delta) }}
                </span>
                <input type="number" :value="modelValue" min="0" :max="max" :step="def.step"
                    :aria-label="`${def.label} allocation`" @change="onTyped"
                    class="w-20 text-right text-3xl font-black text-[#232f3e] bg-transparent outline-none border-b-2 border-transparent focus:border-[#ff9900] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                <span v-if="def.unit" class="text-xs font-black text-[#879196] uppercase">{{ def.unit }}</span>
            </div>
        </div>

        <!-- Control -->
        <div class="mt-6 flex items-center gap-3">
            <button type="button" @click="nudge(-1)" :disabled="modelValue <= 0" :aria-label="`Decrease ${def.label}`"
                class="w-9 h-9 shrink-0 border-2 border-[#eaeded] text-lg font-black text-[#232f3e] hover:border-[#232f3e] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">−</button>

            <!-- Blocks -->
            <div v-if="useBlocks" class="flex-1 flex flex-wrap gap-1.5 justify-center">
                <button v-for="i in max" :key="i" type="button" @click="onBlock(i)"
                    :aria-label="`Set ${def.label} to ${i}`"
                    class="w-7 h-9 border-2 transition-all hover:scale-105" :class="blockClass(i)"></button>
            </div>

            <!-- Slider -->
            <div v-else class="flex-1 relative h-8">
                <div class="absolute left-[9px] right-[9px] top-1/2 -translate-y-1/2 h-3 bg-[#eaeded] overflow-hidden">
                    <div class="absolute inset-y-0 left-0 bg-[#ff9900]" :style="{ width: pct(Math.min(modelValue, saved)) + '%' }"></div>
                    <div v-if="delta > 0" class="absolute inset-y-0 bg-emerald-400"
                        :style="{ left: pct(saved) + '%', width: pct(delta) + '%' }"></div>
                    <div v-if="delta < 0" class="absolute inset-y-0 bg-red-200"
                        :style="{ left: pct(modelValue) + '%', width: pct(-delta) + '%' }"></div>
                    <div class="absolute bottom-0 left-0 h-1 bg-[#232f3e]" :style="{ width: pct(used) + '%' }"></div>
                </div>
                <input type="range" class="throttle absolute inset-0 w-full h-full" min="0" :max="max" :step="def.step"
                    :value="modelValue" :aria-label="`${def.label} allocation`"
                    @input="set(Number(($event.target as HTMLInputElement).value))" />
            </div>

            <button type="button" @click="nudge(1)" :disabled="modelValue >= max" :aria-label="`Increase ${def.label}`"
                class="w-9 h-9 shrink-0 border-2 border-[#eaeded] text-lg font-black text-[#232f3e] hover:border-[#232f3e] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">+</button>
        </div>

        <!-- Quick chips -->
        <div class="mt-4 flex flex-wrap gap-2 text-[9px] font-black uppercase tracking-widest">
            <button type="button" @click="set(0)"
                class="px-2.5 py-1 border border-[#eaeded] text-[#545b64] hover:border-[#232f3e] transition-colors">None</button>
            <button v-if="used > 0" type="button" @click="set(used)"
                class="px-2.5 py-1 border border-[#eaeded] text-[#545b64] hover:border-[#232f3e] transition-colors">Match usage ({{ used }})</button>
            <button type="button" @click="set(max)"
                class="px-2.5 py-1 border border-[#eaeded] text-[#545b64] hover:border-[#232f3e] transition-colors">Max ({{ max }})</button>
            <button v-if="delta" type="button" @click="set(saved)"
                class="px-2.5 py-1 border border-[#ff9900] text-[#ff9900] hover:bg-[#ff9900] hover:text-white transition-colors">Reset</button>
        </div>

        <!-- Meta -->
        <div class="mt-4 flex justify-between text-[10px] font-bold text-[#879196]">
            <span>Using {{ used }}{{ def.unit ? ' ' + def.unit : '' }}</span>
            <span>Org pool left after save: {{ max - modelValue }}</span>
        </div>

        <p v-if="belowUsage" class="mt-3 text-[10px] font-bold text-amber-700">
            Below current usage ({{ used }}). New provisioning is blocked until usage drops.
        </p>
        <p v-if="warning" class="mt-3 text-[10px] font-bold text-amber-700">
            {{ warning.text }}
            <button v-if="warning.action" type="button" @click="emit('open-permissions')"
                class="ml-1 underline font-black text-[#ff9900] hover:text-[#232f3e]">Open permissions</button>
        </p>
    </div>
</template>

<style scoped>
/* Transparent native range sits on top of the custom track: keeps keyboard and touch support */
.throttle {
    -webkit-appearance: none;
    appearance: none;
    background: transparent;
    cursor: pointer;
}
.throttle::-webkit-slider-runnable-track { background: transparent; height: 32px; }
.throttle::-moz-range-track { background: transparent; height: 32px; }
.throttle::-webkit-slider-thumb {
    -webkit-appearance: none;
    box-sizing: border-box;
    width: 18px; height: 28px; margin-top: 2px;
    background: #232f3e; border: 3px solid #ff9900; border-radius: 0;
}
.throttle::-moz-range-thumb {
    box-sizing: border-box;
    width: 18px; height: 28px;
    background: #232f3e; border: 3px solid #ff9900; border-radius: 0;
}
.throttle:focus-visible::-webkit-slider-thumb { outline: 2px solid #ff9900; outline-offset: 2px; }
.throttle:focus-visible::-moz-range-thumb { outline: 2px solid #ff9900; outline-offset: 2px; }
</style>