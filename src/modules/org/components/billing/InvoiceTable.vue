<script setup lang="ts">
import type { Invoice } from '../../store/billing'
defineProps<{ invoices: Invoice[]; formatMoney: (value: number) => string }>()
const emit = defineEmits<{ (e: 'view', invoice: Invoice): void }>()
</script>

<template>
  <section class="panel">
    <div class="heading"><div><h2>Invoices and statements</h2><p>Financial documents issued to this organization.</p></div></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>INVOICE</th><th>ISSUED</th><th>DUE DATE</th><th>AMOUNT</th><th>STATUS</th><th></th></tr></thead>
        <tbody>
          <tr v-for="invoice in invoices" :key="invoice.id">
            <td><strong>{{ invoice.number }}</strong></td><td>{{ invoice.issueDate }}</td><td>{{ invoice.dueDate }}</td>
            <td>{{ formatMoney(invoice.amount) }}</td>
            <td><span class="status" :class="invoice.status.toLowerCase()">{{ invoice.status }}</span></td>
            <td><button class="link" @click="emit('view', invoice)">View</button></td>
          </tr>
          <tr v-if="!invoices.length"><td colspan="6" class="empty">No invoices found.</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.panel{background:#fff;border:1px solid #dedede;padding:18px}.heading h2{font-size:14px;margin:0 0 5px}.heading p{font-size:11px;color:#777;margin:0 0 16px}.table-wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:11px;white-space:nowrap}th{text-align:left;color:#777;font-size:9px;letter-spacing:.07em;background:#fafafa}td,th{padding:12px 10px;border-bottom:1px solid #eee}td{color:#444}.status{font-size:9px;font-weight:700;padding:4px 7px;background:#eee}.status.paid{color:#16804a;background:#eaf7ef}.status.due,.status.overdue{color:#a76d00;background:#fff5d9}.status.draft{color:#666}.link{border:0;background:none;color:#a56b00;font-weight:700;cursor:pointer}.empty{text-align:center;color:#888;padding:24px}
</style>
