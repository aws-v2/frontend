<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useFacilityStore } from '../../store/facilityStore'
import { facilityDef, type FacilityKey } from '../../config/facility'

const props = defineProps<{ open: boolean; facilityKey: FacilityKey; current: number[] }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const store = useFacilityStore()

const options = [50, 75, 90, 100]
const selected = ref<number[]>([])
const saving = ref(false)
const error = ref('')

watch(() => props.open, (o) => { if (o) { selected.value = [...props.current]; error.value = '' } })

const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && props.open && !saving.value) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))

const toggle = (t: number) => {
    selected.value = selected.value.includes(t) ? selected.value.filter(x => x !== t) : [...selected.value, t]
}

const save = async () => {
    saving.value = true
    error.value = ''
    try {
        await store.saveAlerts(props.facilityKey, selected.value)
        emit('close')
    } catch (e: any) {
        error.value = e?.message ?? 'Could not save the alerts. Please try again.'
    } finally {
        saving.value = false
    }
}
</script>

<template>
    <Transition name="fade">
        <div v-if="open" class="fixed inset-0 z-[200] bg-[#232f3e]/40 backdrop-blur-sm flex items-center justify-center p-6"
            @click.self="!saving && emit('close')">
            <form @submit.prevent="save" role="dialog" aria-modal="true" aria-labelledby="alerts_title"
                class="w-full max-w-md bg-white border-2 border-[#232f3e] p-8 relative overflow-hidden shadow-2xl">
                <div class="absolute top-0 right-0 w-2 h-full bg-[#ff9900]"></div>
                <h2 id="alerts_title" class="text-2xl font-black text-[#232f3e] uppercase tracking-tighter mb-1">Usage alerts</h2>
                <p class="text-xs font-bold text-[#545b64] mb-5">
                    Notify the organization admin when {{ facilityDef(facilityKey).label }} reaches these levels of the allowance
                    (consumed plus reserved).
                </p>

                <div class="grid grid-cols-2 gap-3">
                    <button v-for="t in options" :key="t" type="button" @click="toggle(t)" :aria-pressed="selected.includes(t)"
                        class="p-4 border-2 text-left transition-colors"
                        :class="selected.includes(t) ? 'border-[#ff9900] bg-[#fff4e0]/50' : 'border-[#eaeded] hover:border-[#232f3e]'">
                        <span class="block text-2xl font-black text-[#232f3e]">{{ t }}%</span>
                        <span class="block text-[9px] font-black uppercase tracking-widest" :class="selected.includes(t) ? 'text-[#b36b00]' : 'text-[#879196]'">
                            {{ selected.includes(t) ? 'Alert on' : 'Off' }}
                        </span>
                    </button>
                </div>

                <p v-if="error" role="alert" class="mt-4 text-[10px] font-bold text-red-600">{{ error }}</p>

                <div class="flex justify-end gap-3 mt-6">
                    <button type="button" @click="emit('close')" :disabled="saving"
                        class="px-6 py-3 border-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:border-[#232f3e] transition-all">Cancel</button>
                    <button type="submit" :disabled="saving" :aria-busy="saving"
                        class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50">
                        {{ saving ? 'Saving…' : 'Save alerts' }}
                    </button>
                </div>
            </form>
        </div>
    </Transition>
</template>