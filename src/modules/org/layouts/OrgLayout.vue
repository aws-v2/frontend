<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrgStore } from '@/modules/org/store/orgStore'
import OrgSidebar from '../components/OrgSidebar.vue'
// import { founderNav } from '../config/navigation'


import { navFor } from '../config/navigation'          // instead of founderNav

const route = useRoute()
const router = useRouter()
const orgStore = useOrgStore()

const sections = computed(() => navFor(orgStore.userType))

const mobileOpen = ref(false)

 
// No active org (personal context or stale membership): back to the account page
watch(
    () => [orgStore.loading, orgStore.activeOrg] as const,
    ([loading, org]) => {
        if (!loading && !org) router.replace('/account')
    },
    { immediate: true }
)

// Close the mobile drawer after navigating
watch(() => route.path, () => { mobileOpen.value = false })
</script>

<template>
    <div v-if="orgStore.activeOrg" class="min-h-screen bg-[#fafafa] pt-20 font-urbanist">
       
        <OrgSidebar :sections="sections" :open="mobileOpen" @close="mobileOpen = false" />

        <div class="md:ml-64">
            <!-- Mobile top bar -->
            <div class="md:hidden sticky top-20 z-30 flex items-center gap-3 px-4 py-3 bg-white border-b-2 border-[#eaeded]">
                <button type="button" aria-label="Open menu" @click="mobileOpen = true"
                    class="p-2 bg-[#fafafa] border border-[#eaeded] text-[#545b64]">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <span class="text-xs font-black uppercase tracking-wider text-[#232f3e] truncate">
                    {{ orgStore.activeOrg.domain }}
                </span>
                
            </div>

            <!-- Content area -->
            <main class="px-6 md:px-10 py-10">
                <router-view />
            </main>
        </div>
    </div>
    <div v-else class="min-h-screen bg-[#fafafa] pt-20"></div>
</template>