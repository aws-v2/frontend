<script setup lang="ts">
import { ref } from 'vue'
import OrganizationProfileForm from '../components/settings/OrganizationProfileForm.vue'
import ComplianceDocuments from '../components/settings/ComplianceDocuments.vue'
import SignatoriesPanel from '../components/settings/SignatoriesPanel.vue'

const activeTab = ref<'profile' | 'governance' | 'compliance'>('profile')
</script>

<template>
  <main class="org-page">
    <header class="page-header">
      <div><div class="eyebrow">GOVERNANCE</div><h1>Organization settings</h1><p>Manage the company's legal identity, governance information and compliance records.</p></div>
      <span class="org-state">ORGANIZATION PROFILE</span>
    </header>

    <nav class="tabs">
      <button :class="{active:activeTab==='profile'}" @click="activeTab='profile'">Company profile</button>
      <button :class="{active:activeTab==='governance'}" @click="activeTab='governance'">Founders & signatories</button>
      <button :class="{active:activeTab==='compliance'}" @click="activeTab='compliance'">Compliance documents</button>
    </nav>

    <section v-if="activeTab==='profile'" class="tab-content">
      <div class="notice"><strong>Organization verification</strong><span>Keep your legal company information accurate. Documents submitted here may be used for due diligence and credit-facility review.</span></div>
      <OrganizationProfileForm />
    </section>

    <section v-else-if="activeTab==='governance'" class="tab-content">
      <div class="notice"><strong>Company representatives</strong><span>Record founders, directors and people authorized to sign agreements on behalf of the company. These records do not automatically grant platform permissions.</span></div>
      <SignatoriesPanel />
    </section>

    <section v-else class="tab-content">
      <div class="notice"><strong>Due diligence documents</strong><span>Upload registration, tax, ownership, business-plan and other supporting records. Verification status should be updated by an authorized reviewer.</span></div>
      <ComplianceDocuments />
    </section>

    <footer class="settings-footer">Organization settings are restricted to authorized organization administrators. Sensitive changes should be written to the organization audit log.</footer>
  </main>
</template>

<style scoped>
.org-page{padding:24px 28px;color:#252525;font-family:Arial,sans-serif}.page-header{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:20px}.eyebrow{font-size:9px;letter-spacing:.16em;color:#888;font-weight:800}.page-header h1{font-size:24px;margin:5px 0}.page-header p{font-size:11px;color:#666;margin:0}.org-state{font-size:9px;font-weight:800;color:#a16c00;letter-spacing:.08em}.tabs{display:flex;gap:3px;border-bottom:1px solid #ccc;margin-bottom:16px;overflow:auto}.tabs button{background:transparent;border:0;border-bottom:3px solid transparent;padding:12px 14px;font-size:10px;font-weight:700;color:#666;white-space:nowrap;cursor:pointer}.tabs button.active{border-bottom-color:#e5a514;color:#222}.tab-content{display:grid;gap:14px}.notice{display:flex;flex-direction:column;gap:5px;padding:12px 14px;background:#fffaf0;border-left:3px solid #e5a514;font-size:10px;line-height:1.5}.notice span{color:#666}.panel{background:#fff;border:1px solid #dedede;padding:18px}.strategy h2{font-size:14px;margin:0 0 5px}.strategy p,.strategy small{font-size:10px;color:#777}.strategy textarea{box-sizing:border-box;width:100%;min-height:100px;border:1px solid #ddd;padding:10px;font:11px Arial;resize:vertical}.strategy small{display:block;margin-top:7px}.settings-footer{font-size:10px;color:#888;border-top:1px solid #ddd;margin-top:20px;padding-top:12px}@media(max-width:600px){.org-page{padding:16px}.page-header{align-items:flex-start;flex-direction:column}}
</style>
