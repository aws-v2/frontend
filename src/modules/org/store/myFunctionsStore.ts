
import { defineStore } from 'pinia'
import apiClient from '@/shared/api/apiClient'

export type FunctionStatus =
    | 'active'
    | 'inactive'
    | 'deploying'
    | 'updating'
    | 'failed'

export interface FunctionInstance {
    id: string
    organizationId: string
    name: string

    status: FunctionStatus

    runtime: string
    version: string
    handler: string

    memoryMb: number
    timeoutSeconds: number

    invocations30d: number
    lastInvokedAt: string | null

    createdByMe: boolean
    assignedToMe: boolean

    createdAt: string
    updatedAt: string | null
}

export interface FunctionSummary {
    total: number
    active: number
    inactive: number
    failed: number
    invocations30d: number
    runtimes: number
}

export interface FunctionCapabilities {
    canViewMetrics: boolean
}

export interface FunctionAllocation {
    key: string
    label: string
    used: number
    allocated: number
    unit: string
}

interface MyFunctionsResponse {
    functions: FunctionInstance[]
    summary: FunctionSummary
    allocations: FunctionAllocation[]
    capabilities: FunctionCapabilities
}

const emptySummary = (): FunctionSummary => ({
    total: 0,
    active: 0,
    inactive: 0,
    failed: 0,
    invocations30d: 0,
    runtimes: 0,
})

export const useMyFunctionsStore = defineStore('myFunctions', {
    state: () => ({
        functions: [] as FunctionInstance[],

        summary: emptySummary(),

        allocations: [] as FunctionAllocation[],

        capabilities: {
            canViewMetrics: false,
        } as FunctionCapabilities,

        loading: false,
        error: null as string | null,

        lastFetchedAt: null as string | null,
    }),

    getters: {
        activeFunctions: (state) =>
            state.functions.filter(fn => fn.status === 'active'),

        inactiveFunctions: (state) =>
            state.functions.filter(fn => fn.status === 'inactive'),

        failedFunctions: (state) =>
            state.functions.filter(fn => fn.status === 'failed'),

        runtimes: (state) =>
            [...new Set(state.functions.map(fn => fn.runtime))],

        totalInvocations: (state) =>
            state.summary.invocations30d,

        hasTransitional: (state) =>
            state.functions.some(fn =>
                ['deploying', 'updating'].includes(fn.status),
            ),
    },

    actions: {
        async fetchFunctions(organizationId: string, silent = false) {
            if (!silent) {
                this.loading = true
                this.error = null
            }

            try {
                const { data } = await apiClient.get<MyFunctionsResponse>(
                    `/org/${organizationId}/me/functions`,
                )

                this.functions = data.functions ?? []
                this.summary = data.summary ?? emptySummary()
                this.allocations = data.allocations ?? []

                this.capabilities = data.capabilities ?? {
                    canViewMetrics: false,
                }

                this.lastFetchedAt = new Date().toISOString()
                this.error = null
            } catch (error: any) {
                if (!silent) {
                    this.error =
                        error?.response?.data?.message ??
                        'Unable to load your functions. Please try again.'
                }
            } finally {
                if (!silent) {
                    this.loading = false
                }
            }
        },

        reset() {
            this.functions = []
            this.summary = emptySummary()
            this.allocations = []

            this.capabilities = {
                canViewMetrics: false,
            }

            this.loading = false
            this.error = null
            this.lastFetchedAt = null
        },
    },
})
