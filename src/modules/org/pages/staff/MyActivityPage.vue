
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useOrgStore } from '@/modules/org/store/orgStore'
import {
    useMyActivityStore,
    type ActivityCategory,
} from '@/modules/org/store/myActivityStore'

const orgStore = useOrgStore()
const activityStore = useMyActivityStore()

const activeFilter = ref<'all' | ActivityCategory>('all')

watch(
    () => orgStore.activeOrg?.id,
    (organizationId) => {
        if (organizationId) {
            activityStore.fetchActivity(organizationId)
        } else {
            activityStore.reset()
        }
    },
    { immediate: true },
)

const filters: { label: string; value: 'all' | ActivityCategory }[] = [
    { label: 'All activity', value: 'all' },
    { label: 'Resources', value: 'resource' },
    { label: 'Requests', value: 'request' },
    { label: 'Access', value: 'access' },
    { label: 'Account', value: 'account' },
    { label: 'Billing', value: 'billing' },
]

const filteredActivities = computed(() => {
    if (activeFilter.value === 'all') {
        return activityStore.activities
    }

    return activityStore.activities.filter(
        activity => activity.category === activeFilter.value,
    )
})

const activityCount = computed(() => activityStore.activities.length)

const categoryCounts = computed(() => ({
    resource: activityStore.activities.filter(item => item.category === 'resource').length,
    request: activityStore.activities.filter(item => item.category === 'request').length,
    access: activityStore.activities.filter(item => item.category === 'access').length,
    account: activityStore.activities.filter(item => item.category === 'account').length,
}))

function formatDate(value: string) {
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(value))
}

function formatTime(value: string) {
    return new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value))
}

function categoryLabel(category: ActivityCategory) {
    const labels: Record<ActivityCategory, string> = {
        resource: 'Resource',
        request: 'Request',
        access: 'Access',
        account: 'Account',
        billing: 'Billing',
    }

    return labels[category]
}

function categorySymbol(category: ActivityCategory) {
    const symbols: Record<ActivityCategory, string> = {
        resource: 'R',
        request: 'Q',
        access: 'A',
        account: 'P',
        billing: 'B',
    }

    return symbols[category]
}

function categoryClasses(category: ActivityCategory) {
    const classes: Record<ActivityCategory, string> = {
        resource: 'bg-blue-50 text-blue-700 border-blue-100',
        request: 'bg-amber-50 text-amber-700 border-amber-100',
        access: 'bg-purple-50 text-purple-700 border-purple-100',
        account: 'bg-gray-100 text-gray-700 border-gray-200',
        billing: 'bg-green-50 text-green-700 border-green-100',
    }

    return classes[category]
}
</script>

<template>
    <div class="space-y-6 pb-10">
        <!-- Page heading -->
        <div>
            <div class="flex items-center gap-2 mb-2">
                <span class="h-1.5 w-1.5 rounded-full bg-[#ff9900]" />
                <span class="text-[9px] font-black uppercase tracking-[0.2em] text-[#879196]">
                    Workspace / Staff
                </span>
            </div>

            <h1 class="text-xl font-black text-[#232f3e] tracking-tight">
                My Activity
            </h1>

            <p class="mt-1 text-xs text-[#687078] max-w-xl leading-relaxed">
                Review actions and changes associated with your account and
                resources in this workspace.
            </p>
        </div>

        <!-- Summary -->
        <div class="grid grid-cols-2 xl:grid-cols-5 gap-3">
            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Total activity
                </p>
                <p class="mt-2 text-2xl font-black text-[#232f3e]">
                    {{ activityCount }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Recorded events
                </p>
            </div>

            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Resources
                </p>
                <p class="mt-2 text-2xl font-black text-blue-700">
                    {{ categoryCounts.resource }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Resource events
                </p>
            </div>

            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Requests
                </p>
                <p class="mt-2 text-2xl font-black text-amber-600">
                    {{ categoryCounts.request }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Request events
                </p>
            </div>

            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Access
                </p>
                <p class="mt-2 text-2xl font-black text-purple-700">
                    {{ categoryCounts.access }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Access events
                </p>
            </div>

            <div class="bg-white border border-[#eaeded] p-4">
                <p class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                    Account
                </p>
                <p class="mt-2 text-2xl font-black text-[#232f3e]">
                    {{ categoryCounts.account }}
                </p>
                <p class="mt-1 text-[10px] text-[#687078]">
                    Account events
                </p>
            </div>
        </div>

        <!-- Activity list -->
        <section class="bg-white border border-[#eaeded]">
            <div class="px-5 py-4 border-b border-[#eaeded]">
                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 class="text-sm font-black text-[#232f3e]">
                            Activity history
                        </h2>
                        <p class="mt-1 text-[10px] text-[#879196]">
                            A record of your workspace activity.
                        </p>
                    </div>

                    <div class="flex flex-wrap gap-1.5">
                        <button
                            v-for="filter in filters"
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
                v-if="activityStore.loading"
                class="px-5 py-12 text-center text-xs text-[#879196]"
            >
                Loading your activity...
            </div>

            <div
                v-else-if="activityStore.error && !activityStore.activities.length"
                class="px-5 py-12 text-center"
            >
                <p class="text-xs font-bold text-red-600">
                    {{ activityStore.error }}
                </p>
                <button
                    type="button"
                    @click="orgStore.activeOrg?.id && activityStore.fetchActivity(orgStore.activeOrg.id)"
                    class="mt-3 text-[10px] font-black uppercase tracking-wider text-[#232f3e] underline"
                >
                    Try again
                </button>
            </div>

            <div
                v-else-if="filteredActivities.length === 0"
                class="px-5 py-14 text-center"
            >
                <div class="mx-auto mb-3 flex h-10 w-10 items-center justify-center border border-[#eaeded] text-[#879196] text-sm">
                    —
                </div>
                <h3 class="text-xs font-black text-[#232f3e]">
                    No activity found
                </h3>
                <p class="mt-1 text-[10px] text-[#879196]">
                    There are no recorded events in this category.
                </p>
            </div>

            <div v-else class="divide-y divide-[#eaeded]">
                <article
                    v-for="activity in filteredActivities"
                    :key="activity.id"
                    class="flex gap-4 px-5 py-4 hover:bg-[#fafafa] transition-colors"
                >
                    <!-- Category marker -->
                    <div class="shrink-0 pt-0.5">
                        <div
                            class="flex h-9 w-9 items-center justify-center border text-[10px] font-black"
                            :class="categoryClasses(activity.category)"
                        >
                            {{ categorySymbol(activity.category) }}
                        </div>
                    </div>

                    <!-- Event details -->
                    <div class="min-w-0 flex-1">
                        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                            <div>
                                <h3 class="text-xs font-black text-[#232f3e]">
                                    {{ activity.action }}
                                </h3>

                                <p class="mt-1 text-[10px] leading-relaxed text-[#687078]">
                                    {{ activity.description }}
                                </p>
                            </div>

                            <div class="shrink-0 sm:text-right">
                                <p class="text-[9px] font-bold text-[#687078]">
                                    {{ formatDate(activity.occurredAt) }}
                                </p>
                                <p class="mt-1 text-[9px] text-[#879196]">
                                    {{ formatTime(activity.occurredAt) }}
                                </p>
                            </div>
                        </div>

                        <div class="mt-3 flex flex-wrap items-center gap-2">
                            <span
                                class="border px-2 py-1 text-[8px] font-black uppercase tracking-wider"
                                :class="categoryClasses(activity.category)"
                            >
                                {{ categoryLabel(activity.category) }}
                            </span>

                            <span
                                v-if="activity.status"
                                class="border border-[#eaeded] bg-white px-2 py-1 text-[8px] font-black uppercase tracking-wider text-[#687078]"
                            >
                                {{ activity.status }}
                            </span>

                            <span
                                v-if="activity.resourceName"
                                class="text-[9px] font-bold text-[#687078]"
                            >
                                {{ activity.resourceName }}
                            </span>

                            <span
                                v-if="activity.resourceId"
                                class="text-[9px] text-[#879196]"
                            >
                                #{{ activity.resourceId }}
                            </span>
                        </div>
                    </div>
                </article>
            </div>
        </section>

        <div class="border border-[#eaeded] bg-[#fafafa] px-4 py-3">
            <p class="text-[9px] leading-relaxed text-[#687078]">
                This page displays activity associated with your account.
                Organization-wide administrative and security audit records
                are managed separately and are not exposed here.
            </p>
        </div>
    </div>
</template>
