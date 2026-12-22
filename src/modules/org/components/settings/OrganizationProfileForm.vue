<script setup lang="ts">
import { useOrganizationSettingsStore } from '../../store/organizationSettings'
const settings = useOrganizationSettingsStore()
</script>

<template>
  <section class="panel">
    <div class="heading"><div><h2>Organization profile</h2><p>Legal identity and primary organization information.</p></div><span class="tag">COMPANY DETAILS</span></div>
    <div class="form-grid">
      <label>Legal registered name<input :value="settings.profile.legalName" @input="settings.updateProfile('legalName',($event.target as HTMLInputElement).value)" /></label>
      <label>Trading name<input :value="settings.profile.tradingName" @input="settings.updateProfile('tradingName',($event.target as HTMLInputElement).value)" /></label>
      <label>Registration number<input :value="settings.profile.registrationNumber" @input="settings.updateProfile('registrationNumber',($event.target as HTMLInputElement).value)" /></label>
      <label>Country<input :value="settings.profile.country" @input="settings.updateProfile('country',($event.target as HTMLInputElement).value)" /></label>
      <label>County / region<input :value="settings.profile.county" @input="settings.updateProfile('county',($event.target as HTMLInputElement).value)" /></label>
      <label>Industry<input :value="settings.profile.industry" @input="settings.updateProfile('industry',($event.target as HTMLInputElement).value)" /></label>
      <label>Company email<input type="email" :value="settings.profile.email" @input="settings.updateProfile('email',($event.target as HTMLInputElement).value)" /></label>
      <label>Phone<input :value="settings.profile.phone" @input="settings.updateProfile('phone',($event.target as HTMLInputElement).value)" /></label>
      <label class="wide">Website<input :value="settings.profile.website" @input="settings.updateProfile('website',($event.target as HTMLInputElement).value)" /></label>
      <label class="wide">Registered / operating address<input :value="settings.profile.address" @input="settings.updateProfile('address',($event.target as HTMLInputElement).value)" /></label>
      <label class="wide">Company description<textarea rows="3" :value="settings.profile.description" @input="settings.updateProfile('description',($event.target as HTMLTextAreaElement).value)" /></label>
      <label>Business stage<select :value="settings.profile.businessStage" @change="settings.updateProfile('businessStage',($event.target as HTMLSelectElement).value)"><option>Idea</option><option>Early stage</option><option>Pre-revenue</option><option>Revenue generating</option><option>Established</option></select></label>
      <label class="wide">Go-to-market strategy<textarea rows="4" :value="settings.profile.goToMarketStrategy" @input="settings.updateProfile('goToMarketStrategy',($event.target as HTMLTextAreaElement).value)" /></label>
    </div>
    <div class="actions"><span v-if="settings.isDirty" class="unsaved">Unsaved changes</span><button class="save" :disabled="!settings.isDirty" @click="settings.saveProfile()">SAVE ORGANIZATION PROFILE</button></div>
  </section>
</template>

<style scoped>
.panel{background:#fff;border:1px solid #dedede;padding:18px}.heading{display:flex;justify-content:space-between;gap:15px}.heading h2{font-size:14px;margin:0 0 5px}.heading p{font-size:11px;color:#777;margin:0 0 17px}.tag{font-size:9px;color:#a16c00;font-weight:800;letter-spacing:.07em}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.form-grid label{font-size:10px;color:#555;font-weight:700}.form-grid input,.form-grid select,.form-grid textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:1px solid #d8d8d8;padding:9px;font:11px Arial;background:#fff;color:#333}.form-grid .wide{grid-column:1/-1}.actions{display:flex;justify-content:flex-end;align-items:center;gap:15px;border-top:1px solid #eee;margin-top:18px;padding-top:15px}.unsaved{font-size:10px;color:#a16c00}.save{background:#e5a514;border:0;padding:10px 13px;font-size:9px;font-weight:800;cursor:pointer}.save:disabled{opacity:.45;cursor:not-allowed}@media(max-width:600px){.form-grid{grid-template-columns:1fr}.form-grid .wide{grid-column:auto}}
</style>
