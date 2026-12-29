import type { BucketAccessLevel, StorageBucket } from '@/modules/org/types/storage'

export function formatGb(gb: number, digits = 1): string {
  if (!Number.isFinite(gb)) return '—'
  if (gb > 0 && gb < 1) return `${Math.round(gb * 1024)} MB`
  if (gb >= 1024) return `${(gb / 1024).toFixed(2)} TB`
  return `${gb.toFixed(digits)} GB`
}

export function usagePct(used: number, limit: number): number {
  if (!limit) return 0
  return Math.min((used / limit) * 100, 100)
}

export type UsageTone = 'ok' | 'warn' | 'critical'

export function usageTone(pct: number): UsageTone {
  if (pct >= 90) return 'critical'
  if (pct >= 75) return 'warn'
  return 'ok'
}

export const toneBar: Record<UsageTone, string> = {
  ok: 'bg-emerald-500',
  warn: 'bg-amber-500',
  critical: 'bg-red-600',
}
export const toneText: Record<UsageTone, string> = {
  ok: 'text-emerald-600',
  warn: 'text-amber-600',
  critical: 'text-red-600',
}
export const toneBadge: Record<UsageTone, string> = {
  ok: 'bg-emerald-50 text-emerald-700',
  warn: 'bg-amber-50 text-amber-700',
  critical: 'bg-red-50 text-red-700',
}

export const accessMeta: Record<
  BucketAccessLevel,
  { label: string; description: string; badge: string }
> = {
  private: {
    label: 'Private',
    description: 'Only you and authorized members of your organization can read this bucket.',
    badge: 'bg-green-50 text-green-700',
  },
  public: {
    label: 'Public',
    description: 'Objects can be read by anyone with the link. Do not store sensitive data here.',
    badge: 'bg-blue-50 text-blue-700',
  },
  restricted: {
    label: 'Restricted',
    description: 'Access is limited by policy to specific members or networks.',
    badge: 'bg-yellow-50 text-yellow-700',
  },
}

export function avgObjectSize(bucket: StorageBucket): string {
  if (!bucket.objectCount) return '—'
  const mb = (bucket.storageUsedGb * 1024) / bucket.objectCount
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(mb * 1024)} KB`
}

export function formatDate(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString()
}

export function relativeTime(iso?: string | null): string {
  if (!iso) return 'No activity yet'
  const diff = Date.now() - new Date(iso).getTime()
  if (Number.isNaN(diff)) return '—'
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const hrs = Math.floor(min / 60)
  if (hrs < 24) return `${hrs} h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days} d ago`
  return formatDate(iso)
}