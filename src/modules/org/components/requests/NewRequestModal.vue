<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/modules/auth/store/authStore'
import { facilityDefs, type FacilityKey } from '../../config/facility'
import { useResourceRequestStore, type RequestTerm } from '../../store/resourceRequestStore'

const props = defineProps<{ open: boolean; preselect?: FacilityKey | null }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'created', id: string): void }>()

const authStore = useAuthStore()
const store = useResourceRequestStore()

const blank = <T,>(v: T) => Object.fromEntries(facilityDefs.map(d => [d.key, v])) as Record<FacilityKey, T>
const selected = ref(blank(false))
const amounts = ref(blank(0))
const term = ref<RequestTerm>('recurring')
const justification = ref('')
const attempted = ref(false)
const submitting = ref(false)
const submitError = ref('')

const toggle = (key: FacilityKey) => {
    selected.value[key] = !selected.value[key]
    if (selected.value[key] && !amounts.value[key]) amounts.value[key] = facilityDefs.find(d => d.key === key)!.presets[0]
}

watch(() => props.open, (o) => {
    if (!o) return
    selected.value = blank(false); amounts.value = blank(0)
    term.value = 'recurring'; justification.value = ''; attempted.value = false; submitError.value = ''; submitting.value = false
    if (props.preselect) toggle(props.preselect)
})

const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && props.open && !submitting.value) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))

const chosen = computed(() => facilityDefs.filter(d => selected.value[d.key]))

const errors = computed(() => {
    const e: Record<string, string> = {}
    if (!chosen.value.length) e.items = 'Select at least one resource'
    for (const d of chosen.value) {
        const v = amounts.value[d.key]
        if (!Number.isInteger(v) || v <= 0) e[d.key] = 'Enter a whole number above 0'
    }
    if (justification.value.trim().length < 20) e.justification = 'Explain why you need this (at least 20 characters)'
    return e
})

const submit = async () => {
    attempted.value = true
    submitError.value = ''
    if (Object.keys(errors.value).length) return
    submitting.value = true
    try {
        const created = await store.createRequest({
            items: chosen.value.map(d => ({ key: d.key, requested: amounts.value[d.key] })),
            term: term.value,
            justification: justification.value.trim(),
            requestedBy: authStore.email?.split('@')[0] ?? 'admin',
        })
        emit('close')
        emit('created', created.id)
    } catch (e: any) {
        submitError.value = e?.message ?? 'Could not submit the request. Please try again.'
    } finally {
        submitting.value = false
    }
}
</script>

<template>
    <Transition name="fade">
        <div v-if="open" class="fixed inset-0 z-[200] bg-[#232f3e]/40 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto"
            @click.self="!submitting && emit('close')">
            <form @submit.prevent="submit" novalidate role="dialog" aria-modal="true" aria-labelledby="req_title"
                class="w-full max-w-xl bg-white border-2 border-[#232f3e] p-8 relative overflow-hidden shadow-2xl my-auto">
                <div class="absolute top-0 right-0 w-2 h-full bg-[#ff9900]"></div>

                <h2 id="req_title" class="text-2xl font-black text-[#232f3e] uppercase tracking-tighter mb-1">Request more resources</h2>
                <p class="text-xs font-bold text-[#545b64] mb-5">Pick only what you need. Anything you leave unticked is not requested.</p>

                <ul class="space-y-3">
                    <li v-for="d in facilityDefs" :key="d.key" class="border-2 transition-colors"
                        :class="selected[d.key] ? 'border-[#ff9900]' : 'border-[#eaeded]'">
                        <button type="button" @click="toggle(d.key)" :aria-pressed="selected[d.key]"
                            class="w-full flex items-center gap-4 px-4 py-3 text-left">
                            <span class="w-5 h-5 border-2 flex items-center justify-center shrink-0 transition-colors"
                                :class="selected[d.key] ? 'bg-[#ff9900] border-[#ff9900]' : 'border-[#c9cfd2]'">
                                <svg v-if="selected[d.key]" class="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M5 13l4 4L19 7" />
                                </svg>
                            </span>
                            <span class="flex-1 min-w-0">
                                <span class="block text-xs font-black text-[#232f3e] uppercase tracking-wider">{{ d.label }}</span>
                                <span class="block text-[10px] font-bold text-[#879196]">
                                    {{ d.hint }} · now {{ store.facility[d.key].allowance.toLocaleString() }} {{ d.unit }}
                                </span>
                            </span>
                        </button>

                        <div v-if="selected[d.key]" class="px-4 pb-4 pl-[3.25rem]">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="text-[10px] font-black uppercase tracking-widest text-[#545b64]">Add</span>
                                <input v-model.number="amounts[d.key]" type="number" min="1" :aria-label="`${d.label} amount`"
                                    class="w-28 px-3 py-2 bg-white border-2 text-xs font-black text-[#232f3e] outline-none transition-colors"
                                    :class="attempted && errors[d.key] ? 'border-red-500' : 'border-[#eaeded] focus:border-[#232f3e]'" />
                                <span class="text-[10px] font-black uppercase text-[#879196]">{{ d.unit }}</span>
                                <button v-for="p in d.presets" :key="p" type="button" @click="amounts[d.key] = p"
                                    class="px-2.5 py-1 border border-[#eaeded] text-[9px] font-black text-[#545b64] hover:border-[#ff9900] hover:text-[#ff9900] transition-colors">
                                    {{ p.toLocaleString() }}
                                </button>
                            </div>
                            <p v-if="attempted && errors[d.key]" role="alert" class="mt-1 text-[10px] font-bold text-red-600">{{ errors[d.key] }}</p>
                        </div>
                    </li>
                </ul>
                <p v-if="attempted && errors.items" role="alert" class="mt-2 text-[10px] font-bold text-red-600">{{ errors.items }}</p>

                <div class="mt-5 text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">How long</div>
                <div class="grid sm:grid-cols-2 gap-3">
                    <button type="button" @click="term = 'recurring'" :aria-pressed="term === 'recurring'"
                        class="text-left p-3 border-2 transition-colors" :class="term === 'recurring' ? 'border-[#ff9900] bg-[#fff4e0]/50' : 'border-[#eaeded]'">
                        <span class="block text-[11px] font-black uppercase tracking-wider text-[#232f3e]">Every month</span>
                        <span class="block text-[10px] font-bold text-[#879196]">Raises your monthly allowance</span>
                    </button>
                    <button type="button" @click="term = 'one_time'" :aria-pressed="term === 'one_time'"
                        class="text-left p-3 border-2 transition-colors" :class="term === 'one_time' ? 'border-[#ff9900] bg-[#fff4e0]/50' : 'border-[#eaeded]'">
                        <span class="block text-[11px] font-black uppercase tracking-wider text-[#232f3e]">One-time top-up</span>
                        <span class="block text-[10px] font-bold text-[#879196]">Added once, for this period only</span>
                    </button>
                </div>

                <label for="req_just" class="block mt-5 mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e]">Justification</label>
                <textarea id="req_just" v-model="justification" rows="3" maxlength="500" placeholder="What will this be used for?"
                    class="w-full px-4 py-3 bg-white border-2 text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none resize-none transition-colors"
                    :class="attempted && errors.justification ? 'border-red-500' : 'border-[#eaeded] focus:border-[#232f3e]'"></textarea>
                <div class="mt-1 flex justify-between text-[10px] font-bold">
                    <span class="text-red-600">{{ attempted ? errors.justification : '' }}</span>
                    <span class="text-[#879196]">{{ justification.length }}/500</span>
                </div>

                <p v-if="submitError" role="alert" class="mt-3 px-4 py-3 bg-red-50 border border-red-200 text-xs font-bold text-red-700">{{ submitError }}</p>

                <div class="flex justify-end gap-3 mt-6">
                    <button type="button" @click="emit('close')" :disabled="submitting"
                        class="px-6 py-3 border-2 border-[#eaeded] text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:border-[#232f3e] hover:text-[#232f3e] transition-all">Cancel</button>
                    <button type="submit" id="submit_request_btn" :disabled="submitting" :aria-busy="submitting"
                        class="px-6 py-3 bg-[#ff9900] hover:bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50">
                        {{ submitting ? 'Submitting…' : 'Submit request' }}
                    </button>
                </div>
            </form>
        </div>
    </Transition>
</template>