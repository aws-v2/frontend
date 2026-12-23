<script setup lang="ts">
import { useOrgStore } from '@/modules/org/store/orgStore'
import type { NavSection } from '../config/navigation'

defineProps<{
    sections: NavSection[]
    open: boolean
}>()

defineEmits<{ (e: 'close'): void }>()

const orgStore = useOrgStore()
</script>

<template>
    <!-- Mobile backdrop -->
    <div v-if="open" class="md:hidden fixed inset-0 top-20 bg-black/30 z-[35]" @click="$emit('close')"></div>

    <aside
        class="fixed top-20 bottom-0 left-0 w-64 bg-white border-r-2 border-[#eaeded] z-40 flex flex-col overflow-y-auto transition-transform duration-200 md:translate-x-0"
        :class="open ? 'translate-x-0' : '-translate-x-full'">

        <!-- Organization header -->
        <div v-if="orgStore.activeOrg" class="p-6 border-b-2 border-[#eaeded]">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-[#ff9900] text-[#232f3e] flex items-center justify-center text-base font-black">
                    {{ orgStore.activeOrg.name.charAt(0).toUpperCase() }}
                </div>
                <div class="min-w-0">
                    <div class="text-xs font-black text-[#232f3e] uppercase tracking-wider truncate">
                        {{ orgStore.activeOrg.name }}
                    </div>
                    <div class="text-[9px] font-black uppercase tracking-widest text-[#879196]">
                        {{ orgStore.activeOrg.role === 'org_admin' ? 'Admin' : 'Staff' }}
                    </div>
                    
                </div>
            </div>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 p-3 space-y-6">
            <div v-for="(section, i) in sections" :key="section.label ?? `section-${i}`">
                <div v-if="section.label"
                    class="px-4 pb-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#879196]">
                    {{ section.label }}
                </div>

                <div class="space-y-1">
                    <router-link v-for="item in section.items" :key="item.key" :to="item.to" custom
                        v-slot="{ href, navigate, isActive }">
                        <a :href="href" :id="`org_nav_${item.key}`" @click="navigate"
                            class="flex items-center gap-3 px-4 py-3 text-[11px] font-black uppercase tracking-widest transition-colors border-l-4"
                            :class="isActive
                                ? 'bg-[#fafafa] text-[#232f3e] border-[#ff9900]'
                                : 'text-[#545b64] border-transparent hover:bg-[#fafafa] hover:text-[#232f3e]'">
                            <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" :d="item.icon" />
                            </svg>
                            {{ item.label }}
                        </a>
                    </router-link>
                </div>
            </div>
        </nav>
    </aside>
</template>