export type FacilityKey = 'cpu_hours' | 'gpu_hours' | 'storage_gb' | 'lambda_hours' | 'network_gb'

export interface FacilityDef {
    key: FacilityKey
    label: string
    unit: string
    hint: string
    presets: number[]
}

export const facilityDefs: FacilityDef[] = [
    { key: 'cpu_hours', label: 'CPU hours', unit: 'h', hint: 'vCPU-hours of VM time per month', presets: [500, 1000, 5000] },
    { key: 'gpu_hours', label: 'GPU hours', unit: 'h', hint: 'GPU-hours per month', presets: [50, 100, 500] },
    { key: 'storage_gb', label: 'Storage', unit: 'GB', hint: 'Bucket and database storage', presets: [100, 500, 1000] },
    { key: 'lambda_hours', label: 'Lambda compute', unit: 'h', hint: 'Function execution time per month', presets: [50, 100, 250] },
    { key: 'network_gb', label: 'Network', unit: 'GB', hint: 'Outbound data transfer per month', presets: [100, 500, 1000] },
]

export const facilityDef = (k: FacilityKey) => facilityDefs.find(d => d.key === k)!
export const fmtQty = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 })