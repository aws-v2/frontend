
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu } from 'lucide-vue-next'
import AdminSidebar from '../components/AdminSidebar.vue'

const route = useRoute()
const mobileSidebarOpen = ref(false)

const pageTitle = computed(() => {
  return (route.meta.title as string) || 'Admin Console'
})

watch(() => route.fullPath, () => {
  mobileSidebarOpen.value = false
})
</script>

<template>
  <div class="min-h-screen bg-[#f5f7fb] text-slate-900">
    <AdminSidebar
      :mobile-open="mobileSidebarOpen"
      @close="mobileSidebarOpen = false"
    />

    <!-- Mobile backdrop -->
    <div
      v-if="mobileSidebarOpen"
      @click="mobileSidebarOpen = false"
      class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
    ></div>

    <!-- Main content -->
    <div class="min-h-screen lg:pl-[270px]">
      <!-- Top bar -->
      <header class="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl md:px-8">
        <div class="flex items-center gap-4">
          <button
            @click="mobileSidebarOpen = true"
            class="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu class="h-4 w-4" />
          </button>

          <div>
            <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <span>Serwin</span>
              <span>/</span>
              <span>Admin Console</span>
            </div>
            <h1 class="mt-1 text-sm font-extrabold text-slate-900">
              {{ pageTitle }}
            </h1>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div
            class="hidden items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 sm:flex"
            title="Admin console is currently displaying mock preview data where live backend APIs are not connected."
          >
            <span class="h-2 w-2 rounded-full bg-amber-500"></span>
            <span class="text-[10px] font-bold uppercase tracking-wider text-amber-800">
              Preview Mode · Mock Data
            </span>
          </div>

          <div class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-black text-white">
            SA
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-[1600px] p-5 md:p-8">
        <router-view />
      </main>
    </div>
  </div>
</template>
