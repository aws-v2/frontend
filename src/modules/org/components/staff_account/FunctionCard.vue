
<script setup lang="ts">
import type { FunctionInstance } from '@/modules/org/store/myFunctionsStore'
import StatusPill from '@/modules/org/components/staff_account/StatusPill.vue'

defineProps<{
    fn: FunctionInstance
    copied: boolean
    showMetrics: boolean
}>()

const emit = defineEmits<{
    copy: [value: string]
}>()

const formatNumber = (value: number) =>
    new Intl.NumberFormat('en-US').format(value)

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function relTime(iso?: string | null) {
    if (!iso) return 'Never'

    const diff = (new Date(iso).getTime() - Date.now()) / 1000

    if (!Number.isFinite(diff)) return 'Unknown'

    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
    ]

    for (const [unit, seconds] of units) {
        if (Math.abs(diff) >= seconds) {
            return rtf.format(Math.round(diff / seconds), unit)
        }
    }

    return 'just now'
}

function fullDate(iso?: string | null) {
    if (!iso) return 'Never'

    return new Date(iso).toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

const runtimeLabel = (runtime: string) =>
    runtime.replace(/[-_]/g, ' ').toUpperCase()
</script>

<template>
    <article
        class="bg-white border-2 border-[#eaeded] hover:border-[#ff9900] transition-colors flex flex-col"
    >
        <div class="p-6 flex-1">

            <!-- Identity -->
            <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                    <h3 class="text-sm font-black text-[#232f3e] truncate">
                        {{ fn.name }}
                    </h3>

                    <div class="mt-2 flex flex-wrap gap-1.5">
                        <span
                            class="px-1.5 py-0.5 bg-indigo-50 border border-indigo-200 text-[9px] font-black uppercase tracking-widest text-indigo-700"
                        >
                            {{ runtimeLabel(fn.runtime) }}
                        </span>

                        <span
                            class="px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#545b64]"
                        >
                            {{ fn.version }}
                        </span>

                        <span
                            class="px-1.5 py-0.5 bg-[#fafafa] border border-[#eaeded] text-[9px] font-black uppercase tracking-widest text-[#545b64]"
                        >
                            {{ fn.createdByMe ? 'Created by you' : 'Assigned to you' }}
                        </span>
                    </div>

                    <div class="mt-2 flex items-center gap-2">
                        <code class="text-[10px] text-[#879196] truncate">
                            {{ fn.id }}
                        </code>

                        <button
                            type="button"
                            @click="emit('copy', fn.id)"
                            :aria-label="`Copy function ID for ${fn.name}`"
                            class="shrink-0 text-[9px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e]"
                        >
                            {{ copied ? 'Copied' : 'Copy ID' }}
                        </button>
                    </div>
                </div>

                <StatusPill :status="fn.status" />
            </div>

            <!-- Configuration -->
            <section class="mt-6">
                <div class="text-[9px] font-black uppercase tracking-widest text-[#879196] mb-3">
                    Runtime configuration
                </div>

                <dl class="grid grid-cols-3 gap-3">
                    <div class="bg-[#fafafa] border border-[#eaeded] px-3 py-3">
                        <dt class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                            Memory
                        </dt>
                        <dd class="mt-1 text-sm font-black text-[#232f3e]">
                            {{ fn.memoryMb }} MB
                        </dd>
                    </div>

                    <div class="bg-[#fafafa] border border-[#eaeded] px-3 py-3">
                        <dt class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                            Timeout
                        </dt>
                        <dd class="mt-1 text-sm font-black text-[#232f3e]">
                            {{ fn.timeoutSeconds }}s
                        </dd>
                    </div>

                    <div class="bg-[#fafafa] border border-[#eaeded] px-3 py-3">
                        <dt class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                            Version
                        </dt>
                        <dd class="mt-1 text-sm font-black text-[#232f3e] truncate">
                            {{ fn.version }}
                        </dd>
                    </div>
                </dl>
            </section>

            <!-- Handler -->
            <section class="mt-5">
                <div class="text-[9px] font-black uppercase tracking-widest text-[#879196] mb-2">
                    Function handler
                </div>

                <div class="bg-[#fafafa] border-2 border-[#eaeded] p-3">
                    <code class="break-all text-[11px] font-bold text-[#232f3e]">
                        {{ fn.handler }}
                    </code>
                </div>
            </section>

            <!-- Invocation metrics -->
            <section class="mt-5">
                <div class="text-[9px] font-black uppercase tracking-widest text-[#879196] mb-3">
                    Invocation activity
                </div>

                <div class="bg-[#232f3e] p-4 relative overflow-hidden">
                    <div class="absolute top-0 right-0 w-1.5 h-full bg-[#ff9900]"></div>

                    <div class="text-[9px] font-black uppercase tracking-widest text-slate-400">
                        Invocations · 30 days
                    </div>

                    <div class="mt-1 text-3xl font-black text-white">
                        {{ formatNumber(fn.invocations30d) }}
                    </div>

                    <div class="mt-2 text-[10px] font-bold text-slate-400">
                        Total recorded executions
                    </div>
                </div>

                <div class="mt-3 flex items-center justify-between gap-3">
                    <span class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                        Last invoked
                    </span>

                    <time
                        v-if="fn.lastInvokedAt"
                        :datetime="fn.lastInvokedAt"
                        :title="fullDate(fn.lastInvokedAt)"
                        class="text-[10px] font-bold text-[#232f3e]"
                    >
                        {{ relTime(fn.lastInvokedAt) }}
                    </time>

                    <span v-else class="text-[10px] font-bold text-[#c9cfd2]">
                        Never invoked
                    </span>
                </div>
            </section>

            <!-- Metadata -->
            <div class="mt-5 pt-4 border-t-2 border-[#eaeded] flex flex-wrap justify-between gap-2">
                <span class="text-[10px] font-bold text-[#879196]">
                    Created
                    <time :datetime="fn.createdAt" :title="fullDate(fn.createdAt)">
                        {{ relTime(fn.createdAt) }}
                    </time>
                </span>

                <span v-if="fn.updatedAt" class="text-[10px] font-bold text-[#879196]">
                    Updated
                    <time :datetime="fn.updatedAt" :title="fullDate(fn.updatedAt)">
                        {{ relTime(fn.updatedAt) }}
                    </time>
                </span>
            </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t-2 border-[#eaeded] bg-[#fafafa] flex items-center justify-between gap-3">
            <span class="text-[10px] font-bold text-[#879196]">
                {{ fn.status === 'failed' ? 'Contact your admin' : 'Serverless function' }}
            </span>

            <router-link
                :to="{ path: '/org/my/requests', query: { type: 'function' } }"
                class="text-[10px] font-black uppercase tracking-widest text-[#ff9900] hover:text-[#232f3e] transition-colors"
            >
                Request changes →
            </router-link>
        </div>
    </article>
</template>
