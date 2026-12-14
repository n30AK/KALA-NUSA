const CONTRIBUTION_IDEAS = [
  {
    title: 'Berbagi pengetahuan',
    description: 'Kelak, komunitas dapat saling berbagi catatan, pertanyaan, dan pengalaman dengan menghormati konteks serta sumber.',
  },
  {
    title: 'Menerima dengan rasa terima kasih',
    description: 'Gunakan materi dengan bijak, beri atribusi bila diperlukan, dan sampaikan koreksi dengan santun.',
  },
  {
    title: 'Membantu pengembangan',
    description: 'Saat ini Anda dapat menulis saran di tab Saran. Draf hanya tersimpan di perangkat dan belum terkirim kepada pengembang.',
  },
]

export default function LungTinampi() {
  return (
    <section className="space-y-4 rounded-2xl border border-emerald-300/25 bg-emerald-950/25 p-4" aria-labelledby="lung-tinampi-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">Saling berbagi · saling menerima</p>
        <h3 id="lung-tinampi-title" className="mt-1 font-serif text-2xl text-goldlight">Lung Tinampi</h3>
        <p className="mt-2 text-sm leading-relaxed text-ivory/80">Ruang nilai untuk memberi, menerima, dan mengucap terima kasih—tanpa kewajiban dan tanpa mengukur kebaikan dengan uang.</p>
      </header>

      <p className="rounded-xl border border-white/10 bg-black/25 p-3 text-xs leading-relaxed text-ivory/70">
        KALA NUSA memakai nama ini untuk menyampaikan semangat saling berbagi. Ini adalah pemaknaan editorial aplikasi, bukan klaim bahwa “Lung Tinampi” merupakan peribahasa baku atau memiliki satu makna yang berlaku bagi semua penutur Jawa.
      </p>

      <div className="grid gap-3 md:grid-cols-3">
        {CONTRIBUTION_IDEAS.map(item => (
          <article key={item.title} className="rounded-xl border border-white/10 bg-black/25 p-3">
            <h4 className="font-semibold text-ivory">{item.title}</h4>
            <p className="mt-2 text-xs leading-relaxed text-ivory/70">{item.description}</p>
          </article>
        ))}
      </div>

      <div className="rounded-xl border border-sky-300/20 bg-sky-950/25 p-3 text-xs leading-relaxed text-sky-100/90">
        <strong>Belum ada pembayaran.</strong> Halaman ini tidak meminta donasi atau transfer, tidak menampilkan rekening/QRIS/tautan pembayaran, dan tidak menjanjikan imbalan. Chat komunitas lintas pengguna juga belum aktif.
      </div>
    </section>
  )
}
