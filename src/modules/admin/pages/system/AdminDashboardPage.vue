
<script setup lang="ts">
import AdminPageHeader from '../../components/AdminPageHeader.vue'
import AdminStatCard from '../../components/AdminStatCard.vue'
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="Global Administration / Control Plane"
      title="System Overview"
      description="A central view of Serwin infrastructure, organizations, workloads and platform operations."
      badge="Administrator"
    >
      <template #actions>
        <div class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5">
          <p class="text-[9px] font-black uppercase tracking-widest text-amber-700">
            Telemetry status
          </p>
          <p class="mt-1 text-xs font-bold text-amber-800">
            Awaiting live integration
          </p>
        </div>
      </template>
    </AdminPageHeader>

    <!-- Main metrics -->
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        label="Registered Hosts"
        value="—"
        description="Physical and virtual host inventory"
        icon="H"
      />
      <AdminStatCard
        label="Organizations"
        value="—"
        description="Registered business workspaces"
        icon="O"
        accent="green"
      />
      <AdminStatCard
        label="Pending Requests"
        value="—"
        description="Applications and compute requests"
        icon="R"
        accent="amber"
      />
      <AdminStatCard
        label="Open Issues"
        value="—"
        description="Unresolved platform incidents"
        icon="!"
        accent="red"
      />
    </div>

    <!-- Main sections -->
    <div class="mt-8 grid gap-6 xl:grid-cols-3">
      <router-link
        :to="{ name: 'admin-hosts-overview' }"
        class="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-slate-200/60"
      >
        <div class="flex items-center justify-between">
          <span class="rounded-xl bg-blue-50 px-3 py-2 text-xs font-black text-blue-600">
            INFRASTRUCTURE
          </span>
          <span class="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600">→</span>
        </div>
        <h3 class="mt-6 text-lg font-black text-slate-900">Host Management</h3>
        <p class="mt-2 text-sm leading-relaxed text-slate-500">
          Monitor registered machines, agent heartbeats, capacity, resource
          utilization and host availability.
        </p>
        <p class="mt-6 text-xs font-bold text-blue-600">Explore hosts →</p>
      </router-link>

      <router-link
        :to="{ name: 'admin-organizations' }"
        class="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-slate-200/60"
      >
        <div class="flex items-center justify-between">
          <span class="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-600">
            BUSINESS
          </span>
          <span class="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600">→</span>
        </div>
        <h3 class="mt-6 text-lg font-black text-slate-900">Organizations</h3>
        <p class="mt-2 text-sm leading-relaxed text-slate-500">
          Review new business applications, existing organizations and
          requests for additional infrastructure.
        </p>
        <p class="mt-6 text-xs font-bold text-blue-600">Manage organizations →</p>
      </router-link>

      <router-link
        :to="{ name: 'admin-users' }"
        class="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-slate-200/60"
      >
        <div class="flex items-center justify-between">
          <span class="rounded-xl bg-violet-50 px-3 py-2 text-xs font-black text-violet-600">
            IDENTITY
          </span>
          <span class="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600">→</span>
        </div>
        <h3 class="mt-6 text-lg font-black text-slate-900">User Management</h3>
        <p class="mt-2 text-sm leading-relaxed text-slate-500">
          Search platform users, inspect account status, review access
          and manage administrative permissions.
        </p>
        <p class="mt-6 text-xs font-bold text-blue-600">Manage users →</p>
      </router-link>
    </div>

    <!-- System tools -->
    <div class="mt-8 rounded-2xl border border-slate-200 bg-white">
      <div class="flex flex-col justify-between gap-2 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 class="text-sm font-extrabold text-slate-900">System operations</h3>
          <p class="mt-1 text-xs text-slate-500">
            Administrative tools for the Serwin control plane.
          </p>
        </div>
        <span class="text-[9px] font-bold uppercase tracking-widest text-slate-400">
          System services
        </span>
      </div>

      <div class="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <router-link
          :to="{ name: 'admin-api-keys' }"
          class="flex items-center justify-between p-6 transition hover:bg-slate-50"
        >
          <div>
            <p class="text-sm font-bold text-slate-800">System API Keys</p>
            <p class="mt-1 text-xs text-slate-500">Manage service credentials and scopes.</p>
          </div>
          <span class="text-lg text-slate-300">→</span>
        </router-link>

        <router-link
          :to="{ name: 'admin-analytics' }"
          class="flex items-center justify-between p-6 transition hover:bg-slate-50"
        >
          <div>
            <p class="text-sm font-bold text-slate-800">Module Analytics</p>
            <p class="mt-1 text-xs text-slate-500">Inspect metrics across platform services.</p>
          </div>
          <span class="text-lg text-slate-300">→</span>
        </router-link>

        <router-link
          :to="{ name: 'admin-monitoring' }"
          class="flex items-center justify-between border-t border-slate-100 p-6 transition hover:bg-slate-50"
        >
          <div>
            <p class="text-sm font-bold text-slate-800">Monitoring & Issues</p>
            <p class="mt-1 text-xs text-slate-500">Investigate errors, warnings and incidents.</p>
          </div>
          <span class="text-lg text-slate-300">→</span>
        </router-link>

        <router-link
          :to="{ name: 'admin-host-metrics' }"
          class="flex items-center justify-between border-t border-slate-100 p-6 transition hover:bg-slate-50"
        >
          <div>
            <p class="text-sm font-bold text-slate-800">Host Metrics</p>
            <p class="mt-1 text-xs text-slate-500">Inspect machine-level telemetry.</p>
          </div>
          <span class="text-lg text-slate-300">→</span>
        </router-link>
      </div>
    </div>
  </div>
</template>
