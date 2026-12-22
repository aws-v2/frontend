<script setup lang="ts">
import { ref } from 'vue'
import { useOrganizationSettingsStore } from '../../store/organizationSettings'
const settings = useOrganizationSettingsStore()
const showForm = ref(false)
const name = ref('')
const title = ref('')
const email = ref('')
const authority = ref('Contracts and agreements')
function add() {
  if (!name.value.trim() || !email.value.trim()) return
  settings.addSignatory({ name: name.value, title: title.value, email: email.value, authority: authority.value })
  name.value = ''; title.value = ''; email.value = ''; showForm.value = false
}
</script>

<template>
  <section class="panel">
    <div class="heading"><div><h2>Founders, directors and approved signatories</h2><p>People recorded as having formal authority to represent the organization.</p></div><button class="add" @click="showForm = !showForm">＋ ADD PERSON</button></div>
    <div v-if="showForm" class="add-form">
      <input v-model="name" placeholder="Full legal name" />
      <input v-model="title" placeholder="Position / title" />
      <input v-model="email" type="email" placeholder="Email address" />
      <select v-model="authority"><option>Contracts and agreements</option><option>Company documents</option><option>Financial and billing matters</option><option>All approved company matters</option></select>
      <button class="save" @click="add">ADD FOR REVIEW</button>
    </div>
    <div class="people">
      <article v-for="person in settings.signatories" :key="person.id">
        <div class="avatar">{{ person.name.split(' ').map(x=>x[0]).slice(0,2).join('') }}</div>
        <div class="person-info"><strong>{{ person.name }}</strong><small>{{ person.title }} · {{ person.email }}</small><small>Authority: {{ person.authority }}</small></div>
        <span class="status" :class="person.status.toLowerCase()">{{ person.status }}</span>
      </article>
    </div>
    <p class="hint">Adding a person here does not grant Serwin console permissions. Organization membership and IAM access are managed separately under Members and Access Control.</p>
  </section>
</template>

<style scoped>
.panel{background:#fff;border:1px solid #dedede;padding:18px}.heading{display:flex;justify-content:space-between;gap:15px}.heading h2{font-size:14px;margin:0 0 5px}.heading p{font-size:11px;color:#777;margin:0 0 17px}.add{border:1px solid #ccc;background:#fff;padding:8px 10px;font-size:9px;font-weight:800;height:max-content;cursor:pointer}.add-form{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#fafafa;padding:12px;margin-bottom:12px}.add-form input,.add-form select{min-width:0;border:1px solid #ddd;padding:9px;font-size:10px;background:#fff}.save{background:#e5a514;border:0;padding:9px;font-size:9px;font-weight:800;cursor:pointer}.people article{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #eee}.avatar{width:34px;height:34px;background:#252525;color:#e5a514;display:grid;place-items:center;font-size:10px;font-weight:800}.person-info{flex:1}.person-info strong,.person-info small{display:block}.person-info strong{font-size:11px}.person-info small{font-size:9px;color:#888;margin-top:3px}.status{font-size:9px;padding:5px 7px;font-weight:800}.status.approved{background:#eaf7ef;color:#16804a}.status.pending{background:#fff5d9;color:#a66b00}.hint{font-size:10px;color:#888;line-height:1.5;margin-top:12px}@media(max-width:600px){.add-form{grid-template-columns:1fr}}
</style>
