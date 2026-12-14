import Calendar2027WeekdayView from './Calendar2027WeekdayView'
import CalendarPdfView from './CalendarPdfView'

/** Keeps the supplied PDF viewer intact and adds an aligned, weekday-highlighted companion calendar above it. */
export default function Calendar2027Page() {
  return <>
    <Calendar2027WeekdayView />
    <CalendarPdfView />
  </>
}
