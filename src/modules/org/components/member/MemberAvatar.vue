<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; size?: 'sm' | 'lg' }>(), { size: 'sm' })

const initials = computed(() =>
    props.name.trim().split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('')
)
</script>

<template>
    <div class="bg-[#232f3e] text-[#ff9900] flex items-center justify-center font-black shrink-0"
        :class="size === 'lg' ? 'w-16 h-16 text-xl' : 'w-9 h-9 text-xs'">
        {{ initials }}
    </div>
</template>