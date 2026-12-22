<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
    modelValue: string
    id: string
    label: string
    error?: string
    autocomplete?: string
    placeholder?: string
}>()

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const show = ref(false)
const onInput = (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement).value)
</script>

<template>
    <div>
        <label :for="id" class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2">
            {{ label }}
        </label>
        <div class="relative">
            <input :id="id" :type="show ? 'text' : 'password'" :value="modelValue" :placeholder="placeholder"
                :autocomplete="autocomplete ?? 'new-password'" :aria-invalid="!!error" @input="onInput"
                class="w-full pl-4 pr-16 py-3 bg-white border-2 text-xs font-bold text-[#232f3e] placeholder-[#879196] outline-none transition-colors"
                :class="error ? 'border-red-500' : 'border-[#eaeded] focus:border-[#232f3e]'" />
            <button type="button" @click="show = !show" :aria-pressed="show"
                :aria-label="show ? 'Hide password' : 'Show password'"
                class="absolute inset-y-0 right-0 px-4 text-[9px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors">
                {{ show ? 'Hide' : 'Show' }}
            </button>
        </div>
        <p v-if="error" role="alert" class="mt-2 text-[10px] font-bold text-red-600">{{ error }}</p>
    </div>
</template>