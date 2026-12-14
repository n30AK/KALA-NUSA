import { useMemo, useState } from 'react'
import { CALENDAR_2027, getCalendar2027Record } from '../data/calendar2027'
import { CALENDAR_2027_WEEKDAYS, formatCalendarDateKey, getWeekdayMonth } from '../lib/weekdayCalendar'

const YEAR = 2027
const MONTH_NAMES = Array.from({ length: 12 }, (_, month) => new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(YEAR, month, 1, 12)))
const DATE_FORMAT = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function Calendar2027WeekdayView() {
  const [selectedKey, setSelectedKey] = useState('2027-01-01')
  const months = useMemo(() => Array.from({ length: 12 }, (_, month) => getWeekdayMonth(YEAR, month)), [])
  const [year, month, day] = selectedKey.split('-').map(Number)
  const selectedDate = new Date(year, month - 1, day, 12)
  const selectedRecord = getCalendar2027Record(selectedKey)
  const today = new Date()
  const todayKey = today.getFullYear() === YEAR
    ? formatCalendarDateKey(YEAR, today.getMonth(), today.getDate())
    : null

  return (
    <section className="mx-auto max-w-6xl space-y-4 px-4 pt-4" aria-labelledby="weekday-calendar-title">
      <header className="rounded-2xl border border-gold/30 bg-emerald2 p-4">
        <h2 id="weekday-calendar-title" className="font-serif text-2xl text-goldlight">🗓️ Kalender Interaktif 2027</h2>
        <p className="mt-1 text-sm text-ivory/75">Semua tanggal ditempatkan menurut hari Masehi yang sebenarnya. Lingkaran emas menandai setiap hari Jumat—termasuk 1 Januari 2027.</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ivory/80" aria-label="Keterangan tanda kalender">
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="inline-grid h-6 w-6 place-items-center rounded-full border-2 border-gold text-[10px] text-goldlight">J</span> Jumat</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="inline-grid h-6 w-6 place-items-center rounded-full bg-gold font-bold text-[10px] text-obsidian">1</span> Tanggal dipilih</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sky-300" /> Ada agenda pada PDF sumber</span>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {months.map(({ year: monthYear, month: monthIndex, weeks }) => (
          <section key={monthIndex} className="rounded-2xl border border-white/10 bg-black/25 p-3" aria-label={`${MONTH_NAMES[monthIndex]} ${monthYear}`}>
            <h3 className="mb-2 text-center font-semibold capitalize text-goldlight">{MONTH_NAMES[monthIndex]} {monthYear}</h3>
            <div className="grid grid-cols-7 gap-1 text-center">
              {CALENDAR_2027_WEEKDAYS.map((weekday, weekdayIndex) => (
                <span key={weekday} className={`py-1 text-[10px] font-semibold ${weekdayIndex === 0 ? 'text-rose-300' : weekdayIndex === 5 ? 'text-goldlight' : 'text-ivory/55'}`} aria-label={['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][weekdayIndex]}>{weekday}</span>
              ))}
              {weeks.flatMap((week, weekIndex) => week.map((date, weekdayIndex) => {
                if (date === null) return <span key={`${weekIndex}-${weekdayIndex}`} aria-hidden="true" className="h-9" />
                const key = formatCalendarDateKey(monthYear, monthIndex, date)
                const isFriday = weekdayIndex === 5
                const isSelected = key === selectedKey
                const hasAgenda = (CALENDAR_2027[key]?.agenda.length ?? 0) > 0
                const weekdayName = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][weekdayIndex]
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedKey(key)}
                    aria-label={`${weekdayName}, ${date} ${MONTH_NAMES[monthIndex]} ${monthYear}${hasAgenda ? ', ada agenda pada PDF sumber' : ''}`}
                    aria-pressed={isSelected}
                    className={`relative mx-auto grid h-9 w-9 place-items-center rounded-full text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 ${
                      isSelected ? 'bg-gold font-bold text-obsidian shadow-md shadow-gold/20' :
                        isFriday ? 'border-2 border-gold/90 font-semibold text-goldlight hover:bg-gold/20' :
                          weekdayIndex === 0 ? 'text-rose-200 hover:bg-white/10' : 'text-ivory/85 hover:bg-white/10'
                    } ${key === todayKey && !isSelected ? 'ring-2 ring-sky-300 ring-offset-1 ring-offset-obsidian' : ''}`}
                  >
                    {date}
                    {hasAgenda && <span aria-hidden="true" className={`absolute bottom-0.5 right-0.5 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-obsidian' : 'bg-sky-300'}`} />}
                  </button>
                )
              }))}
            </div>
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-sky-300/25 bg-sky-950/25 p-4" aria-live="polite" aria-labelledby="selected-calendar-date">
        <h3 id="selected-calendar-date" className="font-serif text-lg capitalize text-sky-100">{DATE_FORMAT.format(selectedDate)}</h3>
        <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
          <p className="rounded-lg bg-black/20 p-2"><span className="text-ivory/60">Hijriah (transkripsi PDF): </span>{selectedRecord ? `${selectedRecord.hijriah.tanggal} ${selectedRecord.hijriah.bulan} ${selectedRecord.hijriah.tahun} H` : 'Tidak ada catatan pada dataset sumber.'}</p>
          <p className="rounded-lg bg-black/20 p-2"><span className="text-ivory/60">Jawa (transkripsi PDF): </span>{selectedRecord ? `${selectedRecord.jawa.tanggal} ${selectedRecord.jawa.bulan} ${selectedRecord.jawa.tahun} · ${selectedRecord.jawa.pasaran} · Windu ${selectedRecord.jawa.windu}` : 'Tidak ada catatan pada dataset sumber.'}</p>
        </div>
        {selectedRecord?.agenda.length ? <ul className="mt-2 space-y-1 text-sm text-amber-100">{selectedRecord.agenda.map((item, index) => <li key={`${item.nama}-${index}`}>• {item.nama} · PDF halaman {item.halaman}</li>)}</ul> : <p className="mt-2 text-xs text-ivory/60">Tidak ada agenda yang ditranskripsi untuk tanggal ini.</p>}
        <p className="mt-2 text-[10px] text-ivory/55">Hari dalam minggu dihitung dari kalender Gregorian untuk tanggal yang dipilih. Data Hijriah, Jawa, dan agenda berasal dari transkripsi PDF sumber; tanda Jumat tidak mengubah atau mengoreksi isi PDF.</p>
      </section>
    </section>
  )
}
