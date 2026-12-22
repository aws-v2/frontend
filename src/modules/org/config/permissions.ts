export interface PermissionDef {
    id: string
    label: string
    description: string
    /** Costly or destructive: needs an explicit confirmation when granted */
    highImpact?: boolean
}

export interface PermissionGroup {
    service: string
    label: string
    permissions: PermissionDef[]
}

export const permissionGroups: PermissionGroup[] = [
    {
        service: 'ec2', label: 'Compute (EC2)', permissions: [
            { id: 'ec2.vm.provision', label: 'Provision VMs', description: 'Create standard virtual machines' },
            { id: 'ec2.vm.gpu.provision', label: 'Provision GPU VMs', description: 'Create GPU-enabled virtual machines', highImpact: true },
            { id: 'ec2.vm.start', label: 'Start VMs', description: 'Start stopped virtual machines' },
            { id: 'ec2.vm.stop', label: 'Stop VMs', description: 'Stop running virtual machines' },
            { id: 'ec2.vm.delete', label: 'Delete VMs', description: 'Permanently delete virtual machines', highImpact: true },
        ],
    },
    {
        service: 'rds', label: 'Databases (RDS)', permissions: [
            { id: 'rds.database.provision', label: 'Provision databases', description: 'Create new databases' },
            { id: 'rds.database.connect', label: 'Connect to databases', description: 'Connect to databases they have been granted' },
            { id: 'rds.database.admin', label: 'Administer databases', description: 'Perform administrative database operations', highImpact: true },
            { id: 'rds.database.credentials.manage', label: 'Manage credentials', description: 'Create and rotate database credentials', highImpact: true },
        ],
    },
    {
        service: 's3', label: 'Storage (S3)', permissions: [
            { id: 's3.bucket.provision', label: 'Create buckets', description: 'Create storage buckets' },
            { id: 's3.bucket.delete', label: 'Delete buckets', description: 'Permanently delete buckets and their contents', highImpact: true },
        ],
    },
    {
        service: 'lambda', label: 'Functions (Lambda)', permissions: [
            { id: 'lambda.function.deploy', label: 'Deploy functions', description: 'Create and update functions' },
            { id: 'lambda.function.invoke', label: 'Invoke functions', description: 'Invoke deployed functions' },
        ],
    },
    {
        service: 'sagemaker', label: 'AI & ML (SageMaker)', permissions: [
            { id: 'sagemaker.project.provision', label: 'Create ML projects', description: 'Create pipeline projects' },
        ],
    },
    {
        service: 'organization', label: 'Organization', permissions: [
            { id: 'organization.member.invite', label: 'Invite members', description: 'Invite people into the organization' },
            { id: 'organization.permission.grant', label: 'Grant permissions', description: 'Delegate administrative powers to others', highImpact: true },
        ],
    },
]

export const highImpactIds = new Set(
    permissionGroups.flatMap(g => g.permissions).filter(p => p.highImpact).map(p => p.id)
)

export const permissionLabel = (id: string) =>
    permissionGroups.flatMap(g => g.permissions).find(p => p.id === id)?.label ?? id

/** Templates only fill in the toggles. They are never a security boundary. */
export const permissionTemplates = [
    {
        key: 'backend', label: 'Backend Developer',
        permissions: ['ec2.vm.provision', 'ec2.vm.start', 'ec2.vm.stop', 's3.bucket.provision',
            'rds.database.connect', 'lambda.function.deploy', 'lambda.function.invoke'],
    },
    {
        key: 'infra', label: 'Infrastructure Engineer',
        permissions: ['ec2.vm.provision', 'ec2.vm.start', 'ec2.vm.stop', 'ec2.vm.delete',
            's3.bucket.provision', 'rds.database.provision', 'rds.database.connect'],
    },
    {
        key: 'dba', label: 'Database Administrator',
        permissions: ['rds.database.provision', 'rds.database.connect', 'rds.database.admin', 'rds.database.credentials.manage'],
    },
    {
        key: 'ai', label: 'AI Engineer',
        permissions: ['ec2.vm.provision', 'ec2.vm.gpu.provision', 'ec2.vm.start', 'ec2.vm.stop',
            'sagemaker.project.provision', 's3.bucket.provision'],
    },
]