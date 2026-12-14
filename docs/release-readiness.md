# Gerbang kesiapan rilis KALA NUSA

**Status:** prototipe / belum disetujui untuk peluncuran komersial publik. Checklist ini mencegah label “terverifikasi” atau “siap produksi” dipakai sebelum ada bukti dan penanggung jawab.

## Bukti yang tersedia

- Pemeriksaan lokal terbaru: `npm run typecheck:test`, `npm test` (20 file / 77 tes), `npm run test:db-contract` (8 kontrak), `npm audit --audit-level=high`, `npm run build`, dan `git diff --check` lulus. Build masih memberi peringatan ukuran chunk; bundel `lib` sekitar 6,1 MB sebelum gzip.
- Workflow GitHub Actions `.github/workflows/ci.yml` menjalankan instalasi terkunci, audit dependency, typecheck, tes aplikasi/kontrak skema, dan build. CI untuk commit dasar branch aktif berstatus `success`; commit perubahan saat ini perlu diperiksa lagi oleh CI setelah didorong.
- GitHub Pages berstatus `built`, menggunakan sumber build `workflow`, dan tersedia di `https://n30ak.github.io/KALA-NUSA/`. Workflow Pages terbaru yang terlihat pada `main` berstatus `success`. Browser smoke test publik belum dilakukan; keberhasilan build/deployment tidak membuktikan perilaku audio atau tampilan pada perangkat pengguna.
- Target Vercel telah ditentukan dari URL dashboard; `vercel.json` ada, tetapi project-link, URL publik Vercel, dan deployment Vercel belum diverifikasi. Tidak ditemukan status check/deployment Vercel untuk commit tersebut. Pemeriksaan konektor Supabase read-only terbaru: Auth/DB/Realtime/REST/Storage melaporkan `ACTIVE_HEALTHY`, tetapi detail Realtime `db_connected=false` dan `replication_connected=false`; Auth `site_url` masih localhost, redirect allow-list kosong, signup aktif, dan daftar migrasi kosong. Ini bukan konfigurasi siap produksi. Tidak ada konfigurasi atau migrasi yang diubah; backup/restore belum diuji dan setiap perubahan tetap memerlukan persetujuan. Rencana urutan rilis dan rollback ada di `docs/deployment-runbook.md`.
- Build memisahkan sejumlah fitur sebagai chunk asinkron; chunk `lib` sekitar 6,1 MB sebelum gzip dipanggil melalui impor dinamis, sehingga bukan otomatis bagian dari unduhan awal. Unduhan saat fitur model lokal dipakai tetap besar dan perlu diuji pada perangkat/jaringan sasaran.
- Katalog literasi berisi pertanyaan terstruktur, 15 bacaan kontekstual pada topik konflik/gotong royong, serta 7 rekaman katalog manuskrip Khastara. Studi regional bukan gambaran universal; kartu katalog bukan transliterasi/tafsir dan pertanyaan/refleksi belum mendapat review ahli/komunitas.
- Preferensi Pemomong daerah/weton kini dapat dipilih pengguna, disimpan lokal, dan tidak otomatis ditebak dari kota/identitas. DOB/weton dan tafsir tradisional memerlukan opt-in; tidak ada paket sumber daerah atau agenda personal 12 bulan yang disetujui, sehingga fitur tetap berstatus belum aktif. Rancangan dan kontrak sumber: `docs/product/regional-weton-companion.md`.
- Ruang Rukun kini menyediakan chat teks antar akun Supabase (ruang publik dan DM username), dengan RLS, blokir/lapor dan polling fallback; Realtime service masih melaporkan koneksi database belum aktif. Tidak ada media, panggilan atau E2EE; antrean laporan belum memiliki moderator operasional. Draf saran masih lokal dan Lung Tinampi nonfinansial. Lihat `docs/product/community-and-support.md`.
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
| Komunikasi komunitas | Chat teks lintas akun; RLS dan tes isolasi anggota lulus; Realtime database belum terhubung sehingga sinkronisasi fallback 4 detik. Tidak ada media/call/E2EE; moderator dan retensi operasional belum ada | Uji browser dengan beberapa akun/email, audit RLS independen, konfigurasi SMTP khusus, moderator dan prosedur laporan/appeal, retensi/hapus/export, backup, beban/biaya; review keamanan sebelum peluncuran luas |
| Saran pengguna | Draf lokal; belum ada endpoint pengiriman | Persetujuan endpoint, anti-spam/rate limit, opsi anonim, retensi/penghapusan, pemilik respons, pemberitahuan status pengiriman |
| Pembayaran | Tidak ditawarkan; panel Lung Tinampi bersifat nonfinansial | Jika pembayaran kelak diputuskan terpisah: penerima dana dan provider tervalidasi, hosted checkout/webhook, biaya/pajak/refund, receipt, laporan dana, dukungan dan peninjauan hukum |
| Operasional dan dukungan | Belum ada SLA, kanal bantuan atau prosedur insiden | Pemilik layanan, monitoring yang minim data, runbook outage, kontak dukungan, status page, proses tiket, pemulihan, biaya/rate-limit dan rencana penghentian API |

## Aturan publikasi

1. Jangan menyebut headline, ringkasan Wikipedia, metadata Crossref, keluaran model, atau catatan pengguna sebagai “terverifikasi” tanpa review yang tercatat.
2. Bedakan fakta terdokumentasi, laporan pihak, kesaksian, tradisi/tafsir, inferensi, refleksi dan ketidakpastian. Jangan membuat false balance antara bukti kuat dan klaim tanpa dukungan.
3. Tidak ada kecocokan pola yang membuktikan ramalan atau sebab-akibat. “Burung besi”/“wesi mabur” bukan ramalan pesawat kuno yang terverifikasi; atribusi surat Kartini tentang mesin terbang belum cocok dengan naskah primer/edisi kritis.
4. Cuaca, keselamatan, kesehatan, hukum dan keuangan memerlukan sumber/tenaga berwenang; model tidak menggantikan layanan profesional.
5. Refleksi/afirmasi KALA NUSA adalah teks editorial untuk merenung, bukan kutipan sejarah, terapi, hasil analisis empiris, atau prediksi.
6. Setiap perubahan status rilis harus menyertakan tautan bukti uji, tanggal, versi, pemilik persetujuan dan batas yang masih berlaku.

**Keputusan rilis saat ini:** demo internal / pilot terbatas dengan pemberitahuan yang jelas saja. Peluncuran publik komersial: **NO-GO** sampai gerbang wajib ditinjau dan disetujui pihak yang kompeten.
