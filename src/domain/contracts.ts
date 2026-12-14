// Shared domain contracts for Web/API/Android boundaries. Not a database schema.
export const VERIFICATION_STATUSES = ['DRAFT', 'SOURCE_IDENTIFIED', 'UNDER_REVIEW', 'VERIFIED', 'DISPUTED', 'SUPERSEDED', 'WITHDRAWN'] as const
export type VerificationStatus = typeof VERIFICATION_STATUSES[number]

export const EVIDENCE_GRADES = ['E0', 'E1', 'E2', 'E3', 'E4'] as const
export type EvidenceGrade = typeof EVIDENCE_GRADES[number]

export const DATE_TYPES = ['EXACT_DATE', 'YEAR', 'APPROXIMATE_YEAR', 'DATE_RANGE', 'MINIMUM_AGE', 'MAXIMUM_AGE', 'BEFORE_EVENT', 'AFTER_EVENT', 'PERIOD_ONLY', 'UNKNOWN'] as const
export type DateType = typeof DATE_TYPES[number]

export const SOURCE_TYPES = ['PRIMARY', 'SECONDARY', 'DATASET', 'TRADITIONAL_ORAL', 'OFFICIAL_CALENDAR', 'MEDIA', 'ARCHIVE', 'OTHER'] as const
export type SourceType = typeof SOURCE_TYPES[number]

export interface SourceMetadata {
  id: string
  title: string
  authors: string[]
  institution: string | null
  publisher: string | null
  publicationDate: string | null
  sourceType: SourceType
  language: string
  identifier: string | null
  url: string | null
  locator: string | null
  accessDate: string
  license: string
  attribution: string
  reliabilityNotes: string
  version: string
  verificationStatus: VerificationStatus
}

export interface ChronologyAssertion {
  id: string
  subjectType: string
  subjectId: string
  claimType: string
  dateType: DateType
  startValue: string | number | null
  endValue: string | number | null
  periodLabel: string | null
  unit: string
  calendarSystem: string | null
  datingMethodId: string | null
  uncertainty: string | null
  verificationStatus: VerificationStatus
  sourceIds: string[]
  interpretation: string
  version: string
}

export interface AgentClaim {
  id: string
  text: string
  claimType: string
  evidenceGrade: EvidenceGrade
  sourceIds: string[]
  uncertainty: string | null
}

export interface AgentSourceReference {
  sourceId: string
  locator: string | null
}

export interface AgentResult {
  taskId: string
  agentId: string
  agentVersion: string
  status: 'completed' | 'partial' | 'failed'
  answer: string
  claims: AgentClaim[]
  sources: AgentSourceReference[]
  assumptions: string[]
  limitations: string[]
  uncertainty: string[]
  conflicts: string[]
  recommendations: string[]
  errorCode: string | null
}

export interface ValidationIssue {
  path: string
  code: string
  message: string
}
export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; issues: ValidationIssue[] }
