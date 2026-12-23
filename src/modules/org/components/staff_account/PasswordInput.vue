
<script setup lang="ts">
import { ref } from 'vue'

withDefaults(defineProps<{
    id: string
    label: string
    modelValue: string
    autocomplete?: string
    error?: string
    disabled?: boolean
}>(), {
    autocomplete: 'new-password',
    error: '',
    disabled: false,
})

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
}>()

const visible = ref(false)
</script>

<template>
    <div>
        <label
            :for="id"
            class="block text-[10px] font-black uppercase tracking-[0.2em] text-[#232f3e] mb-2"
        >
            {{ label }}
        </label>

        <div class="relative">
            <input
                :id="id"
                :type="visible ? 'text' : 'password'"
                :value="modelValue"
                :autocomplete="autocomplete"
                :disabled="disabled"
                @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
                :aria-invalid="!!error"
                :aria-describedby="error ? `${id}_error` : undefined"
                class="w-full px-4 py-3 pr-14 bg-white border-2 text-xs font-bold text-[#232f3e] outline-none transition-colors disabled:bg-[#fafafa] disabled:opacity-60"
                :class="error
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#eaeded] focus:border-[#232f3e]'"
            />

            <button
                type="button"
                :aria-label="visible ? 'Hide password' : 'Show password'"
                :aria-pressed="visible"
                :disabled="disabled"
                @click="visible = !visible"
                class="absolute inset-y-0 right-0 px-4 flex items-center text-[9px] font-black uppercase tracking-widest text-[#879196] hover:text-[#232f3e] transition-colors disabled:opacity-50"
            >
                {{ visible ? 'Hide' : 'Show' }}
            </button>
        </div>

        <p
            v-if="error"
            :id="`${id}_error`"
            role="alert"
            class="mt-2 text-[10px] font-bold text-red-600"
        >
            {{ error }}
        </p>
    </div>
</template>
