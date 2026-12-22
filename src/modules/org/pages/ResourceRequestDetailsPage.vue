<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useOrgStore } from '../store/orgStore'
import { useResourceRequestStore, isPartial } from '../store/resourceRequestStore'
import { facilityDef } from '../config/facility'
import RequestStatusBadge from '../components/requests/RequestStatusBadge.vue'

const route = useRoute()
const orgStore = useOrgStore()
const store = useResourceRequestStore()

watch(() => orgStore.activeOrg?.id, () => { if (!store.loaded) store.fetchRequests() }, { immediate: true })

const request = computed(() => store.byId(route.params.requestId as string))
const decided = computed(() => !!request.value && ['approved', 'rejected'].includes(request.value.status))

const confirming = ref(false)
const cancelling = ref(false)
const error = ref('')

const cancel = async () => {
    if (!request.value) return
    cancelling.value = true
    error.value = ''
    try {
        await store.cancelRequest(request.value.id)
        confirming.value = false
    } catch (e: any) {
        error.value = e?.message ?? 'Could not cancel the request. Please try again.'
    } finally {
        cancelling.value = false
    }
}

const fmt = (iso: string) =>
    new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const n = (v: number, unit: string) => `${v.toLocaleString()} ${unit}`
</script>

<template>
    <section class="max-w-5xl">
        <router-link to="/org/requests"
            class="inline-block mb-8 text-[10px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors">
            ← Back to requests
        </router-link>

        <div v-if="store.loading" class="text-[10px] font-black uppercase tracking-widest text-[#879196]">Loading request…</div>

        <div v-else-if="!request" class="bg-white border-2 border-[#eaeded] px-8 py-16 text-center">
            <h2 class="text-sm font-black text-[#232f3e] uppercase tracking-widest mb-2">Request not found</h2>
            <p class="text-xs font-bold text-[#545b64]">It may belong to a different organization.</p>
        </div>

        <template v-else>
            <header class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
                <div>
                    <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">{{ request.ref }}</h1>
                    <p class="mt-2 text-xs font-bold text-[#545b64]">
                        Submitted {{ fmt(request.createdAt) }} by {{ request.requestedBy }} ·
                        {{ request.term === 'recurring' ? 'Every month' : 'One-time top-up' }}
                    </p>
                    <div class="mt-3"><RequestStatusBadge :status="request.status" :partial="isPartial(request)" /></div>
                </div>

                <button v-if="request.status === 'pending' && !confirming" type="button" id="cancel_request_btn" @click="confirming = true"
                    class="px-5 py-3 border-2 border-red-300 text-red-600 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:border-red-600 hover:text-white transition-all self-start">
                    Cancel request
                </button>
            </header>

            <!-- Cancel confirmation -->
            <div v-if="confirming" role="alertdialog" class="mb-8 p-5 bg-red-50 border-2 border-red-200">
                <p class="text-xs font-bold text-red-800">
                    Cancel {{ request.ref }}? This can't be undone. You would need to submit a new request.
                </p>
                <p v-if="error" role="alert" class="mt-2 text-[10px] font-bold text-red-600">{{ error }}</p>
                <div class="flex gap-3 mt-4">
                    <button type="button" @click="confirming = false" :disabled="cancelling"
                        class="px-4 py-2 border-2 border-red-200 bg-white text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:border-[#232f3e] transition-all">Keep request</button>
                    <button type="button" @click="cancel" :disabled="cancelling" :aria-busy="cancelling"
                        class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50">
                        {{ cancelling ? 'Cancelling…' : 'Yes, cancel request' }}
                    </button>
                </div>
            </div>

            <div v-if="request.decisionNote" class="mb-8 p-5 border-2"
                :class="request.status === 'rejected' ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'">
                <div class="text-[10px] font-black uppercase tracking-widest mb-1"
                    :class="request.status === 'rejected' ? 'text-red-700' : 'text-emerald-700'">Note from Serwin</div>
                <p class="text-xs font-bold text-[#232f3e]">{{ request.decisionNote }}</p>
            </div>

            <div class="grid lg:grid-cols-3 gap-8 items-start">
                <div class="lg:col-span-2 space-y-8">
                    <!-- Items -->
                    <div class="bg-white border-2 border-[#eaeded] overflow-x-auto">
                        <table class="w-full text-left">
                            <thead>
                                <tr class="border-b-2 border-[#eaeded]">
                                    <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Resource</th>
                                    <th class="px-4 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Requested</th>
                                    <th class="px-6 py-4 text-[10px] font-black text-[#879196] uppercase tracking-widest">Approved</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="i in request.items" :key="i.key" class="border-b border-[#eaeded] last:border-b-0">
                                    <td class="px-6 py-4 text-xs font-black text-[#232f3e] uppercase tracking-wider">{{ facilityDef(i.key).label }}</td>
                                    <td class="px-4 py-4 text-xs font-bold text-[#545b64]">{{ n(i.requested, facilityDef(i.key).unit) }}</td>
                                    <td class="px-6 py-4 text-xs font-black"
                                        :class="!decided ? 'text-[#879196]' : (i.approved ?? 0) < i.requested ? 'text-amber-700' : 'text-emerald-600'">
                                        {{ decided ? n(i.approved ?? 0, facilityDef(i.key).unit) : '—' }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Justification -->
                    <div class="bg-white border-2 border-[#eaeded] p-6">
                        <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-3">Justification</div>
                        <p class="text-xs font-bold text-[#545b64] leading-relaxed whitespace-pre-wrap">{{ request.justification }}</p>
                    </div>
                </div>

                <!-- Timeline -->
                <div class="bg-white border-2 border-[#eaeded] p-6">
                    <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-5">Timeline</div>
                    <ol class="relative border-l-2 border-[#eaeded] ml-1.5 space-y-6">
                        <li v-for="(e, idx) in request.events" :key="idx" class="pl-5 relative">
                            <span class="absolute -left-[7px] top-1 w-3 h-3 rounded-full border-2 border-white"
                                :class="idx === request.events.length - 1 ? 'bg-[#ff9900]' : 'bg-[#879196]'"></span>
                            <div class="text-[11px] font-black uppercase tracking-wider text-[#232f3e]">{{ e.label }}</div>
                            <div class="text-[10px] font-bold text-[#879196]">{{ fmt(e.at) }}</div>
                            <p v-if="e.note" class="mt-1 text-[10px] font-bold text-[#545b64]">{{ e.note }}</p>
                        </li>
                    </ol>
                </div>
            </div>
        </template>
    </section>
</template>