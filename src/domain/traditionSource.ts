import type { MaterialPreference, RegionPreference } from './traditionPreferences'

export type SourcePublicationState = 'draft' | 'approved' | 'withdrawn'
export type SourceClaimKind = 'source-description' | 'traditional-interpretation' | 'historical-claim' | 'reflection'
export type RightsReviewState = 'pending' | 'approved' | 'rejected'

export interface TraditionSourceRecord {
  id: string
  region: RegionPreference
  material: MaterialPreference
  title: string
  creatorOrCompiler: string
  edition: string
  publisherOrArchive: string
  publicationYear: string
  language: string
  locator: string
  sourceUrl: string
  excerpt: string
  claimKind: SourceClaimKind
  interpretationNote: string
  rightsReview: RightsReviewState
  publicationState: SourcePublicationState
  editorReviewer: string
  communityReviewer: string
  reviewedAt: string
}

export type SourcePublicationBlocker =
  | 'missing-provenance'
  | 'missing-locator'
  | 'missing-rights-review'
  | 'missing-reviewers'
  | 'invalid-review-date'
  | 'invalid-source-url'
  | 'missing-interpretation-note'
  | 'excerpt-too-long'
  | 'not-approved'

const requiredProvenance: (keyof Pick<TraditionSourceRecord, 'id' | 'title' | 'creatorOrCompiler' | 'edition' | 'publisherOrArchive' | 'publicationYear' | 'language'>)[] = [
  'id', 'title', 'creatorOrCompiler', 'edition', 'publisherOrArchive', 'publicationYear', 'language',
]

export function sourcePublicationBlockers(record: TraditionSourceRecord): SourcePublicationBlocker[] {
  const blockers = new Set<SourcePublicationBlocker>()
  if (requiredProvenance.some(key => !record[key].trim())) blockers.add('missing-provenance')
  if (!record.locator.trim()) blockers.add('missing-locator')
  if (record.rightsReview !== 'approved') blockers.add('missing-rights-review')
  if (!record.editorReviewer.trim() || !record.communityReviewer.trim()) blockers.add('missing-reviewers')
  const reviewDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(record.reviewedAt)
  if (reviewDateMatch) {
    const [, year, month, day] = reviewDateMatch.map(Number)
    const parsed = new Date(Date.UTC(year, month - 1, day))
    if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) blockers.add('invalid-review-date')
  } else {
    blockers.add('invalid-review-date')
  }
  if (record.sourceUrl.trim()) {
    try {
      if (new URL(record.sourceUrl).protocol !== 'https:') blockers.add('invalid-source-url')
    } catch {
      blockers.add('invalid-source-url')
    }
  }
  if (record.claimKind === 'traditional-interpretation' && !record.interpretationNote.trim()) blockers.add('missing-interpretation-note')
  if (record.excerpt.trim().length > 500) blockers.add('excerpt-too-long')
  if (record.publicationState !== 'approved') blockers.add('not-approved')
  return [...blockers]
}

export function isPublishableTraditionSource(record: TraditionSourceRecord): boolean {
  return sourcePublicationBlockers(record).length === 0
}
