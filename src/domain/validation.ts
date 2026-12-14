import {
  DATE_TYPES, EVIDENCE_GRADES, SOURCE_TYPES, VERIFICATION_STATUSES,
  type AgentResult, type ChronologyAssertion, type SourceMetadata,
  type ValidationIssue, type ValidationResult,
} from './contracts'

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const has = (value: Record<string, unknown>, key: string) => Object.prototype.hasOwnProperty.call(value, key)
const nonEmpty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const validISODate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
}
const result = <T>(value: T, issues: ValidationIssue[]): ValidationResult<T> => issues.length ? { ok: false, issues } : { ok: true, value }
const issue = (issues: ValidationIssue[], path: string, code: string, message: string) => issues.push({ path, code, message })
const enumMember = <T extends readonly string[]>(values: T, value: unknown): value is T[number] => typeof value === 'string' && values.includes(value)

export function validateSourceMetadata(input: unknown): ValidationResult<SourceMetadata> {
  const issues: ValidationIssue[] = []
  if (!isObject(input)) return { ok: false, issues: [{ path: '', code: 'object_required', message: 'Metadata sumber harus berupa objek.' }] }
  const requiredText = ['id', 'title', 'language', 'accessDate', 'license', 'attribution', 'reliabilityNotes', 'version'] as const
  for (const field of requiredText) if (!nonEmpty(input[field])) issue(issues, field, 'required', 'Nilai wajib diisi; gunakan keterangan eksplisit jika tidak diketahui.')
  for (const field of ['authors', 'institution', 'publisher', 'publicationDate', 'sourceType', 'identifier', 'url', 'locator', 'verificationStatus'] as const) {
    if (!has(input, field)) issue(issues, field, 'field_required', 'Field harus dicantumkan; gunakan null jika nilainya tidak tersedia.')
  }
  if (!Array.isArray(input.authors) || !input.authors.every(nonEmpty)) issue(issues, 'authors', 'string_array_required', 'Penulis harus berupa daftar teks; nilai kosong tidak diterima.')
  if (!enumMember(SOURCE_TYPES, input.sourceType)) issue(issues, 'sourceType', 'invalid_enum', 'Jenis sumber tidak dikenali.')
  if (!enumMember(VERIFICATION_STATUSES, input.verificationStatus)) issue(issues, 'verificationStatus', 'invalid_enum', 'Status verifikasi tidak dikenali.')
  if (!validISODate(input.accessDate)) issue(issues, 'accessDate', 'invalid_date', 'Tanggal akses harus valid dan berformat YYYY-MM-DD.')
  for (const field of ['institution', 'publisher', 'publicationDate', 'identifier', 'url', 'locator'] as const) {
    const v = input[field]
    if (v !== null && v !== undefined && typeof v !== 'string') issue(issues, field, 'invalid_nullable_text', 'Nilai harus berupa teks atau null.')
  }
  if (input.publicationDate !== null && input.publicationDate !== undefined && !validISODate(input.publicationDate)) issue(issues, 'publicationDate', 'invalid_date', 'Tanggal publikasi harus YYYY-MM-DD atau null; tahun/rentang simpan sebagai catatan terstruktur.')
  if (typeof input.url === 'string' && input.url.trim()) {
    try { if (new URL(input.url).protocol !== 'https:') issue(issues, 'url', 'https_required', 'URL sumber eksternal wajib HTTPS.') }
    catch { issue(issues, 'url', 'invalid_url', 'URL sumber tidak valid.') }
  }
  if (Array.isArray(input.authors) && input.authors.length === 0 && !nonEmpty(input.institution)) {
    issue(issues, 'authors', 'attribution_missing', 'Cantumkan penulis atau institusi, atau isi atribusi dengan status eksplisit yang dapat ditinjau.')
  }
  if (!nonEmpty(input.institution) && input.institution !== null) issue(issues, 'institution', 'nullable_text_required', 'Institusi harus teks atau null.')
  if (!nonEmpty(input.publisher) && input.publisher !== null) issue(issues, 'publisher', 'nullable_text_required', 'Penerbit harus teks atau null.')
  if (!nonEmpty(input.identifier) && input.identifier !== null) issue(issues, 'identifier', 'nullable_text_required', 'Identifier harus teks atau null.')
  if (!nonEmpty(input.locator) && input.locator !== null) issue(issues, 'locator', 'nullable_text_required', 'Locator harus teks atau null.')
  if (issues.length) return { ok: false, issues }
  return result(input as unknown as SourceMetadata, issues)
}

export function validateChronologyAssertion(input: unknown, knownSourceIds?: ReadonlySet<string>): ValidationResult<ChronologyAssertion> {
  const issues: ValidationIssue[] = []
  if (!isObject(input)) return { ok: false, issues: [{ path: '', code: 'object_required', message: 'Klaim kronologi harus berupa objek.' }] }
  for (const field of ['id', 'subjectType', 'subjectId', 'claimType', 'unit', 'interpretation', 'version'] as const) {
    if (!nonEmpty(input[field])) issue(issues, field, 'required', 'Nilai wajib diisi.')
  }
  for (const field of ['startValue', 'endValue', 'periodLabel', 'calendarSystem', 'datingMethodId', 'uncertainty', 'sourceIds'] as const) {
    if (!has(input, field)) issue(issues, field, 'field_required', 'Field harus dicantumkan; gunakan null jika tidak relevan.')
  }
  if (!enumMember(DATE_TYPES, input.dateType)) issue(issues, 'dateType', 'invalid_enum', 'Jenis tanggal tidak dikenali.')
  if (!enumMember(VERIFICATION_STATUSES, input.verificationStatus)) issue(issues, 'verificationStatus', 'invalid_enum', 'Status verifikasi tidak dikenali.')
  if (input.sourceIds !== undefined && (!Array.isArray(input.sourceIds) || !input.sourceIds.every(nonEmpty))) issue(issues, 'sourceIds', 'string_array_required', 'Daftar source ID harus berisi teks yang tidak kosong.')
  const sourceIds = Array.isArray(input.sourceIds) && input.sourceIds.every(nonEmpty) ? input.sourceIds as string[] : []
  if (['SOURCE_IDENTIFIED', 'UNDER_REVIEW', 'VERIFIED', 'DISPUTED', 'SUPERSEDED', 'WITHDRAWN'].includes(String(input.verificationStatus)) && sourceIds.length === 0) {
    issue(issues, 'sourceIds', 'source_required', 'Status selain DRAFT harus dapat ditelusuri ke setidaknya satu sumber.')
  }
  if (knownSourceIds && sourceIds.some(id => !knownSourceIds.has(id))) issue(issues, 'sourceIds', 'unknown_source', 'Semua source ID harus terdaftar pada evidence registry.')
  if (input.startValue !== null && input.startValue !== undefined && typeof input.startValue !== 'string' && (typeof input.startValue !== 'number' || !Number.isFinite(input.startValue))) issue(issues, 'startValue', 'invalid_value', 'Nilai awal harus angka terbatas, teks tanggal, atau null.')
  if (input.endValue !== null && input.endValue !== undefined && typeof input.endValue !== 'string' && (typeof input.endValue !== 'number' || !Number.isFinite(input.endValue))) issue(issues, 'endValue', 'invalid_value', 'Nilai akhir harus angka terbatas, teks tanggal, atau null.')
  if (input.periodLabel !== null && input.periodLabel !== undefined && typeof input.periodLabel !== 'string') issue(issues, 'periodLabel', 'invalid_text', 'Label periode harus teks atau null.')
  for (const field of ['calendarSystem', 'datingMethodId', 'uncertainty'] as const) if (input[field] !== null && input[field] !== undefined && typeof input[field] !== 'string') issue(issues, field, 'invalid_nullable_text', 'Nilai harus teks atau null.')

  const start = input.startValue, end = input.endValue, type = input.dateType
  if (type === 'EXACT_DATE') {
    if (!validISODate(start)) issue(issues, 'startValue', 'exact_date_required', 'EXACT_DATE harus tanggal ISO kalender yang valid; jangan gunakan untuk kisaran.')
    if (end !== null && end !== undefined && end !== start) issue(issues, 'endValue', 'exact_date_mismatch', 'EXACT_DATE tidak boleh memiliki tanggal akhir berbeda.')
    if (!nonEmpty(input.calendarSystem)) issue(issues, 'calendarSystem', 'calendar_required', 'Sistem kalender harus dinyatakan.')
  }
  if (type === 'YEAR') {
    if (typeof start !== 'number' || !Number.isInteger(start)) issue(issues, 'startValue', 'year_required', 'YEAR membutuhkan tahun bilangan bulat.')
    if (end !== null && end !== undefined && end !== start) issue(issues, 'endValue', 'year_mismatch', 'YEAR tidak boleh memiliki tahun akhir berbeda; gunakan DATE_RANGE.')
    if (start === 0 && /BCE|CE/i.test(String(input.calendarSystem))) issue(issues, 'startValue', 'no_year_zero', 'Konvensi BCE/CE tidak mempunyai tahun nol.')
  }
  if (type === 'APPROXIMATE_YEAR' || type === 'DATE_RANGE') {
    if ((typeof start !== 'number' || typeof end !== 'number') && !(validISODate(start) && validISODate(end))) issue(issues, 'startValue', 'range_required', 'Rentang harus mempunyai dua batas numerik atau dua tanggal ISO yang valid.')
    else if (typeof start === 'number' && typeof end === 'number' && start > end) issue(issues, 'endValue', 'range_order', 'Nilai awal tidak boleh melebihi nilai akhir.')
    else if (typeof start === 'string' && typeof end === 'string' && start > end) issue(issues, 'endValue', 'range_order', 'Tanggal awal tidak boleh setelah tanggal akhir.')
  }
  if (type === 'MINIMUM_AGE' || type === 'MAXIMUM_AGE') {
    if (typeof start !== 'number' || start < 0) issue(issues, 'startValue', 'age_bound_required', 'Batas usia harus angka non-negatif; jangan mengubah minimum/maximum age menjadi tanggal pasti.')
    if (end !== null && end !== undefined) issue(issues, 'endValue', 'age_end_not_allowed', 'Simpan batas usia sebagai satu batas dengan unit eksplisit.')
  }
  if (type === 'BEFORE_EVENT' || type === 'AFTER_EVENT') {
    if (!nonEmpty(input.periodLabel) && (start === null || start === undefined)) issue(issues, 'periodLabel', 'relative_event_required', 'Relasi waktu harus menjelaskan peristiwa acuan atau batas waktunya.')
  }
  if (type === 'PERIOD_ONLY' && !nonEmpty(input.periodLabel)) issue(issues, 'periodLabel', 'period_required', 'PERIOD_ONLY membutuhkan label periode; jangan mengarang tanggal kalender.')
  if (type === 'UNKNOWN' && (!nonEmpty(input.uncertainty) || start !== null && start !== undefined || end !== null && end !== undefined)) issue(issues, 'uncertainty', 'unknown_date_shape', 'UNKNOWN harus menjelaskan ketidakpastian dan tidak boleh menyimpan tanggal tebak.')
  if (input.verificationStatus === 'VERIFIED' && !nonEmpty(input.datingMethodId)) issue(issues, 'datingMethodId', 'method_required', 'Klaim kronologi VERIFIED membutuhkan metode penanggalan yang tercatat.')
  if (issues.length) return { ok: false, issues }
  return result(input as unknown as ChronologyAssertion, issues)
}

export function validateAgentResult(input: unknown, knownSourceIds?: ReadonlySet<string>): ValidationResult<AgentResult> {
  const issues: ValidationIssue[] = []
  if (!isObject(input)) return { ok: false, issues: [{ path: '', code: 'object_required', message: 'Hasil agen harus berupa objek.' }] }
  for (const field of ['taskId', 'agentId', 'agentVersion'] as const) if (!nonEmpty(input[field])) issue(issues, field, 'required', 'Nilai wajib diisi.')
  if (!has(input, 'errorCode') || input.errorCode !== null && typeof input.errorCode !== 'string') issue(issues, 'errorCode', 'nullable_text_required', 'errorCode harus dicantumkan sebagai teks atau null.')
  if (!['completed', 'partial', 'failed'].includes(String(input.status))) issue(issues, 'status', 'invalid_enum', 'Status hasil agen tidak dikenali.')
  if (typeof input.answer !== 'string') issue(issues, 'answer', 'text_required', 'Jawaban harus berupa teks.')
  if (!Array.isArray(input.claims) || !Array.isArray(input.sources)) issue(issues, 'claims', 'arrays_required', 'Claims dan sources harus berupa daftar.')
  const claims = Array.isArray(input.claims) ? input.claims : []
  const sources = Array.isArray(input.sources) ? input.sources : []
  const sourceIds = new Set<string>()
  sources.forEach((ref, index) => {
    if (!isObject(ref) || !nonEmpty(ref.sourceId)) issue(issues, `sources.${index}.sourceId`, 'source_id_required', 'Setiap referensi membutuhkan source ID.')
    else {
      sourceIds.add(ref.sourceId)
      if (knownSourceIds && !knownSourceIds.has(ref.sourceId)) issue(issues, `sources.${index}.sourceId`, 'unknown_source', `Sumber ${ref.sourceId} tidak ada di registry yang diizinkan.`)
    }
    if (isObject(ref) && (!has(ref, 'locator') || ref.locator !== null && typeof ref.locator !== 'string')) issue(issues, `sources.${index}.locator`, 'nullable_text_required', 'Locator harus dicantumkan sebagai teks atau null.')
  })
  claims.forEach((claim, index) => {
    if (!isObject(claim)) { issue(issues, `claims.${index}`, 'object_required', 'Claim harus berupa objek.'); return }
    for (const field of ['id', 'text', 'claimType'] as const) if (!nonEmpty(claim[field])) issue(issues, `claims.${index}.${field}`, 'required', 'Nilai wajib diisi.')
    if (!enumMember(EVIDENCE_GRADES, claim.evidenceGrade)) issue(issues, `claims.${index}.evidenceGrade`, 'invalid_enum', 'Grade bukti harus E0–E4.')
    if (!Array.isArray(claim.sourceIds) || !claim.sourceIds.every(nonEmpty)) issue(issues, `claims.${index}.sourceIds`, 'string_array_required', 'Daftar source ID claim harus valid.')
    const refs = Array.isArray(claim.sourceIds) && claim.sourceIds.every(nonEmpty) ? claim.sourceIds as string[] : []
    if (claim.evidenceGrade === 'E0' && refs.length > 0) issue(issues, `claims.${index}.sourceIds`, 'e0_has_source', 'E0 berarti belum ada sumber yang dapat diperiksa.')
    if (claim.evidenceGrade !== 'E0' && refs.length === 0) issue(issues, `claims.${index}.sourceIds`, 'claim_source_required', 'Claim E1–E4 harus memiliki rujukan sumber.')
    refs.forEach(id => {
      if (!sourceIds.has(id)) issue(issues, `claims.${index}.sourceIds`, 'unlisted_source', `Sumber ${id} tidak ada pada daftar sources hasil agen.`)
      if (knownSourceIds && !knownSourceIds.has(id)) issue(issues, `claims.${index}.sourceIds`, 'unknown_source', `Sumber ${id} belum ada pada registry yang diizinkan.`)
    })
    if (!has(claim, 'uncertainty') || claim.uncertainty !== null && typeof claim.uncertainty !== 'string') issue(issues, `claims.${index}.uncertainty`, 'nullable_text_required', 'Uncertainty harus dicantumkan sebagai teks atau null.')
  })
  for (const field of ['assumptions', 'limitations', 'uncertainty', 'conflicts', 'recommendations'] as const) {
    if (!Array.isArray(input[field]) || !(input[field] as unknown[]).every(v => typeof v === 'string')) issue(issues, field, 'string_array_required', 'Field harus berupa daftar teks.')
  }
  if (input.status === 'completed' && !nonEmpty(input.answer)) issue(issues, 'answer', 'answer_required', 'Hasil completed harus mempunyai jawaban.')
  if (input.status === 'failed' && (!nonEmpty(input.errorCode) || claims.length > 0)) issue(issues, 'errorCode', 'failed_shape', 'Hasil failed harus memuat errorCode dan tidak boleh mengeluarkan klaim.')
  if (input.errorCode !== null && input.errorCode !== undefined && typeof input.errorCode !== 'string') issue(issues, 'errorCode', 'invalid_text', 'errorCode harus teks atau null.')
  if (issues.length) return { ok: false, issues }
  return result(input as unknown as AgentResult, issues)
}
