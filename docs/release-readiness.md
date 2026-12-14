# Gerbang kesiapan rilis KALA NUSA

**Status:** prototipe / belum disetujui untuk peluncuran komersial publik. Checklist ini mencegah label “terverifikasi” atau “siap produksi” dipakai sebelum ada bukti dan penanggung jawab.

## Bukti yang tersedia

- Pemeriksaan otomatis terkini pada lingkungan pengembangan: `npm run typecheck:test`, `npm test` (19 file / 69 tes), `npm run test:db-contract` (8 kontrak), `npm run build`, `npm audit --audit-level=high`, `npm audit --omit=dev --audit-level=high`, dan `git diff --check` lulus. Build masih memberi peringatan ukuran chunk; bundel `lib` sekitar 6,1 MB sebelum gzip.
- Workflow GitHub Actions `.github/workflows/ci.yml` disiapkan untuk mengulang pemeriksaan instalasi terkunci, audit dependency, typecheck, tes aplikasi/kontrak skema, dan build pada push/PR. Keberhasilan workflow jarak jauh belum diverifikasi.
- Perbaikan subpath GitHub Pages dipush pada SHA `49ce40a3ff74147fecb14630dc5443f4edb4140c`; CI (run `49224828408`) dan Pages workflow (run `49224828516`) berstatus `success`, dengan URL environment `https://n30ak.github.io/KALA-NUSA/`. Build root dan subpath lulus lokal, tetapi browser smoke test publik belum dilakukan. API Pages masih melaporkan source legacy/root; pemilik repo perlu menyetel source ke GitHub Actions agar jalur deployment permanen jelas.
- Target Vercel telah ditentukan dari URL dashboard; `vercel.json` ada, tetapi project-link, URL publik Vercel, dan deployment Vercel belum diverifikasi. Tidak ditemukan status check/deployment Vercel untuk commit tersebut. Auth produksi, backup/restore, dan persetujuan migrasi juga belum dikonfirmasi. Rencana urutan rilis dan rollback ada di `docs/deployment-runbook.md`.
- Build memisahkan sejumlah fitur sebagai chunk asinkron; chunk `lib` sekitar 6,1 MB sebelum gzip dipanggil melalui impor dinamis, sehingga bukan otomatis bagian dari unduhan awal. Unduhan saat fitur model lokal dipakai tetap besar dan perlu diuji pada perangkat/jaringan sasaran.
- Katalog literasi berisi pertanyaan terstruktur; pertanyaan dan refleksi editorial bukan hasil review ahli/komunitas.
- Preferensi Pemomong daerah/weton kini dapat dipilih pengguna, disimpan lokal, dan tidak otomatis ditebak dari kota/identitas. DOB/weton dan tafsir tradisional memerlukan opt-in; tidak ada paket sumber daerah atau agenda personal 12 bulan yang disetujui, sehingga fitur tetap berstatus belum aktif. Rancangan dan kontrak sumber: `docs/product/regional-weton-companion.md`.
- Ruang Rukun, draf saran lokal, dan panel donasi nonaktif disiapkan sebagai fondasi UX; tidak ada pesan lintas pengguna, pengiriman saran, atau transaksi uang. Kesiapan komunikasi, pembayaran, moderasi, dan privasi belum ada; rincian `docs/product/community-and-support.md`.
- Berita memakai indeks headline publik GDELT. Aplikasi menampilkan penerbit dan waktu deteksi indeks; itu bukan verifikasi editorial atau peringatan resmi.
- Riset AI mencoba Wikipedia dan Crossref setelah mengekstrak istilah topik dan menolak hasil yang tidak relevan. Wikipedia merupakan sumber sekunder; Crossref memberikan metadata, bukan isi publikasi. Tes terisolasi memakai mock, bukan uji jaringan live.
- Cuaca tetap data simulasi. Model bahasa lokal opsional memerlukan WebGPU dan unduhan besar, serta dapat menghasilkan jawaban salah.

## Gerbang wajib sebelum peluncuran publik berbayar

| Gerbang | Kondisi sekarang | Bukti yang harus ada sebelum dinyatakan lulus |
|---|---|---|
| Redaksi dan cakupan sosial-budaya-politik-keamanan | 200 pertanyaan belajar di 20 ranah; konten masih agenda, bukan kurasi ahli | Editor bertanggung jawab, review ahli/komunitas, panduan pluralitas dan konflik kepentingan, provenance setiap klaim, proses banding/koreksi dan jadwal pembaruan |
| Pemomong weton dan tradisi daerah | UI preferensi dan consent lokal tersedia; paket sumber dan agenda 12 bulan belum ada | Paket sumber per komunitas/edisi dengan hak dan locator, review ahli/komunitas, validasi hitung kalender independen, evaluasi tafsir, uji privasi DOB, pembaruan/koreksi dan uji pengguna lintas tradisi |
| Verifikasi berita | Belum ada desk verifikasi; GDELT hanya indeks metadata headline | Editor manusia memeriksa artikel penuh, waktu/lokasi, dokumen primer bila relevan dan sumber independen; simpan status, alasan, byline, timestamp, koreksi, hak kutip dan prosedur penarikan |
| Riset online | Uji parser/relevansi dengan fixture; akses jaringan dan CORS belum diuji dari browser produksi | Smoke test lintas jaringan/browser, evaluasi relevansi positif/negatif per topik, lisensi/terms API, rate-limit, fallback dan audit klaim/sitasi |
| AI dan keselamatan | Draf lokal dengan guardrail prompt; belum ada evaluasi produksi terukur | Benchmark halusinasi/sitasi, uji prompt injection, red-team, batas nasihat profesional, rujukan darurat setempat yang disetujui dan evaluasi model tiap versi |
| Perangkat dan aksesibilitas | Web responsif prototipe; dukungan device/browser belum tersertifikasi | Matriks Android/iOS/desktop, WebGPU dan memori, screen-reader, keyboard/focus, kontras, reduced motion, bahasa, uji kegagalan/performa dan kriteria penerimaan |
| Keamanan dan privasi | localStorage tidak terenkripsi; aplikasi browser mengirim istilah pencarian ke layanan publik; belum ada security audit | Threat review independen, CSP/dependency scan, retensi/penghapusan/export, consent dan notice yang ditinjau, pengujian XSS, proteksi sesi, insiden, backup/restore jika layanan tersinkron |
| Hak dan kepatuhan | Belum ditinjau penasihat hukum | Review hak cipta, lisensi PDF/audio/sumber, penggunaan merek, terms layanan eksternal, privasi konsumen, kebijakan konten, transaksi, pajak dan kewajiban wilayah pemasaran |
| Komunikasi komunitas | UI konsep; tidak ada pesan lintas pengguna, akun, DM, media, call, atau VC | Threat model, identity/JWT mapping, RLS dan tes isolasi anggota, moderator, laporan/blokir/appeal, retensi/hapus/export, consent media/call, backup, beban dan biaya |
| Saran pengguna | Draf lokal; belum ada endpoint pengiriman | Persetujuan endpoint, anti-spam/rate limit, opsi anonim, retensi/penghapusan, pemilik respons, pemberitahuan status pengiriman |
| Donasi | Kanal pembayaran belum aktif | Penerima dana dan provider tervalidasi, hosted checkout/webhook, biaya/pajak/refund, receipt, laporan dana, dukungan dan peninjauan hukum |
| Operasional dan dukungan | Belum ada SLA, kanal bantuan atau prosedur insiden | Pemilik layanan, monitoring yang minim data, runbook outage, kontak dukungan, status page, proses tiket, pemulihan, biaya/rate-limit dan rencana penghentian API |

## Aturan publikasi

1. Jangan menyebut headline, ringkasan Wikipedia, metadata Crossref, keluaran model, atau catatan pengguna sebagai “terverifikasi” tanpa review yang tercatat.
2. Bedakan fakta terdokumentasi, laporan pihak, kesaksian, tradisi/tafsir, inferensi, refleksi dan ketidakpastian. Jangan membuat false balance antara bukti kuat dan klaim tanpa dukungan.
3. Tidak ada kecocokan pola yang membuktikan ramalan atau sebab-akibat. “Burung besi”/“wesi mabur” bukan ramalan pesawat kuno yang terverifikasi; atribusi surat Kartini tentang mesin terbang belum cocok dengan naskah primer/edisi kritis.
4. Cuaca, keselamatan, kesehatan, hukum dan keuangan memerlukan sumber/tenaga berwenang; model tidak menggantikan layanan profesional.
5. Refleksi/afirmasi KALA NUSA adalah teks editorial untuk merenung, bukan kutipan sejarah, terapi, hasil analisis empiris, atau prediksi.
6. Setiap perubahan status rilis harus menyertakan tautan bukti uji, tanggal, versi, pemilik persetujuan dan batas yang masih berlaku.

**Keputusan rilis saat ini:** demo internal / pilot terbatas dengan pemberitahuan yang jelas saja. Peluncuran publik komersial: **NO-GO** sampai gerbang wajib ditinjau dan disetujui pihak yang kompeten.
