<script setup lang="ts">
import { computed } from 'vue'
import { RefreshCw } from 'lucide-vue-next'

import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminDataModeBanner from '../../components/AdminDataModeBanner.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'
import AdminLineChart from '../../components/AdminLineChart.vue'
import AdminBarChart from '../../components/AdminBarChart.vue'

import {
  useModuleAnalyticsStore,
  type ModuleKey,
  type TimeRange,
} from '../../store/moduleAnalyticsStore'

const store = useModuleAnalyticsStore()

const timeRanges: { value: TimeRange; label: string }[] = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

const moduleTabs: { value: 'all' | ModuleKey; label: string }[] = [
  { value: 'all', label: 'All modules' },
  { value: 'compute', label: 'Compute' },
  { value: 'storage', label: 'Storage' },
  { value: 'databases', label: 'Databases' },
  { value: 'functions', label: 'Functions' },
  { value: 'ai_ml', label: 'AI & ML' },
]

const provisioningChartData = computed(() =>
  store.visibleModules.map((m) => ({
    label: m.serviceCode,
    value: m.provisioningCount,
    secondaryValue: m.failedOperations,
  }))
)

const primaryTrendSeries = computed(() => {
  const target =
    store.selectedModule === 'all'
      ? store.currentDataset.modules.slice(0, 3)
      : store.visibleModules

  return target.map((m) => ({
    name: `${m.name} (${m.serviceCode})`,
    color: m.accent,
    values: m.trend,
  }))
})

const failedTrendData = computed(() => {
  return store.currentDataset.labels.map((label, idx) => ({
    label,
    value: store.visibleModules.reduce((sum, m) => sum + (m.failedTrend[idx] ?? 0), 0),
  }))
})
</script>

<template>
  <div class="space-y-7">
    <AdminPageHeader
      eyebrow="System / Analytics"
      title="Module Analytics"
      description="Platform-wide usage, provisioning activity and error trends across Compute, Storage, Databases, Functions and AI & ML."
      badge="Mock Preview"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              v-for="tr in timeRanges"
              :key="tr.value"
              type="button"
              @click="store.setTimeRange(tr.value)"
              class="rounded-lg px-3 py-1.5 text-[11px] font-bold transition"
              :class="
                store.timeRange === tr.value
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-900'
              "
            >
              {{ tr.label }}
            </button>
          </div>

          <button
            type="button"
            @click="store.refresh()"
            :disabled="store.loading"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="store.loading ? 'animate-spin' : ''" />
            Refresh
          </button>
        </div>
      </template>
    </AdminPageHeader>

    <AdminDataModeBanner
      mode="mock"
      title="Illustrative mock usage statistics"
      description="All resource counts, invocation volumes, storage metrics and trend curves are mock preview series for UI review. Connect the analytics API before making capacity or billing decisions."
      endpoint="GET /api/v1/admin/system/analytics"
    />

    <!-- Module filter pills -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in moduleTabs"
        :key="tab.value"
        type="button"
        @click="store.setSelectedModule(tab.value)"
        class="rounded-full border px-4 py-1.5 text-xs font-bold transition"
        :class="
          store.selectedModule === tab.value
            ? 'border-blue-600 bg-blue-600 text-white'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
        "
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Top stats -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Tracked resources"
        :value="store.totals.resources"
        description="Combined mock resources across 5 modules"
        icon="R"
        accent="blue"
      />
      <AdminStatCard
        label="Provisioning actions"
        :value="store.totals.provisioning"
        :description="`Recorded in window (${store.timeRange})`"
        icon="+"
        accent="green"
      />
      <AdminStatCard
        label="Failed operations"
        :value="store.totals.failedOps"
        :description="`Across all modules (${store.timeRange})`"
        icon="!"
        accent="red"
      />
      <AdminStatCard
        label="Active modules"
        :value="store.totals.activeModules"
        description="Compute, Storage, DB, Functions, AI"
        icon="M"
        accent="amber"
      />
    </section>

    <!-- Charts -->
    <section class="grid gap-6 xl:grid-cols-2">
      <div class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="mb-4">
          <h3 class="text-sm font-extrabold text-slate-900">Usage Trend (Mock Series)</h3>
          <p class="mt-0.5 text-xs text-slate-500">
            {{
              store.selectedModule === 'all'
                ? 'Showing Compute, Storage and Databases. Select a specific module above to isolate it.'
                : `Selected module trend over ${store.timeRange}.`
            }}
          </p>
        </div>

        <AdminLineChart
          :labels="store.currentDataset.labels"
          :series="primaryTrendSeries"
          :height="210"
        />
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Provisioning vs. Failed Operations</h3>
            <p class="mt-0.5 text-xs text-slate-500">
              Volume comparison per Serwin module ({{ store.timeRange }}, mock).
            </p>
          </div>
          <div class="flex items-center gap-3 text-[10px] font-bold text-slate-500">
            <span class="flex items-center gap-1">
              <span class="h-2 w-2 rounded-sm bg-blue-600"></span> Provisioned
            </span>
            <span class="flex items-center gap-1">
              <span class="h-2 w-2 rounded-sm bg-rose-500"></span> Failed
            </span>
          </div>
        </div>

        <AdminBarChart
          :data="provisioningChartData"
          color="#2563eb"
          secondary-color="#f43f5e"
          primary-label="Provisioned"
          secondary-label="Failed"
          :height="185"
        />
      </div>
    </section>

    <!-- Failed ops trend -->
    <section class="rounded-2xl border border-slate-200 bg-white p-6">
      <div class="mb-4">
        <h3 class="text-sm font-extrabold text-slate-900">Failed Operations Timeline</h3>
        <p class="mt-0.5 text-xs text-slate-500">
          Combined failed provisioning and execution counts for selected module filter ({{ store.timeRange }}, mock).
        </p>
      </div>

      <AdminBarChart
        :data="failedTrendData"
        color="#f43f5e"
        primary-label="Failed operations"
        :height="160"
      />
    </section>

    <!-- Module cards -->
    <section class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="mod in store.visibleModules"
        :key="mod.key"
        class="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-md"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <span
              class="inline-flex rounded-lg px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white"
              :style="{ backgroundColor: mod.accent }"
            >
              {{ mod.serviceCode }}
            </span>
            <h3 class="mt-2.5 text-base font-black text-slate-900">{{ mod.name }}</h3>
          </div>

          <span class="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
            +{{ mod.changePercent }}%
          </span>
        </div>

        <p class="mt-2 text-xs leading-relaxed text-slate-500">{{ mod.description }}</p>

        <div class="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {{ mod.resourceLabel }}
            </p>
            <p class="mt-1 text-xl font-black text-slate-900">{{ mod.resourceCount }}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {{ mod.primaryUsageLabel }}
            </p>
            <p class="mt-1 text-xl font-black text-slate-900">{{ mod.primaryUsageValue }}</p>
          </div>
        </div>

        <div class="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
          <div
            v-for="h in mod.highlights"
            :key="h.label"
            class="flex items-center justify-between"
          >
            <span class="text-slate-500">{{ h.label }}</span>
            <span class="font-bold text-slate-800">{{ h.value }}</span>
          </div>
          <div class="flex items-center justify-between border-t border-slate-100 pt-2">
            <span class="text-slate-500">Failed operations ({{ store.timeRange }})</span>
            <span
              class="font-black"
              :class="mod.failedOperations > 10 ? 'text-rose-600' : 'text-slate-800'"
            >
              {{ mod.failedOperations }}
            </span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
