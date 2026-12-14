const ROOM_CONCEPTS = [
  { title: 'Belajar lintas generasi', description: 'Berbagi pertanyaan dan pengalaman belajar dengan konteks serta sumber yang bisa ditelusuri.' },
  { title: 'Cerita lokal dan ingatan', description: 'Mendengar kisah dengan persetujuan, atribusi, dan ruang untuk koreksi.' },
  { title: 'Refleksi bersama', description: 'Sesi sukarela untuk hening, refleksi, atau doa sesuai pilihan peserta—tanpa klaim terapi atau sinkronisasi biologis.' },
]

export default function CommunityRooms() {
  return (
    <section className="space-y-4 rounded-2xl border border-emerald-300/20 bg-emerald-950/25 p-4" aria-labelledby="community-rooms-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">Ruang Rukun · rancangan awal</p>
        <h3 id="community-rooms-title" className="mt-1 font-serif text-xl text-goldlight">Ruang kebersamaan</h3>
        <p className="mt-2 text-sm text-ivory/75">Konsep ruang komunitas, belum layanan chat aktif. Tidak ada pesan yang dapat dikirim atau dibaca lintas pengguna saat ini.</p>
      </header>
      <div className="grid gap-3 md:grid-cols-3">
        {ROOM_CONCEPTS.map(room => (
          <article key={room.title} className="rounded-xl border border-white/10 bg-black/25 p-3">
            <h4 className="font-semibold text-ivory">{room.title}</h4>
            <p className="mt-2 text-xs leading-relaxed text-ivory/70">{room.description}</p>
            <span className="mt-3 inline-block rounded-full border border-amber-200/25 px-2 py-1 text-[10px] text-amber-100">Belum tersedia</span>
          </article>
        ))}
      </div>
      <div className="rounded-xl border border-sky-300/20 bg-sky-950/25 p-3 text-xs text-sky-100/90">
        Tahap pertama yang direncanakan hanya ruang teks dengan keanggotaan sukarela, aturan komunitas, moderator, lapor/blokir, serta kontrol keluar dan hapus. Pesan pribadi, voice note, lampiran, panggilan suara, dan video belum aktif.
      </div>
      <p className="text-[11px] text-ivory/55">Sebelum ruang dibuka, autentikasi, kebijakan akses per anggota, moderasi/insiden, retensi, penghapusan, dan kesehatan layanan realtime harus diuji. Jangan gunakan ruang ini untuk keadaan darurat atau data sensitif.</p>
    </section>
  )
}
