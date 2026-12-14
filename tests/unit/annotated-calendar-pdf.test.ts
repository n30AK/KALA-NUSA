import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'

const annotatedPath = 'public/sumber/kalender-2027.pdf'
const originalPath = 'docs/sources/kalender-2027-original.pdf'

const expectedFridayCount = (month: number) => {
  const daysInMonth = new Date(2027, month, 0, 12).getDate()
  return Array.from({ length: daysInMonth }, (_, index) => index + 1)
    .filter(day => new Date(2027, month - 1, day, 12).getDay() === 5).length
}

async function openPdf(path: string) {
  return pdfjs.getDocument({
    data: new Uint8Array(readFileSync(path)),
    disableFontFace: true,
    useSystemFonts: true,
  }).promise
}

describe('PDF kalender 2027 bertanda Jumat', () => {
  it('menyimpan PDF asli, mempertahankan 13 halaman, dan mencatat anotasi visual pada salinan aktif', async () => {
    const [original, annotated] = await Promise.all([openPdf(originalPath), openPdf(annotatedPath)])
    try {
      expect(original.numPages).toBe(13)
      expect(annotated.numPages).toBe(13)
      const metadata = await annotated.getMetadata()
      const info = metadata.info as { Title?: string; Subject?: string }
      expect(info.Title).toContain('penanda hari Jumat')
      expect(info.Subject).toContain('tanggal-tanggal yang berada di kolom Jumat')
      expect(Buffer.compare(readFileSync(originalPath), readFileSync(annotatedPath))).not.toBe(0)
    } finally {
      await Promise.all([original.destroy(), annotated.destroy()])
    }
  })

  it('menambahkan dua bentuk vektor per lingkaran Jumat pada setiap halaman bulanan', async () => {
    const [original, annotated] = await Promise.all([openPdf(originalPath), openPdf(annotatedPath)])
    try {
      let totalMarks = 0
      for (let month = 1; month <= 12; month++) {
        const sourceOps = await (await original.getPage(month + 1)).getOperatorList()
        const markedOps = await (await annotated.getPage(month + 1)).getOperatorList()
        const sourcePaths = sourceOps.fnArray.filter(op => op === pdfjs.OPS.constructPath).length
        const markedPaths = markedOps.fnArray.filter(op => op === pdfjs.OPS.constructPath).length
        const difference = markedPaths - sourcePaths
        expect(difference).toBe(expectedFridayCount(month) * 2)
        totalMarks += difference / 2
      }
      expect(totalMarks).toBe(53)
    } finally {
      await Promise.all([original.destroy(), annotated.destroy()])
    }
  })
})
