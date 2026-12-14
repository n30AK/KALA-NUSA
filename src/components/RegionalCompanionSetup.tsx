import { formatID, getDayInfo } from '../lib/calendarEngine'
import { TRADITION_SOURCE_CATALOG } from '../data/traditionSourceCatalog'
import { isPublishableTraditionSource } from '../domain/traditionSource'
import {
  DEFAULT_TRADITION_PREFERENCES,
  getCompanionSetupStatus,
  isValidBirthDate,
  MATERIAL_OPTIONS,
  REGION_OPTIONS,
  selectedRegionLabels,
  type MaterialPreference,
  type RegionPreference,
  type TraditionPreferences,
} from '../domain/traditionPreferences'

interface RegionalCompanionSetupProps {
  preferences: TraditionPreferences
  onChange: (preferences: TraditionPreferences) => void
}

function dateAtLocalNoon(value: string): Date | null {
  if (!isValidBirthDate(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}

export default function RegionalCompanionSetup({ preferences, onChange }: RegionalCompanionSetupProps) {
  const now = new Date()
  const maxBirthDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const selectedRegions = selectedRegionLabels(preferences)
  const birthDate = dateAtLocalNoon(preferences.birthDate)
  const wetonInfo = preferences.useBirthDateForWeton && preferences.regions.includes('jawa') && birthDate
    ? getDayInfo(birthDate)
    : null
  const status = getCompanionSetupStatus(preferences)
  const reviewedSourceCount = TRADITION_SOURCE_CATALOG.filter(source =>
    preferences.regions.includes(source.region) && preferences.materials.includes(source.material) && isPublishableTraditionSource(source),
  ).length
  const statusText = status === 'awaiting-reviewed-sources'
    ? reviewedSourceCount > 0
      ? `${reviewedSourceCount} sumber tertelaah cocok dengan pilihan ini. Agenda 12 bulan belum aktif sampai susunan materi dan jadwal editorial ditinjau.`
      : 'Preferensi tersimpan. Belum ada paket sumber tertelaah yang cocok; belum ada ramalan atau tafsir personal yang ditayangkan.'
    : {
        'choose-region': 'Pilih tradisi atau wilayah yang ingin Anda jelajahi. Aplikasi tidak menebak pilihan dari kota, nama, atau tanggal lahir.',
        'choose-material': 'Pilih jenis bahan yang Anda minati; pilihan ini belum berarti bahan tersebut sudah tersedia atau terverifikasi.',
        'need-birth-date': 'Tanggal lahir belum valid. Weton tidak dihitung sampai tanggal yang valid dan persetujuan lokal diaktifkan.',
        'need-javanese-context': 'Weton adalah sistem kalender tradisi Jawa. Pilih Jawa secara eksplisit bila Anda ingin perhitungan itu; pilihan Sunda atau wilayah lain tidak otomatis dipetakan ke weton.',
        'awaiting-reviewed-sources': '',
      }[status]

  const toggleRegion = (id: RegionPreference, checked: boolean) => {
    const regions = checked
      ? [...new Set([...preferences.regions, id])]
      : preferences.regions.filter(value => value !== id)
    onChange({ ...preferences, regions })
  }
  const toggleMaterial = (id: MaterialPreference, checked: boolean) => {
    const materials = checked
      ? [...new Set([...preferences.materials, id])]
      : preferences.materials.filter(value => value !== id)
    onChange({ ...preferences, materials })
  }

  return (
    <section className="space-y-4 rounded-2xl border border-violet-300/25 bg-violet-950/20 p-4" aria-labelledby="regional-companion-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">Preferensi pribadi · perangkat ini</p>
        <h3 id="regional-companion-title" className="mt-1 font-serif text-xl text-goldlight">🧭 Pemomong tradisi pilihan Anda</h3>
        <p className="mt-2 text-sm text-ivory/75">Pilih sendiri tradisi dan jenis bacaan yang ingin dijelajahi. Wilayah bukan identitas otomatis dan tiap tradisi beragam; Anda dapat memilih lebih dari satu atau mengubah pilihan kapan saja.</p>
      </header>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-ivory">Wilayah atau tradisi yang ingin dijelajahi</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {REGION_OPTIONS.map(option => (
            <label key={option.id} className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 p-2 text-sm">
              <input
                type="checkbox"
                checked={preferences.regions.includes(option.id)}
                onChange={event => toggleRegion(option.id, event.target.checked)}
                className="accent-amber-400"
              />
              {option.label}
            </label>
          ))}
        </div>
        {preferences.regions.includes('lainnya') && (
          <label className="block text-xs text-ivory/70">
            Sebutkan pilihan lain (opsional; tersimpan lokal)
            <input value={preferences.otherRegion} onChange={event => onChange({ ...preferences, otherRegion: event.target.value })} maxLength={100} className="mt-1 block w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory" />
          </label>
        )}
        <p className="text-[11px] text-ivory/55">Pilihan ini mencatat minat saja. KALA NUSA belum menganggap setiap wilayah memiliki satu kitab, primbon, atau tafsir yang seragam.</p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-ivory">Jenis bahan yang Anda pilih</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {MATERIAL_OPTIONS.map(option => (
            <label key={option.id} className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 p-2 text-sm">
              <input
                type="checkbox"
                checked={preferences.materials.includes(option.id)}
                onChange={event => toggleMaterial(option.id, event.target.checked)}
                className="accent-amber-400"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rounded-xl border border-sky-300/20 bg-sky-950/25 p-3">
        <h4 className="text-sm font-semibold text-sky-100">Tanggal lahir dan weton · opsional</h4>
        <label className="mt-2 block text-xs text-ivory/70">
          Tanggal lahir (disimpan di perangkat ini)
          <input
            type="date"
            value={preferences.birthDate}
            max={maxBirthDate}
            onChange={event => onChange({ ...preferences, birthDate: event.target.value })}
            className="mt-1 block rounded-lg border border-white/20 bg-black/40 px-3 py-2 text-sm text-ivory"
          />
        </label>
        <label className="mt-3 flex items-start gap-2 text-xs text-ivory/75">
          <input
            type="checkbox"
            checked={preferences.useBirthDateForWeton}
            onChange={event => onChange({ ...preferences, useBirthDateForWeton: event.target.checked })}
            className="mt-0.5 accent-amber-400"
          />
          <span>Saya setuju tanggal lahir ini dipakai <b>secara lokal</b> untuk menghitung weton Jawa. Persetujuan ini tidak mengizinkan pengiriman tanggal lahir ke pencarian atau layanan eksternal.</span>
        </label>
        {wetonInfo && (
          <div className="mt-3 rounded-lg bg-black/30 p-3 text-sm">
            <p><b>Hasil hitung kalender:</b> {formatID(birthDate!)} · {wetonInfo.weton} · neptu {wetonInfo.neptuHari}+{wetonInfo.neptuPasaran}={wetonInfo.neptuTotal}</p>
            <p className="mt-1 text-[11px] text-ivory/60">{wetonInfo.provenance} Perhitungan kalender bukan ramalan atau penilaian watak.</p>
          </div>
        )}
        {preferences.useBirthDateForWeton && !preferences.regions.includes('jawa') && (
          <p className="mt-2 text-xs text-amber-100">Weton tidak dihitung: pilih tradisi Jawa secara eksplisit jika itu memang preferensi Anda.</p>
        )}
      </div>

      <label className="flex items-start gap-2 rounded-xl border border-amber-300/20 bg-amber-950/25 p-3 text-xs text-amber-100">
        <input
          type="checkbox"
          checked={preferences.includeTraditionalInterpretations}
          onChange={event => onChange({ ...preferences, includeTraditionalInterpretations: event.target.checked })}
          className="mt-0.5 accent-amber-400"
        />
        <span>Jika kelak ada sumber yang sudah ditinjau, saya ingin melihat tafsir atau ramalan tradisional dengan label “menurut sumber/tradisi”, bukan sebagai kepastian tentang diri saya.</span>
      </label>

      <div className="rounded-xl border border-amber-300/20 bg-black/25 p-3" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-amber-100">Rencana pemomong 12 bulan · belum aktif</p>
        <p className="mt-1 text-xs text-ivory/75">{statusText}</p>
        {selectedRegions.length > 0 && preferences.materials.length > 0 && (
          <p className="mt-2 text-[11px] text-ivory/55">Pilihan tersimpan: {selectedRegions.join(', ')} · {preferences.materials.join(', ')}{preferences.otherRegion ? ` · ${preferences.otherRegion}` : ''}</p>
        )}
      </div>

      <button type="button" onClick={() => onChange({ ...DEFAULT_TRADITION_PREFERENCES })} className="rounded-lg border border-rose-300/30 px-3 py-2 text-xs text-rose-100 hover:bg-rose-950/40">
        Hapus preferensi tradisi dan tanggal lahir tersimpan
      </button>
    </section>
  )
}
