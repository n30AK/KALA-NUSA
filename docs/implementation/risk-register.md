# Risk Register — KALA NUSA MVP

Skala kualitatif awal: kemungkinan (R/S/T = rendah/sedang/tinggi), dampak (R/S/T). Ini estimasi kerja, bukan hasil audit kuantitatif.

| ID | Risiko | Kemungkinan / dampak | Pencegahan & respons | Pemilik domain | Status |
|---|---|---|---|---|---|
| R-01 | Calendar source/transcription error (PDF 2027 termasuk angka 9–11 Agustus tercetak 6,6,8) | S/T | Simpan verbatim + halaman + note; human review; fixtures; jangan koreksi tanpa perubahan terdokumentasi | Calendar/data steward | Terbuka |
| R-02 | Tanggal Hijriah hasil Intl dianggap penetapan resmi | S/T | Label approximation untuk fallback; pisahkan dari PDF dan keputusan otoritas | Calendar | Mitigasi desain |
| R-03 | Klaim sejarah/arkeologi dibuat tanpa sumber dan metode dating | T/T | Schema wajib source, date_type, dating method, uncertainty, status; blok UI verified jika metadata kosong | Chronology/evidence | Terbuka |
| R-04 | Kisaran BP, cal BP, BCE/CE dicampur atau usia minimum jadi tanggal pasti | S/T | Typed date model/unit conversion; test BCE/no year 0 dan range; tampilkan range | Chronology | Terbuka |
| R-05 | Tradisi primbon/folklore disajikan sebagai prediksi ilmiah | S/T | Label tradisi/interpretasi, formula transparan, copy review, agent evaluation; tidak memberi nasib/medical/financial certainty | Product/AI | Mitigasi desain; perlu audit UI |
| R-06 | Agen menghasilkan kutipan, sumber, doa/ayat atau historical fact palsu | T/T | No model-backed factual claims sebelum retrieval; source allowlist, citation validation, eval suite, data insufficient behavior, human review | AI/evidence | Terbuka |
| R-07 | Headline indeks berita atau simulasi cuaca disangka alert resmi dan memicu keputusan keselamatan | S/T | Cuaca tetap berlabel simulasi; GDELT hanya indeks headline, tampilkan waktu deteksi dan penerbit, jangan bikin ringkasan seolah terverifikasi atau alert/prediksi bencana; safety alert hanya dari lembaga resmi setelah integrasi dan uji | Intelligence | Mitigasi UI; perlu uji integrasi nyata |
| R-08 | Data pribadi di localStorage terbaca di browser/perangkat bersama | S/T | Demo only, no sensitive data; explain privacy; app-scoped deletion; future secure storage/auth and retention policy | Security/personal | Terbuka |
| R-09 | Data pribadi terkirim ke model/data training tanpa consent | R/T | No provider/API connection; data minimization; explicit consent, purpose and deletion before any adapter | Privacy/AI | Terkendali saat ini |
| R-10 | Public asset/PDF redistribution violates license | S/T | Record license/attribution/access; internal local-only until permission reviewed; remove or externalize if not approved | Legal/data steward | Terbuka |
| R-11 | Supabase/cloud/paid API activated without approval or creates unexpected cost | R/T | No external calls; no secrets in frontend; explicit approval gate + budget check; zero-cost baseline | Project owner | Terkendali |
| R-12 | Scope expands to all 21 agents, 12 world zones, Android and integrations at once | T/T | Vertical-slice MVP, traceability and phase gates; defer non-MVP work | Product/engineering | Mitigasi baseline |
| R-13 | 3D memory/bundle/rendering harms mid-range Android | T/T | Lazy code split, low mode, 2D fallback, GLB/LOD/compressed assets; device tests before claims | 3D/perf | Terbuka; chunk warning |
| R-14 | Asset visual reconstruction mistaken for historical evidence | S/T | Per-asset classification/documented provenance/license; label artistic vs archaeological vs scholarly reconstruction | World/history | Terbuka |
| R-15 | Timezone/local-date drift changes day or agenda | S/T | Local calendar dates vs UTC timestamps separate; timezone tests and local ISO helpers | Calendar | Perlu otomasi |
| R-16 | Search, API or file ingestion abused/DoS | S/S | Bounded input/size, rate limits, timeouts, safe parser sandbox, audit logs | Backend/security | Backend not built |
| R-17 | Database schema evolves without migration/history or restore path | S/T | Alembic migrations, seed/constraint tests, backup and tested restore before release | Data/ops | Belum ada DB |
| R-18 | Dependent library/license/security vulnerability | S/T | Lockfile, license + maintenance review, dependency scan and update process | Engineering | Belum ada scan |
| R-19 | Current UI appears complete although routes are deterministic/local mock | T/S | Always label prototype, distinguish actual feature from mock, acceptance status matrix | Product | Mitigasi docs; inspect UI |
| R-20 | Missing separate Implementation Roadmap attachment creates false assumptions | S/S | Disclose absent file; use only explicit phases in supplied docs; request it only if later decisions require | Product owner | Terbuka |

## Review cadence

Review pada setiap fase, setiap perubahan model data/connector, saat content status dinaikkan, dan sebelum release. Risiko yang diterima harus memiliki pemilik dan alasan tertulis; risiko high-impact tidak ditutup hanya dengan teks disclaimer.
