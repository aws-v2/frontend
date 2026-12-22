<script setup lang="ts">
defineProps<{
  facility: { name: string; reference: string; status: string; startsAt: string; renewsAt: string }
  outstanding: number
  formatMoney: (value: number) => string
}>()
</script>

<template>
  <section class="facility">
    <div class="facility-top"><div><span class="eyebrow">ACTIVE CREDIT FACILITY</span><h2>{{ facility.name }}</h2><p>{{ facility.reference }}</p></div><span class="active">{{ facility.status }}</span></div>
    <div class="facility-grid">
      <div><small>Facility period</small><strong>{{ facility.startsAt }} — {{ facility.renewsAt }}</strong></div>
      <div><small>Outstanding invoices</small><strong>{{ formatMoney(outstanding) }}</strong></div>
    </div>
    <p class="note">Resource-hour allocations and monetary invoices are tracked separately. The figures below show measured resource consumption, not a cash balance.</p>
  </section>
</template>

<style scoped>
.facility{background:#fff;border:1px solid #dedede;border-top:3px solid #d99a13;padding:18px}.facility-top{display:flex;justify-content:space-between;gap:15px}.eyebrow{font-size:9px;letter-spacing:.1em;color:#a16c00;font-weight:800}.facility h2{font-size:14px;margin:7px 0 4px}.facility p{font-size:11px;color:#777;margin:0}.active{font-size:9px;color:#16804a;background:#eaf7ef;padding:5px 8px;height:max-content;font-weight:800}.facility-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px;margin-top:20px}.facility-grid small{display:block;color:#777;font-size:10px;margin-bottom:5px}.facility-grid strong{font-size:12px}.facility .note{border-top:1px solid #eee;margin-top:18px;padding-top:12px;line-height:1.5}
</style>
