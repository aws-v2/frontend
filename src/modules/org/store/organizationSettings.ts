import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useOrgStore } from './orgStore'

export interface OrganizationProfile {
  legalName: string
  tradingName: string
  registrationNumber: string
  country: string
  county: string
  industry: string
  email: string
  phone: string
  website: string
  address: string
  description: string
  businessStage: string
  goToMarketStrategy: string
}

export interface ComplianceDocument {
  id: string
  name: string
  fileName: string
  uploadedAt: string
  status: 'Pending review' | 'Verified' | 'Rejected'
}

export interface Signatory {
  id: string
  name: string
  title: string
  email: string
  authority: string
  status: 'Pending' | 'Approved'
}

interface SettingsResponse {
  profile: OrganizationProfile
  documents: ComplianceDocument[]
  signatories: Signatory[]
}

const MAX_FILE_BYTES = 10 * 1024 * 1024
const ALLOWED_FILES = /\.(pdf|docx?|png|jpe?g)$/i

const API_URL = import.meta.env.VITE_API_URL ?? ''

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  // Change this if your app keeps the token somewhere else
  const token = localStorage.getItem('token')
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      // For file uploads the browser sets the content type itself
      ...(typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.message ?? `Request failed (${res.status})`)
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}

const emptyProfile = (): OrganizationProfile => ({
  legalName: '', tradingName: '', registrationNumber: '', country: '', county: '',
  industry: '', email: '', phone: '', website: '', address: '', description: '',
  businessStage: 'Idea', goToMarketStrategy: '',
})

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const toDocument = (d: ComplianceDocument): ComplianceDocument => ({ ...d, uploadedAt: formatDate(d.uploadedAt) })

export const useOrganizationSettingsStore = defineStore('org-settings', () => {
  const orgStore = useOrgStore()

  const profile = ref<OrganizationProfile>(emptyProfile())
  const savedProfile = ref<OrganizationProfile>(emptyProfile())
  const documents = ref<ComplianceDocument[]>([])
  const signatories = ref<Signatory[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)

  let latestRequest = 0
  let loadedOrgId: string | null = null

  const basePath = (orgId: string) => `/api/orgs/${encodeURIComponent(orgId)}/settings`

  const isDirty = computed(() =>
    (Object.keys(profile.value) as (keyof OrganizationProfile)[])
      .some(k => profile.value[k] !== savedProfile.value[k]))
  const verifiedCount = computed(() => documents.value.filter(d => d.status === 'Verified').length)

  function fail(e: unknown, fallback: string) {
    error.value = e instanceof Error ? e.message : fallback
    window.alert(error.value)
  }

  /** The organization whose data is on screen, or null while loading */
  const readyOrgId = () => {
    const orgId = orgStore.activeOrg?.id
    return orgId && orgId === loadedOrgId ? orgId : null
  }

  async function fetchSettings() {
    const requestId = ++latestRequest
    const orgId = orgStore.activeOrg?.id
    error.value = null

    // Never show one organization's records under another's name
    if (orgId !== loadedOrgId) {
      profile.value = emptyProfile()
      savedProfile.value = emptyProfile()
      documents.value = []
      signatories.value = []
      loadedOrgId = null
    }
    if (!orgId) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      const data = await api<SettingsResponse>(basePath(orgId))
      if (requestId !== latestRequest) return
      profile.value = { ...data.profile }
      savedProfile.value = { ...data.profile }
      documents.value = data.documents.map(toDocument)
      signatories.value = data.signatories
      loadedOrgId = orgId
    } catch (e) {
      if (requestId !== latestRequest) return
      fail(e, 'Could not load organization settings.')
    } finally {
      if (requestId === latestRequest) loading.value = false
    }
  }

  function updateProfile(key: keyof OrganizationProfile, value: string) {
    profile.value[key] = value
  }

  async function saveProfile() {
    // Without this, a failed load could save a blank form over real data
    const orgId = readyOrgId()
    if (!orgId || saving.value) return
    saving.value = true
    error.value = null
    const sent = JSON.stringify(profile.value)
    try {
      const updated = await api<OrganizationProfile>(`${basePath(orgId)}/profile`, { method: 'PUT', body: sent })
      if (orgId !== loadedOrgId) return
      savedProfile.value = { ...updated }
      // Keep anything typed while the save was in progress
      if (JSON.stringify(profile.value) === sent) profile.value = { ...updated }
    } catch (e) {
      fail(e, 'Could not save the profile.')
    } finally {
      saving.value = false
    }
  }

  async function addDocument(file: File, category: string) {
    const orgId = readyOrgId()
    if (!orgId) return
    if (!ALLOWED_FILES.test(file.name)) return window.alert('Only PDF, DOC, DOCX, PNG and JPG files are accepted.')
    if (file.size > MAX_FILE_BYTES) return window.alert('The file must be 10 MB or smaller.')

    const body = new FormData()
    body.append('file', file)
    body.append('category', category)
    try {
      const created = await api<ComplianceDocument>(`${basePath(orgId)}/documents`, { method: 'POST', body })
      if (orgId === loadedOrgId) documents.value.unshift(toDocument(created))
    } catch (e) {
      fail(e, 'Could not upload the document.')
    }
  }

  async function removeDocument(id: string) {
    const orgId = readyOrgId()
    if (!orgId || !window.confirm('Remove this document?')) return
    try {
      await api<void>(`${basePath(orgId)}/documents/${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (orgId === loadedOrgId) documents.value = documents.value.filter(d => d.id !== id)
    } catch (e) {
      fail(e, 'Could not remove the document.')
    }
  }

  async function addSignatory(person: Pick<Signatory, 'name' | 'title' | 'email' | 'authority'>) {
    const orgId = readyOrgId()
    if (!orgId) return
    try {
      const created = await api<Signatory>(`${basePath(orgId)}/signatories`, {
        method: 'POST', body: JSON.stringify(person),
      })
      if (orgId === loadedOrgId) signatories.value.push(created)
    } catch (e) {
      fail(e, 'Could not add this person.')
    }
  }

  watch(() => orgStore.activeOrg?.id, fetchSettings, { immediate: true })

  return {
    profile, documents, signatories, loading, saving, error, isDirty, verifiedCount,
    fetchSettings, updateProfile, saveProfile, addDocument, removeDocument, addSignatory,
  }
})