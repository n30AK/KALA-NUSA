import { useState } from 'react'

type RoomActivity = 'cerita' | 'refleksi'

const REFLECTION_PROMPTS = [
  'Pengalaman apa yang ingin saya ingat dan mengapa?',
  'Hal baik apa yang saya terima dari orang lain hari ini?',
  'Apa satu langkah kecil yang bisa menjaga hubungan baik?',
]

interface CommunityRoomsProps {
  onOpenLibrary: () => void
}

export default function CommunityRooms({ onOpenLibrary }: CommunityRoomsProps) {
  const [activity, setActivity] = useState<RoomActivity | null>(null)
  const [story, setStory] = useState('')
  const [storyContext, setStoryContext] = useState('')
  const [storyAttribution, setStoryAttribution] = useState('')
  const [storyPermission, setStoryPermission] = useState(false)
  const [reflection, setReflection] = useState('')
  const [prompt, setPrompt] = useState(REFLECTION_PROMPTS[0])
  const [notice, setNotice] = useState('')

  const copyText = async (value: string, kind: string) => {
    if (!value.trim()) {
      setNotice('Tulis catatan terlebih dahulu.')
      return
    }
    try {
      await navigator.clipboard.writeText(value.trim())
      setNotice(`${kind} disalin. Catatan tidak dikirim ke siapa pun.`)
    } catch {
      setNotice('Penyalinan otomatis tidak tersedia di peramban ini. Pilih dan salin teks secara manual.')
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-emerald-300/20 bg-emerald-950/25 p-4" aria-labelledby="community-rooms-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">Ruang Rukun · kegiatan belajar</p>
        <h3 id="community-rooms-title" className="mt-1 font-serif text-xl text-goldlight">Belajar dan berbagi dengan bijak</h3>
        <p className="mt-2 text-sm text-ivory/75">Pilih pertanyaan untuk dijelajahi, atau buat catatan cerita dan refleksi. Aktivitas di bawah berlangsung di perangkat ini; belum ada pengiriman atau percakapan lintas pengguna.</p>
      </header>

      <div className="grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-black/25 p-3">
          <h4 className="font-semibold text-ivory">Belajar lintas generasi</h4>
          <p className="mt-2 text-xs leading-relaxed text-ivory/70">Jelajahi pertanyaan tentang budaya, sejarah, lingkungan, dan kehidupan bersama beserta rujukannya.</p>
          <button type="button" onClick={onOpenLibrary} className="mt-3 rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-obsidian">Buka perpustakaan topik →</button>
        </article>
        <article className={`rounded-xl border p-3 ${activity === 'cerita' ? 'border-gold bg-gold/5' : 'border-white/10 bg-black/25'}`}>
          <h4 className="font-semibold text-ivory">Cerita lokal dan ingatan</h4>
          <p className="mt-2 text-xs leading-relaxed text-ivory/70">Susun kisah dengan konteks dan atribusi. Minta izin sebelum menyalin cerita milik orang lain.</p>
          <button type="button" onClick={() => { setActivity(activity === 'cerita' ? null : 'cerita'); setNotice('') }} className="mt-3 rounded-lg border border-white/20 px-3 py-2 text-xs text-ivory">{activity === 'cerita' ? 'Tutup catatan' : 'Tulis catatan cerita'}</button>
        </article>
        <article className={`rounded-xl border p-3 ${activity === 'refleksi' ? 'border-gold bg-gold/5' : 'border-white/10 bg-black/25'}`}>
          <h4 className="font-semibold text-ivory">Refleksi bersama</h4>
          <p className="mt-2 text-xs leading-relaxed text-ivory/70">Gunakan pertanyaan pemandu untuk refleksi pribadi atau percakapan yang Anda fasilitasi sendiri.</p>
          <button type="button" onClick={() => { setActivity(activity === 'refleksi' ? null : 'refleksi'); setNotice('') }} className="mt-3 rounded-lg border border-white/20 px-3 py-2 text-xs text-ivory">Mulai refleksi</button>
        </article>
      </div>

      {activity === 'cerita' && (
        <div className="space-y-3 rounded-xl border border-gold/20 bg-black/25 p-3">
          <h4 className="font-semibold text-goldlight">Catatan cerita lokal</h4>
          <label className="block text-xs text-ivory/75">Konteks atau wilayah (opsional)
            <input value={storyContext} onChange={event => setStoryContext(event.target.value.slice(0, 120))} maxLength={120} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" placeholder="Contoh: nama tempat atau konteks cerita" />
          </label>
          <label className="block text-xs text-ivory/75">Sumber atau atribusi (opsional)
            <input value={storyAttribution} onChange={event => setStoryAttribution(event.target.value.slice(0, 240))} maxLength={240} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" placeholder="Nama/komunitas (dengan izin), judul, atau rujukan" />
          </label>
          <label className="block text-xs text-ivory/75">Kisah yang ingin dicatat
            <textarea value={story} onChange={event => setStory(event.target.value.slice(0, 2000))} maxLength={2000} rows={5} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" placeholder="Catat dengan kata-kata Anda sendiri. Bedakan pengalaman pribadi, cerita yang didengar, dan hal yang dapat dirujuk…" />
          </label>
          <label className="flex items-start gap-2 text-xs text-ivory/75"><input type="checkbox" checked={storyPermission} onChange={event => setStoryPermission(event.target.checked)} className="mt-0.5 accent-amber-400" /><span>Saya menyusun kisah ini sendiri atau sudah mendapat izin untuk menyalinnya.</span></label>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] text-ivory/55">{story.length}/2.000 · hanya sementara di layar</span>
            <button type="button" disabled={!storyPermission} onClick={() => void copyText([storyContext.trim(), storyAttribution.trim() && `Sumber/atribusi: ${storyAttribution.trim()}`, story.trim()].filter(Boolean).join('\n\n'), 'Catatan')} className="rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-obsidian disabled:opacity-40">Salin catatan</button>
          </div>
        </div>
      )}

      {activity === 'refleksi' && (
        <div className="space-y-3 rounded-xl border border-gold/20 bg-black/25 p-3">
          <h4 className="font-semibold text-goldlight">Ruang refleksi pribadi</h4>
          <label className="block text-xs text-ivory/75">Pertanyaan pemandu
            <select value={prompt} onChange={event => setPrompt(event.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm">
              {REFLECTION_PROMPTS.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <p className="rounded-lg bg-indigo-950/50 p-3 text-sm text-indigo-100">{prompt}</p>
          <label className="block text-xs text-ivory/75">Catatan refleksi (opsional)
            <textarea value={reflection} onChange={event => setReflection(event.target.value.slice(0, 2000))} maxLength={2000} rows={4} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm" placeholder="Tulis hanya hal yang nyaman Anda catat…" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] text-ivory/55">Tidak disimpan setelah halaman ditutup.</span>
            <button type="button" onClick={() => void copyText(`${prompt}\n\n${reflection}`, 'Refleksi')} className="rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-obsidian">Salin refleksi</button>
          </div>
        </div>
      )}

      {notice && <p role="status" aria-live="polite" className="rounded-lg border border-sky-300/20 bg-sky-950/25 p-2 text-xs text-sky-100">{notice}</p>}
      <p className="rounded-xl border border-amber-300/20 bg-amber-950/20 p-3 text-[11px] text-amber-100/80">Catatan tidak diunggah atau disimpan aplikasi. Hindari data sensitif dan pastikan izin serta atribusi sebelum membagikan cerita di luar aplikasi. Belum tersedia chat, akun komunitas, moderasi, maupun ruang lintas pengguna; jangan gunakan untuk keadaan darurat.</p>
    </section>
  )
}
