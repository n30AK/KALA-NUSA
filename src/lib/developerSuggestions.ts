export type SuggestionCategory = 'product' | 'accessibility' | 'safety' | 'sources' | 'other'

export interface DeveloperSuggestionDraft {
  id: string
  category: SuggestionCategory
  message: string
  createdAt: string
}

const CATEGORIES: SuggestionCategory[] = ['product', 'accessibility', 'safety', 'sources', 'other']

export function validateSuggestion(category: unknown, message: unknown): { ok: true; value: { category: SuggestionCategory; message: string } } | { ok: false; reason: 'invalid-category' | 'message-too-short' | 'message-too-long' } {
  if (typeof category !== 'string' || !CATEGORIES.includes(category as SuggestionCategory)) return { ok: false, reason: 'invalid-category' }
  if (typeof message !== 'string' || message.trim().length < 10) return { ok: false, reason: 'message-too-short' }
  if (message.trim().length > 1000) return { ok: false, reason: 'message-too-long' }
  return { ok: true, value: { category: category as SuggestionCategory, message: message.trim() } }
}

export function formatSuggestionForExport(draft: DeveloperSuggestionDraft): string {
  return `Saran KALA NUSA\nKategori: ${draft.category}\nTanggal: ${draft.createdAt}\n\n${draft.message}`
}
