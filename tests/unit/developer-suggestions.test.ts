import { describe, expect, it } from 'vitest'
import { formatSuggestionForExport, validateSuggestion, type DeveloperSuggestionDraft } from '../../src/lib/developerSuggestions'

describe('developer suggestion drafts', () => {
  it('requires an allowed category and a bounded message', () => {
    expect(validateSuggestion('product', '  Add text rooms  ')).toEqual({
      ok: true,
      value: { category: 'product', message: 'Add text rooms' },
    })
    expect(validateSuggestion('unknown', 'This is a long enough suggestion')).toEqual({ ok: false, reason: 'invalid-category' })
    expect(validateSuggestion('product', 'short')).toEqual({ ok: false, reason: 'message-too-short' })
    expect(validateSuggestion('product', 'x'.repeat(1001))).toEqual({ ok: false, reason: 'message-too-long' })
  })

  it('exports only the suggestion draft fields, not chat/profile/audio data', () => {
    const draft: DeveloperSuggestionDraft = {
      id: 'draft-id',
      category: 'safety',
      message: 'Add block and report controls.',
      createdAt: '2026-01-02T03:04:05.000Z',
    }
    expect(formatSuggestionForExport(draft)).toContain('Kategori: safety')
    expect(formatSuggestionForExport(draft)).toContain(draft.message)
    expect(formatSuggestionForExport(draft)).not.toContain('chat')
    expect(formatSuggestionForExport(draft)).not.toContain('profil')
  })
})
