import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type OrganizationStatus = 'ACTIVE' | 'PENDING_REVIEW' | 'SUSPENDED' | 'RESTRICTED'
export type ApplicationStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'INFO_REQUESTED'
  | 'APPROVED'
  | 'REJECTED'
export type ComputeRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'
export type RequestPriority = 'NORMAL' | 'HIGH' | 'URGENT'

export interface OrganizationRecord {
  id: string
  name: string
  slug: string
  industry: string
  country: string
  primaryContactName: string
  primaryContactEmail: string
  status: OrganizationStatus
  memberCount: number
  tier: 'Startup Credit' | 'Growth' | 'Enterprise'
  createdAt: string
  lastActivityAt: string
  facility: {
    totalCreditUsd: number
    usedCreditUsd: number
    cpuLimit: number
    cpuUsed: number
    memoryGbLimit: number
    memoryGbUsed: number
    storageTbLimit: number
    storageTbUsed: number
    gpuLimit: number
    gpuUsed: number
    expiresAt: string
  }
  activeWorkloads: {
    vms: number
    databases: number
    buckets: number
    functions: number
    aiJobs: number
  }
  pendingRequestsCount: number
}

export interface ApplicationDocument {
  id: string
  name: string
  type: string
  sizeKb: number
  verified: boolean
}

export interface ComplianceCheck {
  key: string
  label: string
  status: 'PASSED' | 'PENDING' | 'FAILED'
  note?: string
}

export interface ReviewerNote {
  id: string
  author: string
  action: string
  note: string
  createdAt: string
}

export interface BusinessApplicationRecord {
  id: string
  companyName: string
  registrationNumber: string
  industry: string
  website: string
  country: string
  applicantName: string
  applicantEmail: string
  applicantRole: string
  submittedAt: string
  status: ApplicationStatus
  requestedCreditUsd: number
  requestedResources: {
    vcpu: number
    memoryGb: number
    storageTb: number
    gpuCount: number
  }
  useCaseSummary: string
  expectedMonthlyWorkload: string
  documents: ApplicationDocument[]
  complianceChecks: ComplianceCheck[]
  reviewerNotes: ReviewerNote[]
}

export interface ComputeRequestRecord {
  id: string
  organizationId: string
  organizationName: string
  requestedBy: string
  requestedByEmail: string
  submittedAt: string
  priority: RequestPriority
  status: ComputeRequestStatus
  category:
    | 'VM_EXPANSION'
    | 'GPU_ALLOCATION'
    | 'DATABASE_UPGRADE'
    | 'STORAGE_QUOTA'
    | 'CLUSTER_NODE'
  title: string
  justification: string
  requested: {
    vcpu: number
    memoryGb: number
    storageGb: number
    gpuCount: number
    gpuModel?: string
  }
  currentAllocation: {
    vcpu: number
    memoryGb: number
    storageGb: number
    gpuCount: number
  }
  estimatedMonthlyImpactUsd: number
  targetRegion: string
  reviewNote?: string
  reviewedBy?: string
  reviewedAt?: string
}

// Clearly labeled mock preview data.
const mockOrganizations: OrganizationRecord[] = [
  {
    id: 'org-001',
    name: 'NextGen Gaming',
    slug: 'nextgen-gaming',
    industry: 'Interactive Gaming',
    country: 'Kenya',
    primaryContactName: 'Mary Wanjiku',
    primaryContactEmail: 'mary@example.com',
    status: 'ACTIVE',
    memberCount: 14,
    tier: 'Growth',
    createdAt: '2026-02-12T09:20:00Z',
    lastActivityAt: '2026-12-23T01:40:00Z',
    facility: {
      totalCreditUsd: 25000,
      usedCreditUsd: 16400,
      cpuLimit: 128,
      cpuUsed: 84,
      memoryGbLimit: 512,
      memoryGbUsed: 320,
      storageTbLimit: 10,
      storageTbUsed: 6.2,
      gpuLimit: 2,
      gpuUsed: 1,
      expiresAt: '2027-06-30T23:59:59Z',
    },
    activeWorkloads: { vms: 28, databases: 6, buckets: 14, functions: 18, aiJobs: 2 },
    pendingRequestsCount: 1,
  },
  {
    id: 'org-002',
    name: 'Cloud Analytics Ltd',
    slug: 'cloud-analytics',
    industry: 'Data & BI',
    country: 'Kenya',
    primaryContactName: 'James Kariuki',
    primaryContactEmail: 'james@cloudanalytics.example',
    status: 'ACTIVE',
    memberCount: 9,
    tier: 'Startup Credit',
    createdAt: '2026-05-04T11:10:00Z',
    lastActivityAt: '2026-12-22T20:15:00Z',
    facility: {
      totalCreditUsd: 12000,
      usedCreditUsd: 9800,
      cpuLimit: 64,
      cpuUsed: 52,
      memoryGbLimit: 256,
      memoryGbUsed: 204,
      storageTbLimit: 8,
      storageTbUsed: 5.8,
      gpuLimit: 0,
      gpuUsed: 0,
      expiresAt: '2027-05-04T23:59:59Z',
    },
    activeWorkloads: { vms: 16, databases: 4, buckets: 9, functions: 12, aiJobs: 0 },
    pendingRequestsCount: 1,
  },
  {
    id: 'org-003',
    name: 'PayGrid Kenya',
    slug: 'paygrid-ke',
    industry: 'FinTech',
    country: 'Kenya',
    primaryContactName: 'Grace Muthoni',
    primaryContactEmail: 'grace@paygrid.example',
    status: 'ACTIVE',
    memberCount: 22,
    tier: 'Enterprise',
    createdAt: '2026-01-19T08:00:00Z',
    lastActivityAt: '2026-12-23T02:05:00Z',
    facility: {
      totalCreditUsd: 60000,
      usedCreditUsd: 38200,
      cpuLimit: 256,
      cpuUsed: 162,
      memoryGbLimit: 1024,
      memoryGbUsed: 640,
      storageTbLimit: 20,
      storageTbUsed: 12.1,
      gpuLimit: 2,
      gpuUsed: 0,
      expiresAt: '2027-12-31T23:59:59Z',
    },
    activeWorkloads: { vms: 42, databases: 11, buckets: 24, functions: 21, aiJobs: 1 },
    pendingRequestsCount: 1,
  },
  {
    id: 'org-004',
    name: 'Savannah AI Labs',
    slug: 'savannah-ai',
    industry: 'AI & Research',
    country: 'Rwanda',
    primaryContactName: 'Daniel Nkurunziza',
    primaryContactEmail: 'daniel@savannahai.example',
    status: 'ACTIVE',
    memberCount: 7,
    tier: 'Startup Credit',
    createdAt: '2026-09-21T13:45:00Z',
    lastActivityAt: '2026-12-23T02:10:00Z',
    facility: {
      totalCreditUsd: 30000,
      usedCreditUsd: 21900,
      cpuLimit: 96,
      cpuUsed: 64,
      memoryGbLimit: 384,
      memoryGbUsed: 256,
      storageTbLimit: 12,
      storageTbUsed: 8.4,
      gpuLimit: 4,
      gpuUsed: 4,
      expiresAt: '2027-09-21T23:59:59Z',
    },
    activeWorkloads: { vms: 8, databases: 2, buckets: 11, functions: 3, aiJobs: 6 },
    pendingRequestsCount: 1,
  },
  {
    id: 'org-005',
    name: 'AgriTech Solutions',
    slug: 'agritech-solutions',
    industry: 'Agriculture',
    country: 'Uganda',
    primaryContactName: 'Sarah Okello',
    primaryContactEmail: 'sarah@agritech.example',
    status: 'RESTRICTED',
    memberCount: 6,
    tier: 'Startup Credit',
    createdAt: '2026-07-09T10:00:00Z',
    lastActivityAt: '2026-12-18T14:22:00Z',
    facility: {
      totalCreditUsd: 8000,
      usedCreditUsd: 7850,
      cpuLimit: 32,
      cpuUsed: 30,
      memoryGbLimit: 128,
      memoryGbUsed: 112,
      storageTbLimit: 4,
      storageTbUsed: 3.1,
      gpuLimit: 2,
      gpuUsed: 1,
      expiresAt: '2027-01-09T23:59:59Z',
    },
    activeWorkloads: { vms: 7, databases: 2, buckets: 6, functions: 4, aiJobs: 2 },
    pendingRequestsCount: 0,
  },
  {
    id: 'org-006',
    name: 'EastAfrica Logistics',
    slug: 'ea-logistics',
    industry: 'Logistics',
    country: 'Tanzania',
    primaryContactName: 'Hassan Mwinyi',
    primaryContactEmail: 'hassan@ealogistics.example',
    status: 'PENDING_REVIEW',
    memberCount: 4,
    tier: 'Startup Credit',
    createdAt: '2026-12-18T15:00:00Z',
    lastActivityAt: '2026-12-21T09:10:00Z',
    facility: {
      totalCreditUsd: 0,
      usedCreditUsd: 0,
      cpuLimit: 0,
      cpuUsed: 0,
      memoryGbLimit: 0,
      memoryGbUsed: 0,
      storageTbLimit: 0,
      storageTbUsed: 0,
      gpuLimit: 0,
      gpuUsed: 0,
      expiresAt: '2027-12-18T23:59:59Z',
    },
    activeWorkloads: { vms: 0, databases: 0, buckets: 0, functions: 0, aiJobs: 0 },
    pendingRequestsCount: 0,
  },
]

const mockApplications: BusinessApplicationRecord[] = [
  {
    id: 'APP-2026-041',
    companyName: 'RiftValley HealthTech',
    registrationNumber: 'PVT-KE-884120',
    industry: 'Healthcare',
    website: 'https://riftvalleyhealth.example',
    country: 'Kenya',
    applicantName: 'Dr. Mercy Chebet',
    applicantEmail: 'mercy@riftvalleyhealth.example',
    applicantRole: 'CTO & Co-Founder',
    submittedAt: '2026-12-21T10:30:00Z',
    status: 'PENDING',
    requestedCreditUsd: 15000,
    requestedResources: { vcpu: 48, memoryGb: 192, storageTb: 5, gpuCount: 1 },
    useCaseSummary:
      'Hospital records platform and medical imaging triage service serving 18 regional clinics across Kenya.',
    expectedMonthlyWorkload: '10 web/API VMs, 2 PostgreSQL clusters, 1 GPU inference node.',
    documents: [
      { id: 'doc-1', name: 'Certificate_of_Incorporation.pdf', type: 'Registration', sizeKb: 482, verified: true },
      { id: 'doc-2', name: 'Tax_Compliance_2026.pdf', type: 'Tax', sizeKb: 215, verified: false },
      { id: 'doc-3', name: 'Architecture_Overview.pdf', type: 'Technical', sizeKb: 1240, verified: false },
    ],
    complianceChecks: [
      { key: 'entity', label: 'Business registration verified', status: 'PASSED' },
      { key: 'domain', label: 'Corporate email domain matched', status: 'PASSED' },
      { key: 'tax', label: 'Tax compliance certificate', status: 'PENDING' },
      { key: 'aup', label: 'Acceptable use & security review', status: 'PENDING' },
    ],
    reviewerNotes: [],
  },
  {
    id: 'APP-2026-039',
    companyName: 'EastAfrica Logistics',
    registrationNumber: 'TZ-2026-55901',
    industry: 'Logistics & Supply Chain',
    website: 'https://ealogistics.example',
    country: 'Tanzania',
    applicantName: 'Hassan Mwinyi',
    applicantEmail: 'hassan@ealogistics.example',
    applicantRole: 'VP Engineering',
    submittedAt: '2026-12-18T15:00:00Z',
    status: 'UNDER_REVIEW',
    requestedCreditUsd: 20000,
    requestedResources: { vcpu: 64, memoryGb: 256, storageTb: 8, gpuCount: 0 },
    useCaseSummary:
      'Fleet telemetry ingestion, route optimization backend and customer shipment tracking portal.',
    expectedMonthlyWorkload: '14 VMs, 3 managed databases, 4 TB telemetry object storage.',
    documents: [
      { id: 'doc-4', name: 'BRELA_Registration.pdf', type: 'Registration', sizeKb: 610, verified: true },
      { id: 'doc-5', name: 'Director_ID_Packet.pdf', type: 'Identity', sizeKb: 920, verified: true },
    ],
    complianceChecks: [
      { key: 'entity', label: 'Business registration verified', status: 'PASSED' },
      { key: 'domain', label: 'Corporate email domain matched', status: 'PASSED' },
      { key: 'tax', label: 'Tax compliance certificate', status: 'PASSED' },
      { key: 'aup', label: 'Acceptable use & security review', status: 'PENDING', note: 'Awaiting traffic spike estimate.' },
    ],
    reviewerNotes: [
      {
        id: 'rn-1',
        author: 'John Kamau (mock)',
        action: 'Started review',
        note: 'Initial KYB documents verified. Reviewing 8 TB storage projection against af-south-1 pool.',
        createdAt: '2026-12-19T09:15:00Z',
      },
    ],
  },
  {
    id: 'APP-2026-036',
    companyName: 'KiliPay Microfinance',
    registrationNumber: 'KE-CPR-319204',
    industry: 'FinTech',
    website: 'https://kilipay.example',
    country: 'Kenya',
    applicantName: 'Brian Ochieng',
    applicantEmail: 'brian@kilipay.example',
    applicantRole: 'Head of Infrastructure',
    submittedAt: '2026-12-14T11:20:00Z',
    status: 'INFO_REQUESTED',
    requestedCreditUsd: 35000,
    requestedResources: { vcpu: 96, memoryGb: 384, storageTb: 10, gpuCount: 0 },
    useCaseSummary:
      'Core lending ledger and mobile wallet settlement workloads requiring high availability.',
    expectedMonthlyWorkload: '24 VMs across two zones, HA RDS PostgreSQL clusters.',
    documents: [
      { id: 'doc-6', name: 'CR12_Company_Extract.pdf', type: 'Registration', sizeKb: 380, verified: true },
    ],
    complianceChecks: [
      { key: 'entity', label: 'Business registration verified', status: 'PASSED' },
      { key: 'domain', label: 'Corporate email domain matched', status: 'PASSED' },
      { key: 'tax', label: 'Tax compliance certificate', status: 'FAILED', note: 'Uploaded certificate expired Oct 2026.' },
      { key: 'aup', label: 'Acceptable use & security review', status: 'PENDING' },
    ],
    reviewerNotes: [
      {
        id: 'rn-2',
        author: 'John Kamau (mock)',
        action: 'Requested information',
        note: 'Requested updated 2026 tax compliance certificate and disaster recovery plan.',
        createdAt: '2026-12-16T14:00:00Z',
      },
    ],
  },
  {
    id: 'APP-2026-031',
    companyName: 'Savannah AI Labs',
    registrationNumber: 'RW-1190442',
    industry: 'AI & Research',
    website: 'https://savannahai.example',
    country: 'Rwanda',
    applicantName: 'Daniel Nkurunziza',
    applicantEmail: 'daniel@savannahai.example',
    applicantRole: 'Founder',
    submittedAt: '2026-09-10T08:00:00Z',
    status: 'APPROVED',
    requestedCreditUsd: 30000,
    requestedResources: { vcpu: 96, memoryGb: 384, storageTb: 12, gpuCount: 4 },
    useCaseSummary: 'Low-resource East African language model fine-tuning and inference APIs.',
    expectedMonthlyWorkload: 'Continuous training runs on A100 nodes plus serving endpoints.',
    documents: [
      { id: 'doc-7', name: 'RDB_Certificate.pdf', type: 'Registration', sizeKb: 510, verified: true },
      { id: 'doc-8', name: 'Technical_Allocation_Plan.pdf', type: 'Technical', sizeKb: 845, verified: true },
    ],
    complianceChecks: [
      { key: 'entity', label: 'Business registration verified', status: 'PASSED' },
      { key: 'domain', label: 'Corporate email domain matched', status: 'PASSED' },
      { key: 'tax', label: 'Tax compliance certificate', status: 'PASSED' },
      { key: 'aup', label: 'Acceptable use & security review', status: 'PASSED' },
    ],
    reviewerNotes: [
      {
        id: 'rn-3',
        author: 'John Kamau (mock)',
        action: 'Approved',
        note: 'Approved for $30k startup credit facility with 4 GPU allocation.',
        createdAt: '2026-09-21T13:30:00Z',
      },
    ],
  },
  {
    id: 'APP-2026-028',
    companyName: 'QuickMine Compute',
    registrationNumber: 'UNVERIFIED-009',
    industry: 'Other',
    website: 'https://quickmine.example',
    country: 'Unknown',
    applicantName: 'Alex Carter',
    applicantEmail: 'alex@gmail.example',
    applicantRole: 'Owner',
    submittedAt: '2026-12-08T19:45:00Z',
    status: 'REJECTED',
    requestedCreditUsd: 50000,
    requestedResources: { vcpu: 128, memoryGb: 512, storageTb: 2, gpuCount: 8 },
    useCaseSummary: 'High-throughput continuous GPU compute cluster with unspecified workload.',
    expectedMonthlyWorkload: '24/7 max GPU utilization.',
    documents: [],
    complianceChecks: [
      { key: 'entity', label: 'Business registration verified', status: 'FAILED', note: 'No incorporation docs provided.' },
      { key: 'domain', label: 'Corporate email domain matched', status: 'FAILED', note: 'Free webmail address used.' },
      { key: 'tax', label: 'Tax compliance certificate', status: 'FAILED' },
      { key: 'aup', label: 'Acceptable use & security review', status: 'FAILED', note: 'Did not disclose workload purpose.' },
    ],
    reviewerNotes: [
      {
        id: 'rn-4',
        author: 'John Kamau (mock)',
        action: 'Rejected',
        note: 'Rejected due to missing KYB documentation and prohibited unspecified GPU workload.',
        createdAt: '2026-12-09T10:20:00Z',
      },
    ],
  },
]

const mockComputeRequests: ComputeRequestRecord[] = [
  {
    id: 'REQ-5012',
    organizationId: 'org-004',
    organizationName: 'Savannah AI Labs',
    requestedBy: 'Daniel Nkurunziza',
    requestedByEmail: 'daniel@savannahai.example',
    submittedAt: '2026-12-22T14:20:00Z',
    priority: 'URGENT',
    status: 'PENDING',
    category: 'GPU_ALLOCATION',
    title: 'Add 2× NVIDIA A100 GPUs for v3 evaluation run',
    justification:
      'Current 4/4 GPU allocation is saturated. Need 2 additional A100 GPUs for a 10-day benchmark and safety evaluation window.',
    requested: { vcpu: 32, memoryGb: 192, storageGb: 1000, gpuCount: 2, gpuModel: 'NVIDIA A100 80GB' },
    currentAllocation: { vcpu: 96, memoryGb: 384, storageGb: 12000, gpuCount: 4 },
    estimatedMonthlyImpactUsd: 3400,
    targetRegion: 'af-south-1',
  },
  {
    id: 'REQ-5011',
    organizationId: 'org-001',
    organizationName: 'NextGen Gaming',
    requestedBy: 'Mary Wanjiku',
    requestedByEmail: 'mary@example.com',
    submittedAt: '2026-12-21T16:40:00Z',
    priority: 'HIGH',
    status: 'PENDING',
    category: 'VM_EXPANSION',
    title: 'Seasonal traffic burst: +48 vCPU / +192 GB RAM',
    justification:
      'Holiday tournament launch projected to double concurrent player sessions between Dec 26 and Jan 10.',
    requested: { vcpu: 48, memoryGb: 192, storageGb: 2000, gpuCount: 0 },
    currentAllocation: { vcpu: 128, memoryGb: 512, storageGb: 10000, gpuCount: 2 },
    estimatedMonthlyImpactUsd: 1650,
    targetRegion: 'af-south-1',
  },
  {
    id: 'REQ-5010',
    organizationId: 'org-002',
    organizationName: 'Cloud Analytics Ltd',
    requestedBy: 'James Kariuki',
    requestedByEmail: 'james@cloudanalytics.example',
    submittedAt: '2026-12-20T09:05:00Z',
    priority: 'NORMAL',
    status: 'PENDING',
    category: 'STORAGE_QUOTA',
    title: 'Increase S3 object storage quota by 4 TB',
    justification: 'Historical warehouse partitions approaching 75% of current 8 TB facility limit.',
    requested: { vcpu: 0, memoryGb: 0, storageGb: 4096, gpuCount: 0 },
    currentAllocation: { vcpu: 64, memoryGb: 256, storageGb: 8000, gpuCount: 0 },
    estimatedMonthlyImpactUsd: 240,
    targetRegion: 'af-south-1',
  },
  {
    id: 'REQ-5009',
    organizationId: 'org-003',
    organizationName: 'PayGrid Kenya',
    requestedBy: 'Grace Muthoni',
    requestedByEmail: 'grace@paygrid.example',
    submittedAt: '2026-12-19T12:30:00Z',
    priority: 'HIGH',
    status: 'PENDING',
    category: 'DATABASE_UPGRADE',
    title: 'Add read replica node for settlement reporting',
    justification: 'Isolate heavy end-of-day reconciliation queries from primary transactional PostgreSQL cluster.',
    requested: { vcpu: 16, memoryGb: 64, storageGb: 1500, gpuCount: 0 },
    currentAllocation: { vcpu: 256, memoryGb: 1024, storageGb: 20000, gpuCount: 2 },
    estimatedMonthlyImpactUsd: 920,
    targetRegion: 'af-south-1',
  },
  {
    id: 'REQ-5005',
    organizationId: 'org-001',
    organizationName: 'NextGen Gaming',
    requestedBy: 'Peter Mwangi',
    requestedByEmail: 'peter@example.com',
    submittedAt: '2026-12-10T11:00:00Z',
    priority: 'NORMAL',
    status: 'APPROVED',
    category: 'VM_EXPANSION',
    title: 'Staging CI runner expansion (+16 vCPU)',
    justification: 'Reduce game asset build queue times during sprint release.',
    requested: { vcpu: 16, memoryGb: 32, storageGb: 500, gpuCount: 0 },
    currentAllocation: { vcpu: 112, memoryGb: 480, storageGb: 9500, gpuCount: 2 },
    estimatedMonthlyImpactUsd: 380,
    targetRegion: 'af-south-1',
    reviewNote: 'Approved within existing facility headroom.',
    reviewedBy: 'john@serwin.cloud',
    reviewedAt: '2026-12-11T08:45:00Z',
  },
  {
    id: 'REQ-5002',
    organizationId: 'org-005',
    organizationName: 'AgriTech Solutions',
    requestedBy: 'Sarah Okello',
    requestedByEmail: 'sarah@agritech.example',
    submittedAt: '2026-12-06T15:20:00Z',
    priority: 'NORMAL',
    status: 'CHANGES_REQUESTED',
    category: 'GPU_ALLOCATION',
    title: 'Additional GPU instance for crop disease training',
    justification: 'Retrain segmentation model with Q4 satellite imagery.',
    requested: { vcpu: 16, memoryGb: 64, storageGb: 1000, gpuCount: 2, gpuModel: 'NVIDIA A100 80GB' },
    currentAllocation: { vcpu: 32, memoryGb: 128, storageGb: 4000, gpuCount: 2 },
    estimatedMonthlyImpactUsd: 2600,
    targetRegion: 'af-south-1',
    reviewNote: 'Current credit facility is 98% utilized. Submit facility top-up justification first.',
    reviewedBy: 'john@serwin.cloud',
    reviewedAt: '2026-12-07T10:10:00Z',
  },
]

export const useOrganizationAdminStore = defineStore('admin-organizations', () => {
  const backendConnected = ref(false)
  const organizations = ref<OrganizationRecord[]>([])
  const applications = ref<BusinessApplicationRecord[]>([])
  const computeRequests = ref<ComputeRequestRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const orgStats = computed(() => ({
    total: organizations.value.length,
    active: organizations.value.filter((o) => o.status === 'ACTIVE').length,
    pendingReview: organizations.value.filter((o) => o.status === 'PENDING_REVIEW').length,
    restrictedOrSuspended: organizations.value.filter(
      (o) => o.status === 'RESTRICTED' || o.status === 'SUSPENDED'
    ).length,
    activeFacilities: organizations.value.filter((o) => o.facility.totalCreditUsd > 0).length,
    totalCreditUsd: organizations.value.reduce((s, o) => s + o.facility.totalCreditUsd, 0),
    usedCreditUsd: organizations.value.reduce((s, o) => s + o.facility.usedCreditUsd, 0),
    totalMembers: organizations.value.reduce((s, o) => s + o.memberCount, 0),
  }))

  const applicationStats = computed(() => ({
    total: applications.value.length,
    pending: applications.value.filter(
      (a) => a.status === 'PENDING' || a.status === 'UNDER_REVIEW'
    ).length,
    infoRequested: applications.value.filter((a) => a.status === 'INFO_REQUESTED').length,
    approved: applications.value.filter((a) => a.status === 'APPROVED').length,
    rejected: applications.value.filter((a) => a.status === 'REJECTED').length,
  }))

  const computeRequestStats = computed(() => ({
    total: computeRequests.value.length,
    pending: computeRequests.value.filter((r) => r.status === 'PENDING').length,
    urgent: computeRequests.value.filter((r) => r.status === 'PENDING' && r.priority === 'URGENT')
      .length,
    approved: computeRequests.value.filter((r) => r.status === 'APPROVED').length,
    changesOrRejected: computeRequests.value.filter(
      (r) => r.status === 'CHANGES_REQUESTED' || r.status === 'REJECTED'
    ).length,
    pendingVcpu: computeRequests.value
      .filter((r) => r.status === 'PENDING')
      .reduce((s, r) => s + r.requested.vcpu, 0),
    pendingGpu: computeRequests.value
      .filter((r) => r.status === 'PENDING')
      .reduce((s, r) => s + r.requested.gpuCount, 0),
  }))

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      // TODO: Replace with live backend endpoints:
      // GET /api/v1/admin/organizations
      // GET /api/v1/admin/organizations/applications
      // GET /api/v1/admin/organizations/compute-requests
      await new Promise((resolve) => setTimeout(resolve, 150))
      organizations.value = structuredClone(mockOrganizations)
      applications.value = structuredClone(mockApplications)
      computeRequests.value = structuredClone(mockComputeRequests)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to load organization data.'
    } finally {
      loading.value = false
    }
  }

  function updateApplicationStatusLocal(
    applicationId: string,
    status: ApplicationStatus,
    note: string
  ) {
    const app = applications.value.find((a) => a.id === applicationId)
    if (!app) return
    // TODO: Persist via PATCH /api/v1/admin/organizations/applications/{applicationId}/decision
    app.status = status
    app.reviewerNotes.unshift({
      id: `rn-${Date.now()}`,
      author: 'System Admin (local preview)',
      action: status.replace('_', ' '),
      note: note.trim() || `Status updated to ${status} (preview state only — not persisted).`,
      createdAt: new Date().toISOString(),
    })
  }

  function toggleComplianceCheckLocal(
    applicationId: string,
    checkKey: string,
    nextStatus: ComplianceCheck['status']
  ) {
    const app = applications.value.find((a) => a.id === applicationId)
    const check = app?.complianceChecks.find((c) => c.key === checkKey)
    if (!check) return
    check.status = nextStatus
  }

  function updateComputeRequestStatusLocal(
    requestId: string,
    status: ComputeRequestStatus,
    note: string
  ) {
    const req = computeRequests.value.find((r) => r.id === requestId)
    if (!req) return
    // TODO: Persist via PATCH /api/v1/admin/organizations/compute-requests/{requestId}/decision
    req.status = status
    req.reviewNote = note.trim() || `Marked ${status} in local preview only.`
    req.reviewedBy = 'System Admin (local preview)'
    req.reviewedAt = new Date().toISOString()
  }

  return {
    backendConnected,
    organizations,
    applications,
    computeRequests,
    loading,
    error,
    orgStats,
    applicationStats,
    computeRequestStats,
    fetchAll,
    updateApplicationStatusLocal,
    toggleComplianceCheckLocal,
    updateComputeRequestStatusLocal,
  }
})
