import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface OrganizationProfile {
  legalName: string
  tradingName: string
  registrationNumber: string
  country: string
  county: string
  website: string
  email: string
  phone: string
  address: string
  description: string
  businessStage: string
  industry: string
  goToMarketStrategy: string
}

export interface OrganizationDocument {
  id: string
  name: string
  category: string
  fileName: string
  uploadedAt: string
  status: 'Verified' | 'Pending review' | 'Rejected' | 'Missing'
}

export interface Signatory {
  id: string
  name: string
  title: string
  email: string
  authority: string
  status: 'Approved' | 'Pending'
}

export const useOrganizationSettingsStore = defineStore('org-settings', () => {
  const profile = ref<OrganizationProfile>({
    legalName: 'Next Gen Gaming Limited',
    tradingName: 'Next Gen Gaming',
    registrationNumber: 'PVT-2025-001234',
    country: 'Kenya',
    county: 'Nairobi',
    website: 'https://nextgengaming.example',
    email: 'admin@nextgengaming.example',
    phone: '+254 700 000 000',
    address: 'Nairobi, Kenya',
    description: 'A technology venture developing online gaming and game infrastructure products.',
    businessStage: 'Early stage',
    industry: 'Gaming technology',
    goToMarketStrategy: 'Develop an initial product, validate demand with early users, then expand through partnerships.',
  })

  const documents = ref<OrganizationDocument[]>([
    { id: 'doc-01', name: 'Certificate of incorporation', category: 'Company registration', fileName: 'certificate-of-incorporation.pdf', uploadedAt: '2026-11-20', status: 'Verified' },
    { id: 'doc-02', name: 'Company KRA PIN certificate', category: 'Tax', fileName: 'kra-pin.pdf', uploadedAt: '2026-11-21', status: 'Pending review' },
    { id: 'doc-03', name: 'Go-to-market strategy', category: 'Business plan', fileName: 'go-to-market-strategy.pdf', uploadedAt: '2026-12-01', status: 'Pending review' },
  ])

  const signatories = ref<Signatory[]>([
    { id: 'sig-01', name: 'John Kamau', title: 'Founder / Director', email: 'john@nextgengaming.example', authority: 'Contracts and infrastructure facilities', status: 'Approved' },
    { id: 'sig-02', name: 'Grace Njeri', title: 'Director', email: 'grace@nextgengaming.example', authority: 'Company documents', status: 'Pending' },
  ])

  const isDirty = ref(false)
  const documentCount = computed(() => documents.value.length)
  const verifiedCount = computed(() => documents.value.filter(doc => doc.status === 'Verified').length)

  function updateProfile<K extends keyof OrganizationProfile>(key: K, value: OrganizationProfile[K]) {
    profile.value[key] = value
    isDirty.value = true
  }

  function saveProfile() {
    // Replace this mock action with your organization API request.
    isDirty.value = false
  }

  function addDocument(file: File, category: string) {
    documents.value.unshift({
      id: `doc-${Date.now()}`,
      name: category,
      category,
      fileName: file.name,
      uploadedAt: new Date().toISOString().slice(0, 10),
      status: 'Pending review',
    })
  }

  function removeDocument(id: string) {
    documents.value = documents.value.filter(doc => doc.id !== id)
  }

  function addSignatory(input: Omit<Signatory, 'id' | 'status'>) {
    signatories.value.push({ ...input, id: `sig-${Date.now()}`, status: 'Pending' })
  }

  return {
    profile, documents, signatories, isDirty, documentCount, verifiedCount,
    updateProfile, saveProfile, addDocument, removeDocument, addSignatory,
  }
})
