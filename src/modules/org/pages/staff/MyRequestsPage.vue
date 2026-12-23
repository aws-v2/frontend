
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useOrgStore } from '@/modules/org/store/orgStore'
import {
    useMyRequestsStore,
    type RequestStatus,
    type RequestType,
} from '@/modules/org/store/myRequestsStore'
import RequestStatusBadge from '@/modules/org/components/member/RequestStatusBadge.vue'

const orgStore = useOrgStore()
const requestsStore = useMyRequestsStore()

const activeFilter = ref<'all' | RequestStatus>('all')
const showForm = ref(false)
const formError = ref('')
const successMessage = ref('')

const form = ref({
    title: '',
    type: 'compute' as RequestType,
    description: '',
    requestedCapacity: '',
    justification: '',
})

watch(
    () => orgStore.activeOrg?.id,
    (organizationId) => {
        if (organizationId) {
            requestsStore.fetchRequests(organizationId)
        } else {
            requestsStore.reset()
        }
    },
    { immediate: true },
)

const filteredRequests = computed(() => {
    if (activeFilter.value === 'all') {
        return requestsStore.requests
    }

    return requestsStore.requests.filter(
        request => request.status === activeFilter.value,
    )
})

const totalRequests = computed(() => requestsStore.requests.length)

const pendingCount = computed(() =>
    requestsStore.requests.filter(
        request => request.status === 'pending',
    ).length,
)

const reviewingCount = computed(() =>
    requestsStore.requests.filter(
        request => request.status === 'under_review',
    ).length,
)

const approvedCount = computed(() =>
    requestsStore.requests.filter(
        request => request.status === 'approved',
    ).length,
)

const statusFilters: { label: string; value: 'all' | RequestStatus }[] = [
    { label: 'All requests', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Under review', value: 'under_review' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'Cancelled', value: 'cancelled' },
]

function formatDate(value: string) {
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value))
}

function typeLabel(type: RequestType) {
    const labels: Record<RequestType, string> = {
        compute: 'Compute',
        database: 'Database',
        storage: 'Storage',
        ai_ml: 'AI & ML',
        other: 'Other',
    }

    return labels[type]
}

function resetForm() {
    form.value = {
        title: '',
        type: 'compute',
        description: '',
        requestedCapacity: '',
        justification: '',
    }

    formError.value = ''
}

function openRequestForm() {
    resetForm()
    successMessage.value = ''
    showForm.value = true
}

function closeRequestForm() {
    if (requestsStore.submitting) return

    showForm.value = false
    resetForm()
}

async function submitRequest() {
    const organizationId = orgStore.activeOrg?.id

    formError.value = ''
    successMessage.value = ''

    if (!organizationId) {
        formError.value = 'Select a workspace before submitting a request.'
        return
    }

    if (
        !form.value.title.trim() ||
        !form.value.description.trim() ||
        !form.value.requestedCapacity.trim() ||
        !form.value.justification.trim()
    ) {
        formError.value = 'Complete all required fields before submitting.'
        return
    }

    try {
        await requestsStore.submitRequest(organizationId, {
            title: form.value.title.trim(),
            type: form.value.type,
            description: form.value.description.trim(),
            requestedCapacity: form.value.requestedCapacity.trim(),
            justification: form.value.justification.trim(),
        })

        showForm.value = false
        resetForm()
        successMessage.value = 'Your resource request has been submitted.'
        activeFilter.value = 'all'
    } catch {
        formError.value = requestsStore.error || 'Unable to submit your request.'
    }
}

async function cancelRequest(requestId: string) {
    const confirmed = window.confirm(
        'Are you sure you want to cancel this request?',
    )

    if (!confirmed) return

    try {
        await requestsStore.cancelRequest(requestId)
    } catch (err) {
        formError.value = err instanceof Error
            ? err.message
            : 'Unable to cancel this request.'
    }
}
</script>

<template>
    <div class="space-y-6 pb-10">
        <!-- Page heading -->
        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
                <div class="flex items-center gap-2 mb-2">
                    <span class="h-1.5 w-1.5 rounded-full bg-[#ff9900]" />
                    <span class="text-[9px] font-black uppercase tracking-[0.2em] text-[#879196]">
                        Workspace / Staff
                    </span>
                </div>

                <h1 class="text-xl font-black text-[#232f3e] tracking-tight">
                    Resource Requests
                </h1>

                <p class="mt-1 text-xs text-[#687078] max-w-xl leading-relaxed">
                    Request additional infrastructure and follow its review
                    progress from your workspace.
                </p>
            </div>

            <button
                type="button"
                @click="openRequestForm"
                class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#232f3e] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#37475a] transition-colors"
            >
                <span class="text-base leading-none">+</span>
                New request
            </button>
        </div>

        <!-- Success message -->
        <div
            v-if="successMessage"
            role="status"
            class="flex items-center gap-3 border border-green-200 bg-green-50 px-4 py-3 text-xs font-bold text-green-800"
        >
            <span class="text-base">✓</span>
            {{ successMessage }}
        </div>

        <!-- Summary -->
        <div class="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Total requests
                </p>
                <p class="mt-2 text-2xl font-black text-[#232f3e]">
                    {{ totalRequests }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Submitted by you
                </p>
            </div>

            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Pending
                </p>
                <p class="mt-2 text-2xl font-black text-amber-600">
                    {{ pendingCount }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Awaiting review
                </p>
            </div>

            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Under review
                </p>
                <p class="mt-2 text-2xl font-black text-blue-700">
                    {{ reviewingCount }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Being assessed
                </p>
            </div>

            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Approved
                </p>
                <p class="mt-2 text-2xl font-black text-green-700">
                    {{ approvedCount }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Approved requests
                </p>
            </div>
        </div>

        <!-- New request form -->
        <section
            v-if="showForm"
            class="bg-white border border-[#d5dbdb]"
        >
            <div class="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#eaeded]">
                <div>
                    <h2 class="text-sm font-black text-[#232f3e]">
                        Submit a resource request
                    </h2>
                    <p class="mt-1 text-[10px] text-[#687078]">
                        Provide enough information for your administrator to assess the request.
                    </p>
                </div>

                <button
                    type="button"
                    @click="closeRequestForm"
                    :disabled="requestsStore.submitting"
                    aria-label="Close request form"
                    class="text-[#879196] hover:text-[#232f3e] text-xl leading-none disabled:opacity-40"
                >
                    ×
                </button>
            </div>

            <form @submit.prevent="submitRequest" class="p-5 space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label
                            for="request-title"
                            class="block mb-2 text-[9px] font-black uppercase tracking-widest text-[#232f3e]"
                        >
                            Request title *
                        </label>
                        <input
                            id="request-title"
                            v-model="form.title"
                            type="text"
                            maxlength="100"
                            placeholder="e.g. Development VM"
                            class="w-full border border-[#d5dbdb] px-3 py-3 text-xs text-[#232f3e] outline-none focus:border-[#232f3e]"
                        />
                    </div>

                    <div>
                        <label
                            for="request-type"
                            class="block mb-2 text-[9px] font-black uppercase tracking-widest text-[#232f3e]"
                        >
                            Resource category *
                        </label>
                        <select
                            id="request-type"
                            v-model="form.type"
                            class="w-full border border-[#d5dbdb] bg-white px-3 py-3 text-xs text-[#232f3e] outline-none focus:border-[#232f3e]"
                        >
                            <option value="compute">Compute</option>
                            <option value="database">Database</option>
                            <option value="storage">Storage</option>
                            <option value="ai_ml">AI & ML</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label
                        for="request-capacity"
                        class="block mb-2 text-[9px] font-black uppercase tracking-widest text-[#232f3e]"
                    >
                        Requested capacity *
                    </label>
                    <input
                        id="request-capacity"
                        v-model="form.requestedCapacity"
                        type="text"
                        maxlength="150"
                        placeholder="e.g. 4 vCPU, 8 GB RAM, 60 GB storage"
                        class="w-full border border-[#d5dbdb] px-3 py-3 text-xs text-[#232f3e] outline-none focus:border-[#232f3e]"
                    />
                    <p class="mt-1 text-[10px] text-[#879196]">
                        Specify the capacity or resources you need.
                    </p>
                </div>

                <div>
                    <label
                        for="request-description"
                        class="block mb-2 text-[9px] font-black uppercase tracking-widest text-[#232f3e]"
                    >
                        Resource description *
                    </label>
                    <textarea
                        id="request-description"
                        v-model="form.description"
                        rows="2"
                        maxlength="1000"
                        placeholder="Describe the resource or environment you need..."
                        class="w-full resize-y border border-[#d5dbdb] px-3 py-3 text-xs text-[#232f3e] outline-none focus:border-[#232f3e]"
                    />
                </div>

                <div>
                    <label
                        for="request-justification"
                        class="block mb-2 text-[9px] font-black uppercase tracking-widest text-[#232f3e]"
                    >
                        Business justification *
                    </label>
                    <textarea
                        id="request-justification"
                        v-model="form.justification"
                        rows="3"
                        maxlength="2000"
                        placeholder="Explain what you will use this resource for and why your current allocation is insufficient..."
                        class="w-full resize-y border border-[#d5dbdb] px-3 py-3 text-xs text-[#232f3e] outline-none focus:border-[#232f3e]"
                    />
                </div>

                <div
                    v-if="formError"
                    role="alert"
                    class="border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
                >
                    {{ formError }}
                </div>

                <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-[#eaeded]">
                    <button
                        type="button"
                        @click="closeRequestForm"
                        :disabled="requestsStore.submitting"
                        class="px-4 py-2.5 border border-[#d5dbdb] text-[10px] font-black uppercase tracking-wider text-[#232f3e] hover:bg-[#fafafa] disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        :disabled="requestsStore.submitting"
                        class="px-5 py-2.5 bg-[#ff9900] text-[#232f3e] text-[10px] font-black uppercase tracking-wider hover:bg-[#ec8b00] disabled:opacity-50"
                    >
                        {{ requestsStore.submitting ? 'Submitting...' : 'Submit request' }}
                    </button>
                </div>
            </form>
        </section>

        <!-- Request list -->
        <section class="bg-white border border-[#eaeded]">
            <div class="px-5 py-4 border-b border-[#eaeded]">
                <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                        <h2 class="text-sm font-black text-[#232f3e]">
                            Your requests
                        </h2>
                        <p class="mt-1 text-[10px] text-[#879196]">
                            Track the status and outcome of your submissions.
                        </p>
                    </div>

                    <div class="flex flex-wrap gap-1.5">
                        <button
                            v-for="filter in statusFilters"
                            :key="filter.value"
                            type="button"
                            @click="activeFilter = filter.value"
                            class="px-2.5 py-2 border text-[9px] font-black uppercase tracking-wider transition-colors"
                            :class="activeFilter === filter.value
                                ? 'border-[#232f3e] bg-[#232f3e] text-white'
                                : 'border-[#eaeded] text-[#687078] hover:border-[#879196]'"
                        >
                            {{ filter.label }}
                        </button>
                    </div>
                </div>
            </div>

            <div
                v-if="requestsStore.loading"
                class="px-5 py-12 text-center text-xs text-[#879196]"
            >
                Loading your requests...
            </div>

            <div
                v-else-if="requestsStore.error && !requestsStore.requests.length"
                class="px-5 py-12 text-center"
            >
                <p class="text-xs font-bold text-red-600">
                    {{ requestsStore.error }}
                </p>
                <button
                    type="button"
                    @click="orgStore.activeOrg?.id && requestsStore.fetchRequests(orgStore.activeOrg.id)"
                    class="mt-3 text-[10px] font-black uppercase tracking-wider text-[#232f3e] underline"
                >
                    Try again
                </button>
            </div>

            <div
                v-else-if="filteredRequests.length === 0"
                class="px-5 py-14 text-center"
            >
                <div class="mx-auto mb-3 flex h-10 w-10 items-center justify-center border border-[#eaeded] text-[#879196] text-lg">
                    +
                </div>
                <h3 class="text-xs font-black text-[#232f3e]">
                    No requests found
                </h3>
                <p class="mt-1 text-[10px] text-[#879196]">
                    {{ activeFilter === 'all'
                        ? 'You have not submitted any resource requests yet.'
                        : 'There are no requests with this status.' }}
                </p>
            </div>

            <div v-else class="divide-y divide-[#eaeded]">
                <article
                    v-for="request in filteredRequests"
                    :key="request.id"
                    class="p-5 hover:bg-[#fafafa] transition-colors"
                >
                    <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center gap-2">
                                <h3 class="text-xs font-black text-[#232f3e]">
                                    {{ request.title }}
                                </h3>
                                <RequestStatusBadge :status="request.status" />
                            </div>

                            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-[#879196] font-bold uppercase tracking-wider">
                                <span>{{ request.id }}</span>
                                <span class="h-1 w-1 rounded-full bg-[#c5c9ca]" />
                                <span>{{ typeLabel(request.type) }}</span>
                                <span class="h-1 w-1 rounded-full bg-[#c5c9ca]" />
                                <span>{{ formatDate(request.submittedAt) }}</span>
                            </div>

                            <p class="mt-3 text-[11px] leading-relaxed text-[#687078]">
                                {{ request.description }}
                            </p>

                            <div class="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div class="bg-[#fafafa] border border-[#eaeded] p-3">
                                    <p class="text-[8px] font-black uppercase tracking-widest text-[#879196]">
                                        Requested capacity
                                    </p>
                                    <p class="mt-1 text-[10px] font-bold text-[#232f3e]">
                                        {{ request.requestedCapacity }}
                                    </p>
                                </div>

                                <div class="bg-[#fafafa] border border-[#eaeded] p-3">
                                    <p class="text-[8px] font-black uppercase tracking-widest text-[#879196]">
                                        Justification
                                    </p>
                                    <p class="mt-1 text-[10px] text-[#687078] leading-relaxed">
                                        {{ request.justification }}
                                    </p>
                                </div>
                            </div>

                            <div
                                v-if="request.reviewNote"
                                class="mt-3 border-l-2 border-[#ff9900] bg-[#fffaf2] px-3 py-2"
                            >
                                <p class="text-[8px] font-black uppercase tracking-widest text-[#879196]">
                                    Administrator feedback
                                </p>
                                <p class="mt-1 text-[10px] text-[#687078] leading-relaxed">
                                    {{ request.reviewNote }}
                                </p>
                                <p
                                    v-if="request.reviewedAt"
                                    class="mt-2 text-[9px] text-[#879196]"
                                >
                                    Reviewed {{ formatDate(request.reviewedAt) }}
                                    <span v-if="request.reviewedBy">
                                        by {{ request.reviewedBy }}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div
                            v-if="request.status === 'pending'"
                            class="lg:pt-1"
                        >
                            <button
                                type="button"
                                @click="cancelRequest(request.id)"
                                class="text-[9px] font-black uppercase tracking-wider text-red-600 hover:text-red-800 underline"
                            >
                                Cancel request
                            </button>
                        </div>
                    </div>
                </article>
            </div>
        </section>

        <p class="text-[9px] leading-relaxed text-[#879196]">
            Resource requests are subject to workspace permissions, available
            allocations and administrator review. Approval does not necessarily
            mean the resource has already been provisioned.
        </p>
    </div>
</template>
