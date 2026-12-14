import { describe, expect, it } from 'vitest'
import { TRADITION_SOURCE_CATALOG } from '../../src/data/traditionSourceCatalog'
import { isPublishableTraditionSource, sourcePublicationBlockers, type TraditionSourceRecord } from '../../src/domain/traditionSource'

const readySource: TraditionSourceRecord = {
  id: 'source-1',
  region: 'jawa',
  material: 'serat',
  title: 'Judul sumber yang dapat diperiksa',
  creatorOrCompiler: 'Penyusun tercatat',
  edition: 'Edisi 2',
  publisherOrArchive: 'Arsip Contoh',
  publicationYear: '2020',
  language: 'Jawa',
  locator: 'hlm. 12–13',
  sourceUrl: 'https://example.org/item/1',
  excerpt: 'Kutipan pendek dengan izin yang tercatat.',
  claimKind: 'traditional-interpretation',
  interpretationNote: 'Tafsir sumber, bukan prediksi yang terbukti.',
  rightsReview: 'approved',
  publicationState: 'approved',
  editorReviewer: 'editor-1',
  communityReviewer: 'reviewer-community-1',
  reviewedAt: '2026-01-15',
}

describe('publication gate for regional source materials', () => {
  it('keeps the live source catalog empty until real records are reviewed', () => {
    expect(TRADITION_SOURCE_CATALOG).toEqual([])
  })

  it('allows a record only after provenance, locator, rights, dual review, date, and publication state are present', () => {
    expect(sourcePublicationBlockers(readySource)).toEqual([])
    expect(isPublishableTraditionSource(readySource)).toBe(true)
  })

  it('blocks unsupported, unlicensed, or unreviewed material from appearing as published content', () => {
    const draft = { ...readySource, edition: '', locator: '', rightsReview: 'pending' as const, communityReviewer: '', publicationState: 'draft' as const }
    expect(sourcePublicationBlockers(draft)).toEqual(expect.arrayContaining([
      'missing-provenance', 'missing-locator', 'missing-rights-review', 'missing-reviewers', 'not-approved',
    ]))
    expect(isPublishableTraditionSource(draft)).toBe(false)
  })

  it('limits excerpts and rejects impossible review dates or unsafe links', () => {
    expect(sourcePublicationBlockers({ ...readySource, excerpt: 'x'.repeat(501) })).toContain('excerpt-too-long')
    expect(sourcePublicationBlockers({ ...readySource, reviewedAt: '2026-02-30' })).toContain('invalid-review-date')
    expect(sourcePublicationBlockers({ ...readySource, sourceUrl: 'javascript:alert(1)' })).toContain('invalid-source-url')
    expect(sourcePublicationBlockers({ ...readySource, interpretationNote: '' })).toContain('missing-interpretation-note')
  })
})
