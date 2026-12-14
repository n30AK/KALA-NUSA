import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { CATATAN_KALENDER, PROVENANCE_KALENDER } from '../lib/calendarEngine'
import { publicUrl } from '../lib/publicUrl'

const PDF_URL = publicUrl('sumber/kalender-2027.pdf')

type ViewerStatus = 'memuat' | 'siap' | 'gagal'

export default function CalendarPdfView() {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [status, setStatus] = useState<ViewerStatus>('memuat')
  const [pageNumber, setPageNumber] = useState(1)
  const [pageCount, setPageCount] = useState(0)
  const [scale, setScale] = useState(1)
  const [viewerWidth, setViewerWidth] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')
  const viewerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let cancelled = false
    let loadingTask: { promise: Promise<PDFDocumentProxy>; destroy: () => Promise<void> } | undefined

    async function loadPdf() {
      try {
        const pdfjs = await import('pdfjs-dist')
        if (cancelled) return
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
        loadingTask = pdfjs.getDocument({ url: PDF_URL })
        const document = await loadingTask.promise
        if (cancelled) {
          await document.destroy()
          return
        }
        setPdf(document)
        setPageCount(document.numPages)
        setStatus('siap')
      } catch (error) {
        if (cancelled) return
        setErrorMessage(error instanceof Error ? error.message : 'Dokumen PDF tidak dapat dibaca.')
        setStatus('gagal')
      }
    }

    void loadPdf()
    return () => {
      cancelled = true
      void loadingTask?.destroy()
    }
  }, [])

  useEffect(() => {
    const element = viewerRef.current
    if (!element) return
    const measure = () => setViewerWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const document = pdf
    if (!document || !canvas || viewerWidth < 1) return
    let cancelled = false
    let renderTask: RenderTask | undefined

    async function renderPage() {
      try {
        const page = await document!.getPage(pageNumber)
        if (cancelled) return

        const originalViewport = page.getViewport({ scale: 1 })
        const fitScale = Math.min(1.5, Math.max(0.25, (viewerWidth - 32) / originalViewport.width))
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
        const viewport = page.getViewport({ scale: fitScale * scale * pixelRatio })
        const context = canvas?.getContext('2d')
        if (!canvas || !context) throw new Error('Peramban tidak menyediakan kanvas untuk menampilkan halaman PDF.')

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        canvas.style.width = `${viewport.width / pixelRatio}px`
        canvas.style.height = `${viewport.height / pixelRatio}px`
        renderTask = page.render({ canvasContext: context, viewport })
        await renderTask.promise
      } catch (error) {
        if (!cancelled && !(error instanceof Error && error.name === 'RenderingCancelledException')) {
          setErrorMessage(error instanceof Error ? error.message : 'Halaman PDF gagal dirender.')
          setStatus('gagal')
        }
      }
    }

    void renderPage()
    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [pdf, pageNumber, scale, viewerWidth])

  const previousPage = () => setPageNumber(page => Math.max(1, page - 1))
  const nextPage = () => setPageNumber(page => Math.min(pageCount, page + 1))

  return (
    <section className="mx-auto max-w-6xl space-y-4 p-4" aria-labelledby="calendar-pdf-title">
      <header className="flex flex-col gap-3 rounded-2xl border border-gold/30 bg-emerald2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="calendar-pdf-title" className="font-serif text-2xl text-goldlight">📅 Kalender 2027 — Dokumen Asli</h2>
          <p className="mt-1 text-sm text-ivory/75">Telusuri dokumen kalender di bawah ini. Gunakan tombol untuk berpindah halaman atau memperbesar tampilan.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={PDF_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-gold/40 bg-black/25 px-3 py-2 text-sm text-goldlight underline-offset-2 hover:underline"
          >
            Buka PDF di tab baru ↗
          </a>
          <a
            href={PDF_URL}
            download="kalender-2027.pdf"
            className="rounded-lg bg-gold px-3 py-2 text-sm font-semibold text-obsidian hover:bg-goldlight"
          >
            Unduh PDF ↓
          </a>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-gold/30 bg-black/40 shadow-xl" aria-label="Pembaca kalender PDF">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-obsidian/90 p-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={previousPage} disabled={status !== 'siap' || pageNumber <= 1} aria-label="Halaman PDF sebelumnya" className="rounded-lg bg-white/10 px-3 py-2 text-sm disabled:opacity-40">← Sebelumnya</button>
            <span className="min-w-24 text-center text-sm" aria-live="polite">{status === 'siap' ? `Halaman ${pageNumber} dari ${pageCount}` : status === 'memuat' ? 'Memuat PDF…' : 'PDF tidak tampil'}</span>
            <button type="button" onClick={nextPage} disabled={status !== 'siap' || pageNumber >= pageCount} aria-label="Halaman PDF berikutnya" className="rounded-lg bg-white/10 px-3 py-2 text-sm disabled:opacity-40">Berikutnya →</button>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setScale(value => Math.max(0.75, Math.round((value - 0.25) * 100) / 100))} disabled={status !== 'siap' || scale <= 0.75} aria-label="Perkecil halaman PDF" className="rounded-lg bg-white/10 px-3 py-2 text-sm disabled:opacity-40">−</button>
            <span className="min-w-12 text-center text-xs text-ivory/70">{Math.round(scale * 100)}%</span>
            <button type="button" onClick={() => setScale(value => Math.min(2, Math.round((value + 0.25) * 100) / 100))} disabled={status !== 'siap' || scale >= 2} aria-label="Perbesar halaman PDF" className="rounded-lg bg-white/10 px-3 py-2 text-sm disabled:opacity-40">+</button>
          </div>
        </div>

        <div ref={viewerRef} className="max-h-[75vh] min-h-[420px] overflow-auto bg-neutral-200 p-3 sm:min-h-[580px] sm:p-5">
          {status === 'memuat' && <p role="status" className="flex min-h-[390px] items-center justify-center text-center text-sm text-neutral-700">Memuat dan menyiapkan halaman kalender…</p>}
          {status === 'gagal' && (
            <div role="alert" className="mx-auto flex min-h-[390px] max-w-xl flex-col items-center justify-center gap-3 text-center text-neutral-800">
              <p className="font-semibold">PDF belum dapat ditampilkan di pembaca ini.</p>
              <p className="break-words text-xs text-neutral-600">{errorMessage}</p>
              <a className="rounded-lg bg-gold px-4 py-2 font-semibold text-obsidian" href={PDF_URL} target="_blank" rel="noreferrer">Buka berkas PDF langsung</a>
            </div>
          )}
          {status === 'siap' && (
            <div className="flex min-h-[390px] min-w-full justify-center">
              <canvas ref={canvasRef} aria-label={`Halaman ${pageNumber} dari ${pageCount} kalender 2027`} className="h-auto max-w-none self-start bg-white shadow-lg" />
            </div>
          )}
        </div>
      </section>

      <div className="space-y-2 rounded-xl border border-sky-300/20 bg-sky-950/30 p-3 text-xs text-ivory/80">
        <p>{PROVENANCE_KALENDER}</p>
        {CATATAN_KALENDER.map((note, index) => (
          <p key={index} role="note" className="rounded-lg border border-amber-300/30 bg-amber-950/30 p-2 text-amber-100">
            Perhatian tanggal: {note}
          </p>
        ))}
      </div>
    </section>
  )
}
