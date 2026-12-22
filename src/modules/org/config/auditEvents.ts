export const auditCategories = [
  'All events', 'Compute (EC2)', 'Databases (RDS)', 'Storage (S3)',
  'Functions (Lambda)', 'AI & ML', 'People & access', 'Finance', 'Organization'
] as const

export type AuditCategory = typeof auditCategories[number]
export type AuditSeverity = 'info' | 'warning' | 'critical' | 'success'

export interface AuditEventDefinition {
  label: string
  category: AuditCategory
  severity: AuditSeverity
}

export const auditEventDefinitions: Record<string, AuditEventDefinition> = {
  'ec2.vm.requested': { label: 'VM provisioning requested', category: 'Compute (EC2)', severity: 'info' },
  'ec2.vm.provisioned': { label: 'VM provisioned', category: 'Compute (EC2)', severity: 'success' },
  'ec2.vm.started': { label: 'VM started', category: 'Compute (EC2)', severity: 'info' },
  'ec2.vm.stopped': { label: 'VM stopped', category: 'Compute (EC2)', severity: 'info' },
  'ec2.vm.crashed': { label: 'VM crashed', category: 'Compute (EC2)', severity: 'critical' },
  'rds.database.provisioned': { label: 'Database provisioned', category: 'Databases (RDS)', severity: 'success' },
  'rds.database.crashed': { label: 'Database became unavailable', category: 'Databases (RDS)', severity: 'critical' },
  's3.bucket.created': { label: 'Bucket created', category: 'Storage (S3)', severity: 'success' },
  's3.bucket.deleted': { label: 'Bucket deleted', category: 'Storage (S3)', severity: 'warning' },
  'lambda.function.deployed': { label: 'Function deployed', category: 'Functions (Lambda)', severity: 'success' },
  'sagemaker.project.created': { label: 'AI/ML project created', category: 'AI & ML', severity: 'success' },
  'iam.permission.granted': { label: 'Permission granted', category: 'People & access', severity: 'warning' },
  'iam.permission.revoked': { label: 'Permission revoked', category: 'People & access', severity: 'warning' },
  'member.invited': { label: 'Member invited', category: 'People & access', severity: 'info' },
  'billing.facility.updated': { label: 'Credit facility updated', category: 'Finance', severity: 'warning' },
  'organization.profile.updated': { label: 'Organization profile updated', category: 'Organization', severity: 'info' },
}
