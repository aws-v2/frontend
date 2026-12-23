
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const navigation = [
  {
    label: 'SYSTEM',
    items: [
      { label: 'Overview', icon: 'layout-dashboard', route: 'admin-dashboard' },
      { label: 'System API Keys', icon: 'key-round', route: 'admin-api-keys' },
      { label: 'Module Analytics', icon: 'chart-no-axes-combined', route: 'admin-analytics' },
      { label: 'Monitoring & Issues', icon: 'activity', route: 'admin-monitoring' }
    ]
  },
  {
    label: 'HOST INFRASTRUCTURE',
    items: [
      { label: 'Host Overview', icon: 'server', route: 'admin-hosts-overview' },
      { label: 'Host Inventory', icon: 'network', route: 'admin-host-inventory' },
      { label: 'Host Metrics', icon: 'gauge', route: 'admin-host-metrics' }
    ]
  },
  {
    label: 'ORGANIZATIONS',
    items: [
      { label: 'Organization Overview', icon: 'building-2', route: 'admin-organizations' },
      { label: 'Business Applications', icon: 'file-text', route: 'admin-business-applications' },
      { label: 'Compute Requests', icon: 'cpu', route: 'admin-compute-requests' }
    ]
  },
  {
    label: 'USER MANAGEMENT',
    items: [
      { label: 'User Directory', icon: 'users', route: 'admin-users' },
      { label: 'Roles & Access', icon: 'shield-check', route: 'admin-user-access' }
    ]
  }
]

const isActive = (name: string) => route.name === name

const activeSection = computed(() => {
  return navigation.find(section =>
    section.items.some(item => isActive(item.route))
  )?.label ?? 'SYSTEM'
})

defineProps<{
  mobileOpen?: boolean
}>()

defineEmits<{
  close: []
}>()
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-800 bg-[#111827] text-slate-300 transition-transform duration-300 lg:translate-x-0"
    :class="mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
  >
    <!-- Brand -->
    <div class="flex h-[76px] items-center justify-between border-b border-slate-800 px-6">
      <router-link to="/admin/overview" class="flex items-center gap-3">
        <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
          <span class="text-lg font-black">S</span>
        </div>
        <div>
          <div class="text-sm font-black tracking-wide text-white">SERWIN</div>
          <div class="text-[9px] font-bold uppercase tracking-[0.22em] text-slate-500">
            Administration
          </div>
        </div>
      </router-link>

      <button
        @click="$emit('close')"
        class="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white lg:hidden"
        aria-label="Close navigation"
      >
        ✕
      </button>
    </div>

    <!-- Admin identity -->
    <div class="mx-4 mt-5 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
      <div class="flex items-center gap-3">
        <div class="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/15 text-xs font-black text-blue-400">
          SA
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-xs font-bold text-white">System Administrator</p>
          <p class="mt-0.5 text-[10px] text-slate-500">Global access</p>
        </div>
        <span class="h-2 w-2 rounded-full bg-emerald-400"></span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 space-y-7 overflow-y-auto px-4 py-7">
      <div v-for="section in navigation" :key="section.label">
        <div class="mb-3 flex items-center justify-between px-3">
          <p class="text-[9px] font-black tracking-[0.18em] text-slate-500">
            {{ section.label }}
          </p>
          <span
            v-if="activeSection === section.label"
            class="h-1.5 w-1.5 rounded-full bg-blue-500"
          ></span>
        </div>

        <div class="space-y-1">
          <router-link
            v-for="item in section.items"
            :key="item.route"
            :to="{ name: item.route }"
            @click="$emit('close')"
            class="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all"
            :class="isActive(item.route)
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'"
          >
            <span
              class="h-1.5 w-1.5 rounded-full transition-colors"
              :class="isActive(item.route) ? 'bg-white' : 'bg-slate-700 group-hover:bg-blue-400'"
            ></span>
            {{ item.label }}

            <span
              v-if="isActive(item.route)"
              class="ml-auto text-[10px] text-blue-100"
            >
              ●
            </span>
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Footer -->
    <div class="border-t border-slate-800 p-4">
      <router-link
        to="/dashboard"
        class="flex items-center gap-3 rounded-lg px-3 py-3 text-xs font-semibold text-slate-400 transition hover:bg-slate-800 hover:text-white"
      >
        <span>←</span>
        Return to platform
      </router-link>
      <div class="mt-3 px-3 text-[9px] font-bold tracking-widest text-slate-600">
        SERWIN CONTROL PLANE · V1
      </div>
    </div>
  </aside>
</template>
