<script setup lang="ts">
import { useBillingStore } from '../store/billing'
import CreditFacilityCard from '../components/billing/CreditFacilityCard.vue'
import UsageBreakdown from '../components/billing/UsageBreakdown.vue'
import InvoiceTable from '../components/billing/InvoiceTable.vue'
import type { Invoice } from '../store/billing'

const billing = useBillingStore()

function viewInvoice(invoice: Invoice) {
  billing.downloadInvoice(invoice).catch(e => window.alert(e.message))
}

function manageBillingDetails() {
  window.alert('Connect this button to the billing account settings form.')
}
</script>

<template>
  <main class="org-page">
    <header class="page-header">
      <div><div class="eyebrow">FINANCE</div><h1>Billing</h1><p>Review your organization's credit facility, infrastructure usage and financial statements.</p></div>
      <button class="secondary-button" @click="billing.period = 'November 2026'">Previous period</button>
    </header>

    <div class="metric-grid">
      <article class="metric"><span>MONTHLY RESOURCE USAGE</span><strong>{{ billing.formatMoney(billing.totalUsed) }}</strong><small>Rated usage estimate</small></article>
      <article class="metric"><span>OUTSTANDING</span><strong>{{ billing.formatMoney(billing.outstanding) }}</strong><small>Unpaid invoices</small></article>
      <article class="metric"><span>PAID TO DATE</span><strong>{{ billing.formatMoney(billing.paid) }}</strong><small>Recorded payments</small></article>
      <article class="metric"><span>BILLING PERIOD</span><strong class="period">{{ billing.period }}</strong><small>Organization account</small></article>
    </div>

    <CreditFacilityCard :facility="billing.facility" :outstanding="billing.outstanding" :format-money="billing.formatMoney" />

    <div class="content-grid">
      <UsageBreakdown :items="billing.usage" :format-money="billing.formatMoney" />
      <section class="panel">
        <div class="panel-heading"><h2>Billing account</h2><p>Organization payment information.</p></div>
       <dl><dt>Account holder</dt><dd>{{ billing.account.holder }}</dd><dt>Billing reference</dt><dd>{{ billing.account.reference }}</dd><dt>Billing currency</dt><dd>{{ billing.currency }}</dd><dt>Payment terms</dt><dd>{{ billing.account.paymentTermsDays ?? '—' }} days</dd><dt>Billing contact</dt><dd>{{ billing.account.contactEmail }}</dd></dl>
        <button class="secondary-button" @click="manageBillingDetails">Manage billing details</button>
        <button class="secondary-button" @click="billing.previousPeriod()">Previous period</button>
      </section>
    </div>

    <InvoiceTable :invoices="billing.invoices" :format-money="billing.formatMoney" @view="viewInvoice" />
    <p class="disclaimer">Demonstration data only. Connect the billing store to your billing, metering and credit-facility APIs before using these figures for financial decisions.</p>
  </main>
</template>

<style scoped>
.org-page{padding:24px 28px;color:#252525;font-family:Arial,sans-serif}.page-header{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:22px}.eyebrow{font-size:9px;letter-spacing:.16em;color:#888;font-weight:800}.page-header h1{font-size:24px;margin:5px 0}.page-header p{font-size:11px;color:#666;margin:0}.metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}.metric{border:1px solid #dedede;background:#fff;padding:15px}.metric span{display:block;color:#777;font-size:9px;letter-spacing:.08em;font-weight:700}.metric strong{display:block;font-size:23px;margin:10px 0 5px}.metric strong.period{font-size:17px}.metric small{font-size:10px;color:#888}.content-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:14px;margin:14px 0}.panel{background:#fff;border:1px solid #dedede;padding:18px}.panel-heading h2{font-size:14px;margin:0 0 5px}.panel-heading p{font-size:11px;color:#777;margin:0 0 16px}dl{display:grid;grid-template-columns:1fr 1.2fr;gap:13px 8px;font-size:11px;margin:0 0 18px}dt{color:#777}dd{margin:0;font-weight:600}.secondary-button{border:1px solid #ccc;background:#fff;padding:8px 12px;font-size:10px;font-weight:700;cursor:pointer}.disclaimer{font-size:10px;color:#888;margin-top:14px}@media(max-width:900px){.metric-grid{grid-template-columns:repeat(2,1fr)}.content-grid{grid-template-columns:1fr}}@media(max-width:560px){.org-page{padding:16px}.page-header{align-items:flex-start;flex-direction:column}.metric-grid{grid-template-columns:1fr 1fr}}
</style>
