
<script setup lang="ts">
import AdminPageHeader from './AdminPageHeader.vue'

defineProps<{
  eyebrow: string
  title: string
  description: string
  features: string[]
}>()
</script>

<template>
  <div>
    <AdminPageHeader
      :eyebrow="eyebrow"
      :title="title"
      :description="description"
      badge="Foundation"
    />

    <div class="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div class="border-b border-slate-100 p-6">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <span class="text-lg font-black">S</span>
            </div>
            <div>
              <h3 class="text-sm font-extrabold text-slate-900">
                Workspace configuration
              </h3>
              <p class="mt-1 text-xs text-slate-500">
                This section is ready for its data integration.
              </p>
            </div>
          </div>
        </div>

        <div class="p-6">
          <div class="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-slate-400 shadow-sm">
              ◇
            </div>
            <h4 class="mt-4 text-sm font-extrabold text-slate-800">
              No live data connected
            </h4>
            <p class="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500">
              The page structure is in place. Connect the relevant API and data store
              to display real records here.
            </p>
          </div>
        </div>
      </section>

      <section class="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 class="text-sm font-extrabold text-slate-900">
          Planned capabilities
        </h3>
        <p class="mt-1 text-xs text-slate-500">
          What this section will manage.
        </p>

        <div class="mt-5 space-y-4">
          <div
            v-for="(feature, index) in features"
            :key="feature"
            class="flex items-start gap-3"
          >
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[10px] font-black text-blue-600">
              {{ String(index + 1).padStart(2, '0') }}
            </span>
            <p class="pt-1 text-xs font-medium leading-relaxed text-slate-600">
              {{ feature }}
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
