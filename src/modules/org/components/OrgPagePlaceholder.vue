<script setup lang="ts">
defineProps<{
    title: string
    description?: string
}>()
</script>

<template>
    <section class="max-w-6xl">
        <header class="mb-10">
            <h1 class="text-4xl font-black text-[#232f3e] uppercase tracking-tighter">{{ title }}</h1>
            <p v-if="description" class="mt-2 text-xs font-bold text-[#545b64]">{{ description }}</p>
        </header>

        <div class="bg-white border-2 border-dashed border-[#eaeded] px-8 py-24 text-center">
            <div class="text-[10px] font-black uppercase tracking-[0.2em] text-[#879196]">
                {{ title }} content goes here
            </div>
            <slot />
        </div>
    </section>
</template>