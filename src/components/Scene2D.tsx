import type { ZoneId } from './Scene3D'
import { publicUrl } from '../lib/publicUrl'

const ZONES: { id: ZoneId; nama: string; ikon: string; gambar: string }[] = [
  { id: 'gerbang', nama: 'Gerbang Peradaban', ikon: '🏛️', gambar: publicUrl('assets/gerbang.jpg') },
  { id: 'kalender', nama: 'Kalender 2027', ikon: '📅', gambar: publicUrl('assets/observatorium.jpg') },
  { id: 'perpustakaan', nama: 'Perpustakaan Leluhur', ikon: '📜', gambar: publicUrl('assets/perpustakaan.jpg') },
  { id: 'observatorium', nama: 'Observatorium Sangkala', ikon: '🔭', gambar: publicUrl('assets/observatorium.jpg') },
  { id: 'ai', nama: 'Ruang AI Companion', ikon: '✨', gambar: publicUrl('assets/ai-companion.jpg') },
  { id: 'pusat', nama: 'Pusat Kendali Kehidupan', ikon: '🧭', gambar: publicUrl('assets/pusat-kendali.jpg') },
]
export default function Scene2D({ onZone }: { onZone: (z: ZoneId) => void }) {
  return <div className="grid h-full min-h-[320px] grid-cols-2 gap-2 overflow-y-auto rounded-2xl bg-[#0b241b] p-3 sm:grid-cols-3" role="navigation" aria-label="Pilih lingkungan Nusantara">
    {ZONES.map(z => <button key={z.id} onClick={() => onZone(z.id)} className="group relative min-h-28 overflow-hidden rounded-xl border border-amber-300/40 bg-emerald-950 text-left focus:outline-none focus:ring-2 focus:ring-amber-300">
      <img src={z.gambar} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-65 transition group-hover:scale-105" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" /><span className="absolute bottom-2 left-2 right-2 text-sm font-semibold text-amber-100">{z.ikon} {z.nama}<span className="block text-xs font-normal text-white/80">Buka ruang →</span></span>
    </button>)}
  </div>
}
