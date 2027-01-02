import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import type { FacilityKey } from '../config/facility'
import { useOrgStore } from './orgStore'

export interface UsageRecord { date: string; memberId: string; service: string; value: number }
export interface TopResource { name: string; owner: string; service: string; share: number }
export interface IdleResource { name: string; owner: string; note: string }

interface UsageResponse {
    members: { id: string; name: string }[]
    records: Record<FacilityKey, UsageRecord[]>
    top: Record<FacilityKey, TopResource[]>
    idle: Record<FacilityKey, IdleResource[]>
}

/** Filled from the API. Reactive so the page picks up changes. */
export const usageMembers = reactive<{ id: string; name: string }[]>([])

/** Storage is a level (GB held on a day). Everything else is consumed per day. */
export const isLevel = (k: FacilityKey) => k === 'storage_gb'

export const dayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Covers every range on the page, including the comparison period */
const DAYS = 100

const API_URL = import.meta.env.VITE_API_URL ?? ''

async function api<T>(path: string): Promise<T> {
    // Change this if your app keeps the token somewhere else
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_URL}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.message ?? `Request failed (${res.status})`)
    }
    return res.json() as Promise<T>
}

const emptyByKey = <T>(): Record<FacilityKey, T[]> =>
    ({ cpu_hours: [], gpu_hours: [], storage_gb: [], lambda_hours: [], network_gb: [] })

export const useUsageStore = defineStore('orgUsage', () => {
    const orgStore = useOrgStore()

    const records = ref<Record<FacilityKey, UsageRecord[]> | null>(null)
    const top = ref(emptyByKey<TopResource>())
    const idle = ref(emptyByKey<IdleResource>())
    const loading = ref(false)
    const error = ref<string | null>(null)

    let latestRequest = 0
    let loadedOrgId: string | null = null

    function clear() {
        records.value = null
        top.value = emptyByKey<TopResource>()
        idle.value = emptyByKey<IdleResource>()
        usageMembers.splice(0)
        loadedOrgId = null
    }

    async function fetchUsage() {
        const requestId = ++latestRequest
        const orgId = orgStore.activeOrg?.id
        error.value = null

        // Never show one organization's usage under another's name
        if (orgId !== loadedOrgId) clear()
        if (!orgId) {
            loading.value = false
            return
        }

        loading.value = true
        try {
            const today = new Date()
            const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (DAYS - 1))
            const query = new URLSearchParams({
                from: dayKey(from),
                to: dayKey(today),
                tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
            })
            const data = await api<UsageResponse>(`/api/orgs/${encodeURIComponent(orgId)}/usage?${query}`)
            if (requestId !== latestRequest) return

            usageMembers.splice(0, usageMembers.length, ...data.members)
            top.value = data.top
            idle.value = data.idle
            records.value = data.records
            loadedOrgId = orgId
        } catch (e) {
            if (requestId !== latestRequest) return
            error.value = e instanceof Error ? e.message : 'Could not load usage.'
        } finally {
            if (requestId === latestRequest) loading.value = false
        }
    }

    return { records, loading, error, fetchUsage, top, idle }
})