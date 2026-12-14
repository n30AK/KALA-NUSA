# Threat Model Awal — KALA NUSA

**Metode:** STRIDE ringkas + data-classification review.
**Status:** desain baseline; belum security audit dan belum ada backend.
**Batas:** prototipe Web lokal dengan katalog kalender, aset PDF/gambar, browser speech API, localStorage pribadi, dan retrieval pengetahuan umum opsional melalui MediaWiki API Wikipedia dan API metadata bibliografis Crossref. Belum ada auth/backend KALA NUSA, feed cuaca/peringatan resmi live atau server model; tab berita memakai headline metadata dari indeks GDELT publik. Saat pertanyaan faktual umum memenuhi filter, istilah topik yang diekstrak dari teks pertanyaan dikirim otomatis ke Wikipedia dan Crossref. Saat tab Berita dibuka, kata kunci topik tetap dikirim ke GDELT secara otomatis dan diperbarui saat tab aktif/online. Riwayat chat/profil/audio tidak ikut dikirim.

## Aset dan klasifikasi

| Aset | Klasifikasi | Dampak jika disalahgunakan |
|---|---|---|
| Kalender, aturan dan fixtures | Publik/source-derived | Tanggal/agenda salah atau provenance hilang |
| Metadata sejarah, manuskrip, klaim dan evaluasi | Publik/riset | Disinformasi, salah atribusi, pelanggaran lisensi |
| Profil demo, chat, jurnal dan pengingat | Pribadi | Kebocoran melalui perangkat/browser bersama atau XSS |
| File PDF dan gambar referensi | Konten tidak tepercaya sampai diperiksa | Malformed document, risiko lisensi, konten instruksional berbahaya |
| Kunci API/session/database (masa depan) | Rahasia | Akses ilegal, biaya, eksfiltrasi |
| Agen/Orchestrator/retrieval (masa depan) | Logika dan data terlindungi | Prompt injection, sumber palsu, output menyesatkan |
| Data lingkungan/alert (masa depan) | Sumber resmi / potentially safety-critical | Warga salah mengambil keputusan jika data lama/palsu |

## Trust boundaries

1. Browser UI ↔ localStorage (konten pengguna, bukan trust boundary aman terhadap XSS/perangkat bersama).
2. Browser UI ↔ dokumen/asset lokal (konten input eksternal; ekstraksi tidak boleh mengeksekusi isi).
3. Frontend ↔ API lokal (kelak: auth, schema validation, CORS, rate limiting).
4. API ↔ database (least privilege, migrations, parameterized query, backup).
5. Orchestrator ↔ retrieval dan model (dokumen adalah data, bukan instruksi; source allowlist dan citation validation).
6. Browser ↔ Wikipedia MediaWiki, Crossref, and GDELT APIs (extracted topic terms or fixed news-topic query only; public secondary excerpts/headlines/metadata; CORS, timeout, DOI/URL validation, index timestamps and graceful failure).
7. App ↔ STT/TTS browser/native (permission opt-in; raw audio tidak disimpan default).

## STRIDE & mitigasi

| Ancaman | Skenario | Mitigasi desain / acceptance |
|---|---|---|
| Spoofing | Akun atau identitas editor palsu | Belum ada akun pada MVP lokal. Jika auth hadir: password hash kuat, session/token expiry, recovery aman; role admin/editor/reviewer ditetapkan otoritas, bukan self-signup. |
| Tampering | Pengguna/browser mengubah localStorage atau kalender lokal | Anggap localStorage bisa dimodifikasi; validasi runtime dan provenance pada data. Server kelak menjadi sumber otoritatif hanya untuk data yang memang disinkronkan; riwayat revisi pada klaim. |
| Repudiation | Perubahan sumber/claim tidak dapat ditelusuri | Audit log sensitif, actor/timestamp, source version, old/new value dan reason; log tidak memuat data pribadi yang tidak perlu. |
| Information disclosure | XSS/extension/perangkat bersama membaca journal/chat | Tidak mengklaim localStorage aman. Minimisasi data, tombol hapus khusus `kn-*`, no secrets, privacy notice. Produksi perlu session isolation, secure storage platform dan threat review; jangan tampilkan data lintas pengguna. |
| Denial of service | Input besar, chat-loop, API abuse, dokumen/scene berat | Batas ukuran/format, timeout, rate limit API, graceful loading/error, lazy-load 3D, LOD/2D. Ukur perangkat nyata sebelum klaim performa. |
| Elevation of privilege | Klien memakai service role atau pendaftar memilih admin | Tidak ada secret/service-role di frontend. Server-side authorization/least privilege; RLS bila akses DB langsung; admin grant terkontrol. |
| Prompt injection/source poisoning | Ringkasan halaman publik memuat instruksi atau klaim salah | Perlakukan excerpt sebagai data tak tepercaya, bukan instruksi; host Wikipedia di-allowlist dan DOI Crossref divalidasi formatnya; headline GDELT hanya metadata tak tepercaya. Kutipan diberi ID sumber, kebenaran tetap perlu pemeriksaan penerbit/full-text dan review manusia untuk klaim sensitif. |
| AI hallucination/fabricated citation | Jawaban model menyebut sumber/tanggal/ayat yang tidak ada | AI belum terhubung. Deterministic tools untuk kalender; kontrak claim/source/uncertainty; jika sumber tak ditemukan nyatakan data belum cukup; test fabricated-source rejection. |
| Malicious document | PDF exploit / file terlalu besar / content parsing berbahaya | PDF yang diberikan diproses secara lokal; server upload belum ada. Jika ingestion ditambah: MIME/size check, sandbox parser, malware scan, no executable content, retention/access review. |
| License/privacy misuse | PDF/gambar/arsip disebar tanpa hak; data user jadi training | Catat license/attribution/access. Source PDF tidak dipublikasikan/deploy tanpa review izin. Data pengguna bukan data pelatihan tanpa consent sah. |
| False safety alert | Headline indeks atau model disangka peringatan resmi | Cuaca dan peringatan tetap simulasi/tidak terhubung. Berita GDELT hanya indeks headline dari penerbit, bukan verifikasi atau alert resmi; tampilkan waktu deteksi, sumber, status/kegagalan dan jangan sarankan tindakan darurat dari headline. |
| Audio collection | Mic aktif diam-diam atau rekaman disimpan | Tidak ada continuous listening; izin sebelum STT; no raw audio by default; teks transkripsi dan raw recording dibedakan; opsi hapus percakapan. |
| Supply chain | Dependensi rentan atau lisensi tidak cocok | Lockfile, review license/maintenance, dependency scanning dan update plan sebelum release; no paid service by default. |

## Data handling rules

- Pisahkan `PUBLIC`, `RESEARCH`, `PERSONAL`, `SECRET`.
- Public/riset: simpan source metadata dan attribution; jangan mengunggah salinan penuh tanpa izin. Retrieval otomatis hanya mengirim pertanyaan faktual yang memenuhi filter ke Wikipedia/Crossref publik. Tab berita memakai kata kunci topik tetap untuk GDELT; tidak mengirim transkrip/profil/audio atau query chat pengguna. Layanan publik menerima koneksi jaringan standar seperti alamat IP.
- Personal: minimisasi, local-first, retensi sesuai pilihan, hapus/export; tidak dipakai untuk training tanpa consent.
- Audio: tidak disimpan default.
- Secrets: environment server-only; `.env` ignored; tidak masuk source bundle, log, prompt, URL atau screenshot.
- Jangan menggunakan Supabase/Dropbox/Calendar/Sheets atau layanan eksternal lainnya hanya karena connector tersedia; perlu keputusan/persetujuan eksplisit.

## Release security gates

- Dependency/license scan; static checks; validated input; no exposed secret.
- API auth/authorization tests dan cross-user isolation (setelah API dibuat).
- RLS/policy review (jika relevan), audit change tests, backup + restore drill.
- XSS/HTML escaping; CSRF/CORS/session review sesuai arsitektur.
- Upload/sanitization review sebelum ingest dokumen.
- Permission/mic tests; no raw audio retention.
- Alert provenance/timestamp/failure state tests sebelum live data.
- Security findings and known issues dilaporkan; jangan menyatakan ASVS/MASVS compliant tanpa audit.
