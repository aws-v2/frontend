<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useOrgStore } from '@/modules/org/store/orgStore'
import { useAuthStore } from '@/modules/auth/store/authStore'

const props = defineProps<{ dark?: boolean }>()

const router = useRouter()
const orgStore = useOrgStore()
const authStore = useAuthStore()

const open = ref(false)
const root = ref<HTMLElement | null>(null)

const label = computed(() => orgStore.activeOrg?.name ?? 'Personal')
const sublabel = computed(() =>
    orgStore.activeOrg
        ? (orgStore.activeOrg.role === 'org_admin' ? 'Org Admin' : 'Org Staff')
        : 'Private account'
)

const select = (target: { type: 'personal' } | { type: 'org'; orgId: string }) => {
    open.value = false
    orgStore.setContext(target)
    router.push(target.type === 'org' ? '/org/dashboard' : '/dashboard')
}

const onDocClick = (e: MouseEvent) => {
    if (root.value && !root.value.contains(e.target as Node)) open.value = false
}
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false }

onMounted(() => {
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
    document.removeEventListener('mousedown', onDocClick)
    document.removeEventListener('keydown', onKey)
})
</script>

<template>
    <div ref="root" class="relative hidden md:block">
        <!-- Trigger -->
        <button id="context_switcher" type="button" @click="open = !open" aria-haspopup="listbox"
            :aria-expanded="open"
            class="flex items-center gap-3 pl-2 pr-3 py-1.5 transition-all text-left"
            :class="props.dark
                ? 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                : 'bg-[#fafafa] border border-[#eaeded] text-[#545b64] hover:text-[#232f3e] hover:border-[#232f3e]'">
            <div class="w-7 h-7 flex items-center justify-center text-[11px] font-black"
                :class="orgStore.isOrgContext
                    ? 'bg-[#ff9900] text-[#232f3e]'
                    : (props.dark ? 'bg-blue-500 text-white' : 'bg-[#232f3e] text-[#ff9900]')">
                {{ orgStore.isOrgContext ? label.charAt(0).toUpperCase() : 'P' }}
            </div>
            <div class="leading-tight max-w-[140px]">
                <div class="text-[11px] font-black uppercase tracking-wider truncate"
                    :class="props.dark ? 'text-white' : 'text-[#232f3e]'">{{ label }}</div>
                <div class="text-[9px] uppercase tracking-widest font-medium opacity-60">{{ sublabel }}</div>
            </div>
            <svg class="w-3.5 h-3.5 transition-transform" :class="open ? 'rotate-180' : ''" fill="none"
                viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7" />
            </svg>
        </button>

        <!-- Panel -->
        <Transition name="fade">
            <div v-if="open" role="listbox"
                class="absolute right-0 top-full mt-2 w-72 bg-white border-2 border-[#232f3e] shadow-2xl p-1 z-[200]">

                <!-- Personal -->
                <template v-if="orgStore.hasPersonal">
                    <div class="px-4 pt-3 pb-1 text-[9px] font-black uppercase tracking-[0.2em] text-[#879196]">
                        Private account
                    </div>
                    <button type="button" role="option" :aria-selected="!orgStore.isOrgContext"
                        @click="select({ type: 'personal' })"
                        class="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#fafafa] transition-colors">
                        <div class="w-8 h-8 bg-[#232f3e] text-[#ff9900] flex items-center justify-center text-xs font-black">
                            {{ authStore.email?.charAt(0).toUpperCase() }}
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="text-xs font-black uppercase tracking-wider text-[#232f3e] truncate">
                                {{ authStore.email?.split('@')[0] }}
                            </div>
                            <div class="text-[9px] uppercase tracking-widest text-[#879196]">Personal billing</div>
                        </div>
                        <svg v-if="!orgStore.isOrgContext" class="w-4 h-4 text-[#ff9900]" fill="none"
                            viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                        </svg>
                    </button>
                    <div class="h-[2px] bg-[#eaeded] my-1"></div>
                </template>

                <!-- Organizations -->
                <div class="px-4 pt-3 pb-1 text-[9px] font-black uppercase tracking-[0.2em] text-[#879196]">
                    Organizations
                </div>

                <div v-if="orgStore.loading" class="px-4 py-3 text-[10px] uppercase tracking-widest text-[#879196]">
                    Loading…
                </div>
                <div v-else-if="!orgStore.memberships.length"
                    class="px-4 py-3 text-[10px] uppercase tracking-widest text-[#879196]">
                    No organizations yet
                </div>

                <button v-for="org in orgStore.memberships" :key="org.id" type="button" role="option"
                    :aria-selected="orgStore.activeOrg?.id === org.id"
                    @click="select({ type: 'org', orgId: org.id })"
                    class="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#fafafa] transition-colors">
                    <div class="w-8 h-8 bg-[#ff9900] text-[#232f3e] flex items-center justify-center text-xs font-black">
                        {{ org.name.charAt(0).toUpperCase() }}
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="text-xs font-black uppercase tracking-wider text-[#232f3e] truncate">{{ org.name }}</div>
                        <div class="text-[9px] uppercase tracking-widest text-[#879196]">
                            {{ org.role === 'org_admin' ? 'Admin' : 'Staff' }}
                        </div>
                    </div>
                    <svg v-if="orgStore.activeOrg?.id === org.id" class="w-4 h-4 text-[#ff9900]" fill="none"
                        viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                    </svg>
                </button>

                <!-- Create org: only private users can found one -->
                <template v-if="orgStore.hasPersonal">
                    <div class="h-[2px] bg-[#eaeded] my-1"></div>
                    <router-link to="/account" @click="open = false" id="create_org_link"
                        class="flex items-center gap-3 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[#545b64] hover:text-[#232f3e] hover:bg-[#fafafa] transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                        </svg>
                        Create organization
                    </router-link>
                </template>
            </div>
        </Transition>
    </div>
</template>