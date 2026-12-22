<script setup lang="ts">
import { ref } from 'vue'
import { useOrganizationSettingsStore } from '../../store/organizationSettings'
const settings = useOrganizationSettingsStore()
const category = ref('Company registration')
const fileInput = ref<HTMLInputElement | null>(null)
function onFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) settings.addDocument(file, category.value)
  if (fileInput.value) fileInput.value.value = ''
}
</script>

<template>
  <section class="panel">
    <div class="heading"><div><h2>Compliance and company documents</h2><p>Upload records used for company verification, due diligence and facility applications.</p></div><span class="tag">{{ settings.verifiedCount }} VERIFIED</span></div>
    <div class="upload-row">
      <select v-model="category"><option>Company registration</option><option>Tax</option><option>Business plan</option><option>Go-to-market strategy</option><option>Financial statements</option><option>Ownership and governance</option><option>Other</option></select>
      <input ref="fileInput" type="file" hidden accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" @change="onFile" />
      <button class="upload" @click="fileInput?.click()">＋ UPLOAD DOCUMENT</button>
    </div>
    <div class="document-list">
      <article v-for="doc in settings.documents" :key="doc.id" class="document">
        <div class="file-icon">FILE</div>
        <div class="file-info"><strong>{{ doc.name }}</strong><small>{{ doc.fileName }} · Uploaded {{ doc.uploadedAt }}</small></div>
        <span class="status" :class="doc.status.toLowerCase().replace(' ','-')">{{ doc.status }}</span>
        <button class="remove" title="Remove mock document record" @click="settings.removeDocument(doc.id)">×</button>
      </article>
      <p v-if="!settings.documents.length" class="empty">No documents uploaded.</p>
    </div>
    <p class="hint">Accepted formats: PDF, DOC/DOCX, PNG and JPG. This demo records file metadata only. Connect secure object storage and a document-review API for real uploads.</p>
  </section>
</template>

<style scoped>
.panel{background:#fff;border:1px solid #dedede;padding:18px}.heading{display:flex;justify-content:space-between;gap:15px}.heading h2{font-size:14px;margin:0 0 5px}.heading p{font-size:11px;color:#777;margin:0 0 17px}.tag{font-size:9px;color:#16804a;font-weight:800}.upload-row{display:flex;justify-content:flex-end;gap:8px;margin-bottom:12px}.upload-row select{border:1px solid #ddd;background:#fff;padding:8px;font-size:10px}.upload{border:0;background:#e5a514;padding:9px 12px;font-size:9px;font-weight:800;cursor:pointer}.document{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #eee}.file-icon{width:35px;height:35px;background:#f4f4f4;display:grid;place-items:center;font-size:8px;font-weight:800;color:#777}.file-info{flex:1;min-width:0}.file-info strong,.file-info small{display:block}.file-info strong{font-size:11px}.file-info small{font-size:9px;color:#888;margin-top:4px}.status{font-size:9px;font-weight:800;padding:5px 7px;white-space:nowrap}.status.verified{background:#eaf7ef;color:#16804a}.status.pending-review{background:#fff5d9;color:#a66b00}.status.rejected{background:#fdeceb;color:#b42318}.remove{border:0;background:none;color:#888;font-size:18px;cursor:pointer}.hint,.empty{font-size:10px;color:#888;line-height:1.5;margin-top:13px}
</style>
