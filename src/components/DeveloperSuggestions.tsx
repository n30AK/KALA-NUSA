import { useMemo, useState } from 'react'
import { formatSuggestionForExport, validateSuggestion, type DeveloperSuggestionDraft, type SuggestionCategory } from '../lib/developerSuggestions'

const STORAGE_KEY = 'kn-developer-suggestion-drafts'
const CATEGORY_LABELS: Record<SuggestionCategory, string> = {
  product: 'Fitur / produk',
  accessibility: 'Aksesibilitas',
  safety: 'Keselamatan / moderasi',
  sources: 'Sumber / literasi',
  other: 'Lainnya',
}

function readDrafts(): DeveloperSuggestionDraft[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((item): item is DeveloperSuggestionDraft =>
      item && typeof item === 'object' && typeof item.id === 'string' && typeof item.category === 'string' && typeof item.message === 'string' && typeof item.createdAt === 'string',
    ).slice(0, 20)
  } catch {
    return []
  }
}

export default function DeveloperSuggestions() {
  const [category, setCategory] = useState<SuggestionCategory>('product')
  const [message, setMessage] = useState('')
  const [drafts, setDrafts] = useState<DeveloperSuggestionDraft[]>(readDrafts)
  const [notice, setNotice] = useState('')
  const remaining = useMemo(() => Math.max(0, 1000 - message.trim().length), [message])

  const saveDraft = () => {
    const result = validateSuggestion(category, message)
    if (!result.ok) {
      setNotice(result.reason === 'message-too-short' ? 'Tulis setidaknya 10 karakter.' : 'Saran terlalu panjang atau kategorinya tidak valid.')
      return
    }
    const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const next = [{ id, ...result.value, createdAt: new Date().toISOString() }, ...drafts].slice(0, 20)
    setDrafts(next)
    let saved = false
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); saved = true } catch {}
    setMessage('')
    setNotice(saved ? 'Draf tersimpan hanya di perangkat ini; belum dikirim ke pengembang.' : 'Draf hanya tersedia sementara di layar; penyimpanan lokal gagal.')
  }

  const copyDraft = async (draft: DeveloperSuggestionDraft) => {
    try {
      await navigator.clipboard.writeText(formatSuggestionForExport(draft))
      setNotice('Saran disalin. Anda dapat mengirimkannya melalui kanal resmi setelah tersedia.')
    } catch {
      setNotice('Tidak dapat menyalin otomatis di perangkat ini. Draf tetap tersimpan lokal.')
    }
  }

  const removeDraft = (id: string) => {
    const next = drafts.filter(draft => draft.id !== id)
    setDrafts(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setNotice('Draf dihapus dari perangkat ini.')
    } catch {
      setNotice('Draf dihapus dari tampilan sementara, tetapi penyimpanan lokal gagal diperbarui.')
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-sky-300/20 bg-sky-950/20 p-4" aria-labelledby="developer-suggestions-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">Masukan pengguna</p>
        <h3 id="developer-suggestions-title" className="mt-1 font-serif text-xl text-goldlight">Saran untuk pengembang</h3>
        <p className="mt-2 text-sm text-ivory/75">Saran belum dapat dikirim ke pengembang. Saran tersimpan hanya di perangkat ini dan tidak menyertakan chat, audio, profil, atau tanggal lahir.</p>
      </header>
      <div className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-3">
        <label className="block text-xs text-ivory/75">Kategori
          <select value={category} onChange={event => setCategory(event.target.value as SuggestionCategory)} className="mt-1 block w-full rounded-lg border border-white/20 bg-obsidian px-3 py-2 text-sm text-ivory">
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="block text-xs text-ivory/75">Saran (maksimal 1.000 karakter)
          <textarea value={message} onChange={event => setMessage(event.target.value.slice(0, 1000))} maxLength={1000} rows={4} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" placeholder="Jelaskan masalah atau usulan tanpa memasukkan data sensitif…" />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-ivory/50">Sisa {remaining} karakter</span>
          <button type="button" onClick={saveDraft} className="rounded-lg bg-gold px-3 py-2 text-xs font-bold text-obsidian">Simpan draf di perangkat</button>
        </div>
        {notice && <p role="status" aria-live="polite" className="text-xs text-emerald-100">{notice}</p>}
      </div>
      {drafts.length > 0 && <div className="space-y-2">
        <h4 className="text-sm font-semibold text-ivory">Draf lokal ({drafts.length}/20)</h4>
        {drafts.map(draft => <article key={draft.id} className="rounded-xl border border-white/10 bg-black/25 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ivory/55"><span>{CATEGORY_LABELS[draft.category] ?? 'Lainnya'}</span><time dateTime={draft.createdAt}>{new Date(draft.createdAt).toLocaleString('id-ID')}</time></div>
          <p className="mt-2 whitespace-pre-wrap text-sm text-ivory">{draft.message}</p>
          <div className="mt-2 flex gap-3 text-xs"><button type="button" onClick={() => void copyDraft(draft)} className="text-sky-200 underline">Salin</button><button type="button" onClick={() => removeDraft(draft.id)} className="text-rose-200 underline">Hapus</button></div>
        </article>)}
      </div>}
    </section>
  )
}
