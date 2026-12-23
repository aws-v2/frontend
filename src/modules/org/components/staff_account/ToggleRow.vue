<script setup lang="ts">
defineProps<{ modelValue: boolean; label: string; description?: string; disabled?: boolean }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()
</script>

<template>
    <div class="flex items-center gap-4 py-4">
        <div class="flex-1 min-w-0">
            <div class="text-xs font-black text-[#232f3e] uppercase tracking-wider">{{ label }}</div>
            <div v-if="description" class="text-[10px] font-bold text-[#879196] mt-1">{{ description }}</div>
        </div>
        <button type="button" role="switch" :aria-checked="modelValue" :aria-label="label" :disabled="disabled"
            @click="emit('update:modelValue', !modelValue)"
            class="relative w-10 h-5 border-2 transition-colors shrink-0 disabled:opacity-50"
            :class="modelValue ? 'bg-[#ff9900] border-[#ff9900]' : 'bg-white border-[#eaeded]'">
            <span class="absolute top-0.5 w-3 h-3 transition-all" :class="modelValue ? 'left-[22px] bg-white' : 'left-0.5 bg-[#879196]'"></span>
        </button>
    </div>
</template>