<script setup lang="ts">
import type { UsageLine } from '../../store/billing'
defineProps<{ items: UsageLine[]; formatMoney: (value: number) => string }>()
</script>

<template>
  <section class="panel">
    <div class="panel-heading"><div><h2>Resource consumption</h2><p>Usage recorded against the current billing period.</p></div></div>
    <div v-for="item in items" :key="item.key" class="usage-row">
      <div class="usage-top"><strong>{{ item.label }}</strong><span>{{ item.used.toLocaleString() }} / {{ item.allocated.toLocaleString() }} {{ item.unit }}</span></div>
      <div class="progress"><span :style="{ width: `${Math.min(100, item.used / item.allocated * 100)}%`, background: item.color }" /></div>
      <div class="usage-bottom"><span>{{ Math.round(item.used / item.allocated * 100) }}% used</span><strong>{{ formatMoney(item.amount) }}</strong></div>
    </div>
  </section>
</template>

<style scoped>
.panel{background:#fff;border:1px solid #dedede;padding:18px}.panel-heading h2{font-size:14px;margin:0 0 5px}.panel-heading p{font-size:11px;color:#777;margin:0 0 18px}.usage-row{margin:18px 0}.usage-top,.usage-bottom{display:flex;justify-content:space-between;gap:12px;font-size:11px}.usage-top span,.usage-bottom span{color:#777}.progress{height:7px;background:#eee;margin:9px 0;overflow:hidden}.progress span{display:block;height:100%}.usage-bottom strong{color:#333}
</style>
