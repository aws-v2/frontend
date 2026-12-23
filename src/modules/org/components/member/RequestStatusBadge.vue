
<script setup lang="ts">
defineProps<{
    status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'cancelled'
}>()

const labels: Record<string, string> = {
    pending: 'Pending',
    under_review: 'Under review',
    approved: 'Approved',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
}

const classes: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    under_review: 'bg-blue-50 text-blue-700 border-blue-200',
    approved: 'bg-green-50 text-green-700 border-green-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    cancelled: 'bg-gray-100 text-gray-600 border-gray-200',
}
</script>

<template>
    <span
        class="inline-flex items-center gap-1.5 border px-2.5 py-1 text-[9px] font-black uppercase tracking-wider"
        :class="classes[status] || classes.pending"
    >
        <span
            class="h-1.5 w-1.5 rounded-full"
            :class="{
                'bg-amber-500': status === 'pending',
                'bg-blue-500': status === 'under_review',
                'bg-green-600': status === 'approved',
                'bg-red-500': status === 'rejected',
                'bg-gray-400': status === 'cancelled',
            }"
        />
        {{ labels[status] || status }}
    </span>
</template>
