export type AllocationKey =
    | 'cpu_hours' | 'gpu_hours'
    | 'active_vms' | 'databases' | 'storage_gb' | 'sagemaker_projects'

export interface AllocationDef {
    key: AllocationKey
    label: string
    unit: string
    kind: 'budget' | 'limit'
    hint: string
    step: number
    /** Permission the member needs for this allocation to be usable */
    requires?: string
}

export const allocationDefs: AllocationDef[] = [
    { key: 'cpu_hours', label: 'CPU hours', unit: 'h', kind: 'budget', step: 10,
      hint: 'vCPU-hours of VM time per month (vCPUs x hours running)', requires: 'ec2.vm.provision' },
    { key: 'gpu_hours', label: 'GPU hours', unit: 'h', kind: 'budget', step: 5,
      hint: 'GPU-hours per month, kept separate from CPU', requires: 'ec2.vm.gpu.provision' },
    { key: 'active_vms', label: 'Active VMs', unit: 'VMs', kind: 'limit', step: 1,
      hint: 'Virtual machines running at the same time', requires: 'ec2.vm.provision' },
    { key: 'databases', label: 'Databases', unit: '', kind: 'limit', step: 1,
      hint: 'Databases they can own at any time', requires: 'rds.database.provision' },
    { key: 'storage_gb', label: 'Storage', unit: 'GB', kind: 'limit', step: 10,
      hint: 'Total storage across buckets and databases' },
    { key: 'sagemaker_projects', label: 'AI & ML projects', unit: '', kind: 'limit', step: 1,
      hint: 'Pipeline projects they can own at any time', requires: 'sagemaker.project.provision' },
]