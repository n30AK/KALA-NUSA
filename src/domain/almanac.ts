import { ALMANAC_THREADS, type AlmanacThreadId } from '../data/almanacThreads'
import { PDF_KALENDER_PROVENANCE } from '../data/calendar2027'

export interface ObservationDraft {
  threadId: AlmanacThreadId | ''
  observedOn: string
  region: string
  indicator: string
  value: string
  sourceReference: string
  methodNote: string
}

export interface LocalObservation extends Omit<ObservationDraft, 'threadId'> {
  id: string
  threadId: AlmanacThreadId | null
  recordedAt: string
  updatedAt: string
  verificationStatus: 'unreviewed'
  recordKind: 'local_observation'
}

export function validateObservationDraft(draft: ObservationDraft, referenceDate = new Date()): string[] {
  const issues: string[] = []
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(draft.observedOn)
  if (!dateMatch) {
    issues.push('Masukkan tanggal pengamatan yang valid.')
  } else {
    const [, y, m, d] = dateMatch
    const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)))
    if (date.getUTCFullYear() !== Number(y) || date.getUTCMonth() !== Number(m) - 1 || date.getUTCDate() !== Number(d)) {
      issues.push('Tanggal pengamatan tidak valid.')
    } else {
      const today = `${referenceDate.getFullYear()}-${String(referenceDate.getMonth() + 1).padStart(2, '0')}-${String(referenceDate.getDate()).padStart(2, '0')}`
      if (draft.observedOn > today) issues.push('Tanggal pengamatan tidak boleh di masa depan; skenario bukan pengamatan.')
    }
  }
  if (draft.threadId && !ALMANAC_THREADS.some(thread => thread.id === draft.threadId)) issues.push('Pilih pertanyaan kajian yang tersedia.')
  if (!draft.region.trim() || draft.region.trim().length > 120) issues.push('Wilayah wajib diisi (maksimal 120 karakter).')
  if (!draft.indicator.trim() || draft.indicator.trim().length > 120) issues.push('Indikator wajib diisi (maksimal 120 karakter).')
  if (!draft.value.trim() || draft.value.trim().length > 200) issues.push('Catatan nilai wajib diisi (maksimal 200 karakter).')
  if (!draft.sourceReference.trim() || draft.sourceReference.trim().length > 400) issues.push('Cantumkan rujukan sumber atau metode pengamatan (maksimal 400 karakter).')
  if (draft.methodNote.length > 1000) issues.push('Catatan metode maksimal 1.000 karakter.')
  return issues
}

export function createLocalObservation(draft: ObservationDraft, now = new Date()): LocalObservation {
  const issues = validateObservationDraft(draft, now)
  if (issues.length) throw new Error(issues.join(' '))
  return {
    ...draft,
    id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `local-${now.getTime()}`,
    threadId: draft.threadId || null,
    observedOn: draft.observedOn,
    region: draft.region.trim(),
    indicator: draft.indicator.trim(),
    value: draft.value.trim(),
    sourceReference: draft.sourceReference.trim(),
    methodNote: draft.methodNote.trim(),
    recordedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    verificationStatus: 'unreviewed',
    recordKind: 'local_observation',
  }
}

export function buildAlmanacCapsule(observations: LocalObservation[], exportedAt = new Date()) {
  return {
    format: 'kala-nusa.almanac-capsule',
    schemaVersion: 1,
    exportedAt: exportedAt.toISOString(),
    sources: [{
      sourceCode: 'KALENDER-2027-PDF',
      title: PDF_KALENDER_PROVENANCE.judul,
      file: PDF_KALENDER_PROVENANCE.file,
      pages: PDF_KALENDER_PROVENANCE.jumlahHalaman,
      footer: PDF_KALENDER_PROVENANCE.footer,
      metadataCreator: PDF_KALENDER_PROVENANCE.metadataCreator,
      metadataDate: PDF_KALENDER_PROVENANCE.metadataTanggal,
      licenseReviewStatus: 'belum ditinjau',
      binaryIncluded: false,
    }],
    userSuppliedReferences: [...new Set(observations.map(item => item.sourceReference))].map(reference => ({
      referenceText: reference,
      attributionType: 'user_supplied_unreviewed' as const,
      verified: false as const,
    })),
    researchQuestions: ALMANAC_THREADS,
    observations,
    preservationNote: 'Catatan observasi tetap berstatus belum diverifikasi. Kapsul ini tidak membawa berkas PDF biner atau menyatakan hubungan sebagai fakta.',
    integrityNote: 'Ekspor ini bukan tanda tangan digital dan tidak membuktikan identitas pembuat.',
  }
}
