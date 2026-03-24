// --- Data Contract Types (JSDoc) ---
/**
 * @typedef {'critical'|'high'|'medium'|'low'} Severity
 * @typedef {'open'|'in_progress'|'resolved'|'accepted'} FindingStatus
 * @typedef {'urgent'|'high'|'medium'|'low'} ActionPriority
 * @typedef {'low'|'medium'|'high'} EffortLevel
 */

/**
 * @typedef {Object} VulnCounts
 * @property {number} critical
 * @property {number} high
 * @property {number} medium
 * @property {number} low
 */

/**
 * @typedef {Object} ComplianceScore
 * @property {number} score        - 0–100
 * @property {'A'|'B'|'C'|'D'|'F'} grade
 * @property {'up'|'down'|'stable'} trend
 * @property {number} trendDelta   - points changed since last period
 * @property {string} lastUpdated  - ISO timestamp
 * @property {string} framework    - e.g. "SOC 2 Type II"
 * @property {number} previousScore
 */

/**
 * @typedef {Object} Finding
 * @property {string} id
 * @property {string} title
 * @property {Severity} severity
 * @property {string} category
 * @property {FindingStatus} status
 * @property {string} discoveredAt - ISO timestamp
 * @property {string} affectedResource
 * @property {string} description
 */

/**
 * @typedef {Object} SecuritySummary
 * @property {VulnCounts} openVulnerabilities
 * @property {number} patchCompliance   - 0–100 percentage
 * @property {string} lastScanAt        - ISO timestamp
 * @property {number} threatIndicators
 * @property {number} assetsMonitored
 */

/**
 * @typedef {Object} RecommendedAction
 * @property {string} id
 * @property {string} title
 * @property {ActionPriority} priority
 * @property {string} impact
 * @property {EffortLevel} effort
 * @property {string} category
 * @property {string} [dueDate]
 * @property {boolean} overdue
 */

/**
 * @typedef {Object} DashboardData
 * @property {ComplianceScore} complianceScore
 * @property {Finding[]} findings
 * @property {SecuritySummary} securitySummary
 * @property {RecommendedAction[]} recommendedActions
 * @property {{ name: string, id: string }} organization
 */

// ─── Mock Payload ──────────────────────────────────────────────────────────────

export const MOCK_DATA = {
  organization: {
    name: 'Meridian Health Systems',
    id: 'ORG-00412',
  },

  complianceScore: {
    score: 74,
    grade: 'C',
    trend: 'up',
    trendDelta: 6,
    previousScore: 68,
    lastUpdated: '2026-03-24T08:15:00Z',
    framework: 'SOC 2 Type II',
  },

  securitySummary: {
    openVulnerabilities: {
      critical: 3,
      high: 11,
      medium: 28,
      low: 47,
    },
    patchCompliance: 81,
    lastScanAt: '2026-03-24T06:00:00Z',
    threatIndicators: 2,
    assetsMonitored: 214,
  },

  findings: [
    {
      id: 'FND-2024-0891',
      title: 'MFA not enforced on privileged accounts',
      severity: 'critical',
      category: 'Access Control',
      status: 'open',
      discoveredAt: '2026-03-22T14:30:00Z',
      affectedResource: 'IAM / Admin Role Group',
      description: 'Seven administrator accounts lack MFA enrollment. Violates CC6.1 control requirement.',
    },
    {
      id: 'FND-2024-0887',
      title: 'Encryption at rest disabled on backup storage',
      severity: 'critical',
      category: 'Data Protection',
      status: 'in_progress',
      discoveredAt: '2026-03-20T09:10:00Z',
      affectedResource: 'S3 Bucket: mhs-db-backups-prod',
      description: 'Production database backup bucket does not have SSE-KMS enabled.',
    },
    {
      id: 'FND-2024-0876',
      title: 'Outdated TLS version (1.1) on public API gateway',
      severity: 'high',
      category: 'Network Security',
      status: 'open',
      discoveredAt: '2026-03-19T11:45:00Z',
      affectedResource: 'API Gateway: api.meridian.internal',
      description: 'TLS 1.1 remains enabled. Minimum required version is 1.2 per policy.',
    },
    {
      id: 'FND-2024-0864',
      title: 'Excessive IAM permissions on service account',
      severity: 'high',
      category: 'Access Control',
      status: 'open',
      discoveredAt: '2026-03-17T16:20:00Z',
      affectedResource: 'svc-data-pipeline@meridian.iam',
      description: 'Service account holds AdministratorAccess policy. Principle of least privilege violated.',
    },
    {
      id: 'FND-2024-0858',
      title: 'Security group allows unrestricted SSH (0.0.0.0/0)',
      severity: 'high',
      category: 'Network Security',
      status: 'in_progress',
      discoveredAt: '2026-03-16T08:05:00Z',
      affectedResource: 'EC2 SG: sg-0a3f2c18 (prod-bastion)',
      description: 'Inbound SSH port 22 open to the internet on production security group.',
    },
    {
      id: 'FND-2024-0843',
      title: 'CloudTrail logging disabled in us-west-2',
      severity: 'medium',
      category: 'Audit & Logging',
      status: 'open',
      discoveredAt: '2026-03-14T13:00:00Z',
      affectedResource: 'AWS Account: 442891037240',
      description: 'CloudTrail is not enabled in the us-west-2 region. Audit trail gap exists.',
    },
    {
      id: 'FND-2024-0831',
      title: 'Password policy does not meet complexity requirements',
      severity: 'medium',
      category: 'Access Control',
      status: 'resolved',
      discoveredAt: '2026-03-10T10:30:00Z',
      affectedResource: 'Active Directory / Password Policy',
      description: 'Minimum length set to 8; policy requires 12. Uppercase and symbol requirements missing.',
    },
    {
      id: 'FND-2024-0819',
      title: 'Public S3 bucket with sensitive data exposure',
      severity: 'critical',
      category: 'Data Protection',
      status: 'open',
      discoveredAt: '2026-03-08T17:45:00Z',
      affectedResource: 'S3 Bucket: mhs-patient-exports-2024',
      description: 'Bucket ACL set to public-read. Contains exported HL7 patient records.',
    },
    {
      id: 'FND-2024-0807',
      title: 'Unused access keys older than 90 days',
      severity: 'low',
      category: 'Credential Hygiene',
      status: 'open',
      discoveredAt: '2026-03-05T09:00:00Z',
      affectedResource: 'IAM Users: 14 accounts affected',
      description: 'Fourteen IAM users have access keys that have not been rotated in over 90 days.',
    },
    {
      id: 'FND-2024-0795',
      title: 'Missing vulnerability scan coverage on dev subnet',
      severity: 'low',
      category: 'Vulnerability Management',
      status: 'accepted',
      discoveredAt: '2026-03-01T14:00:00Z',
      affectedResource: 'Subnet: 10.10.20.0/24 (dev)',
      description: 'Development subnet excluded from weekly vulnerability scan schedule.',
    },
  ],

  recommendedActions: [
    {
      id: 'ACT-001',
      title: 'Enforce MFA on all administrator accounts immediately',
      priority: 'urgent',
      impact: 'Closes 1 critical finding; reduces privileged access risk by ~60%',
      effort: 'low',
      category: 'Access Control',
      dueDate: '2026-03-26T00:00:00Z',
      overdue: false,
    },
    {
      id: 'ACT-002',
      title: 'Remove public ACL from mhs-patient-exports-2024 S3 bucket',
      priority: 'urgent',
      impact: 'Eliminates PHI exposure risk and closes 1 critical finding',
      effort: 'low',
      category: 'Data Protection',
      dueDate: '2026-03-25T00:00:00Z',
      overdue: true,
    },
    {
      id: 'ACT-003',
      title: 'Enable SSE-KMS on production backup bucket',
      priority: 'high',
      impact: 'Closes 1 critical finding; satisfies CC9.2 encryption requirement',
      effort: 'medium',
      category: 'Data Protection',
      dueDate: '2026-03-31T00:00:00Z',
      overdue: false,
    },
    {
      id: 'ACT-004',
      title: 'Restrict service account IAM permissions to least privilege',
      priority: 'high',
      impact: 'Reduces blast radius of credential compromise',
      effort: 'medium',
      category: 'Access Control',
      dueDate: '2026-04-07T00:00:00Z',
      overdue: false,
    },
    {
      id: 'ACT-005',
      title: 'Enable CloudTrail in all active AWS regions',
      priority: 'medium',
      impact: 'Restores full audit trail coverage; required for SOC 2 CC7.2',
      effort: 'low',
      category: 'Audit & Logging',
      dueDate: '2026-04-14T00:00:00Z',
      overdue: false,
    },
    {
      id: 'ACT-006',
      title: 'Disable TLS 1.1 and enforce TLS 1.2+ on API gateway',
      priority: 'medium',
      impact: 'Closes 1 high finding; protects data in transit',
      effort: 'low',
      category: 'Network Security',
      dueDate: '2026-04-10T00:00:00Z',
      overdue: false,
    },
  ],
}

// Hook has been moved to src/hooks/useDashboardData.js
