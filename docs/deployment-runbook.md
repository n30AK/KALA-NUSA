# Runbook deployment KALA NUSA (draft, belum dieksekusi)

**Status:** target yang diminta adalah proyek Vercel `hobby-ed84/kalanusa`; konfigurasi build repo disiapkan, tetapi belum ada bukti project-link, domain produksi, atau deployment Vercel yang berhasil. Pemeriksaan GitHub menemukan deployment GitHub Pages terpisah pada branch ini; lihat catatan di bawah. Dokumen ini bukan izin untuk mengubah Supabase produksi.

## Gambaran saat ini

- Build frontend Vite menghasilkan aset statis di `dist/`; belum ada backend KALA NUSA yang terpasang.
- Proyek Supabase yang diperiksa sebelumnya aktif, tetapi belum memiliki tabel aplikasi maupun riwayat migrasi. Pemeriksaan tersebut bersifat baca-saja.
- URL Auth Supabase masih `http://localhost:3000`; daftar redirect belum diisi. Realtime sebelumnya berstatus tidak sehat.
- Pengguna memberi URL dashboard Vercel `https://vercel.com/hobby-ed84/kalanusa`, bukan URL publik aplikasi. Tidak ada `.vercel` project link lokal atau CLI Vercel yang tersedia, sehingga koneksi repo, domain alias, environment variables, dan deployment Vercel belum terverifikasi.
- Akar 404 yang dilaporkan adalah deployment legacy dari root repository: halaman sumber memuat asset dengan URL root, sedangkan aplikasi berada di subpath `/KALA-NUSA/` dan perlu build Vite.
- Perbaikan dipush pada SHA `49ce40a3ff74147fecb14630dc5443f4edb4140c`: workflow `Deploy GitHub Pages` membangun `dist/` dengan `VITE_BASE_PATH=/KALA-NUSA/`; HTML, manifest, asset, PDF dan Service Worker dibuat peka subpath. Build root dan subpath lulus lokal; CI run `49224828408` dan Pages action run `49224828516` berstatus `success` dan melaporkan URL `https://n30ak.github.io/KALA-NUSA/`.
- Belum ada smoke test browser langsung terhadap host publik. GitHub Pages API masih melaporkan `build_type=legacy` dan source branch/root; upaya mengubah setting melalui API ditolak `403`. Pemilik repo perlu memastikan **Settings → Pages → Build and deployment → Source = GitHub Actions** agar deployment artifact workflow menjadi sumber permanen dan deployment legacy tidak menimpa hasil build.
- Tidak ditemukan status check atau deployment Vercel untuk SHA tersebut. URL dashboard Vercel yang diberikan bukan URL situs; koneksi repository, domain alias dan deployment Vercel belum terverifikasi.
- `vercel.json` menetapkan build `npm run build`, output `dist`, dan revalidasi Service Worker. File konfigurasi ini belum dijalankan oleh Vercel.

## Informasi/otorisasi yang diperlukan

Sebelum tahap live, pemilik layanan harus menetapkan dan menyetujui:

1. Verifikasi bahwa project Vercel tersebut terhubung ke repository ini dan menentukan apakah deployment pertama harus preview/staging atau production. Jangan mengasumsikan dashboard URL adalah domain aplikasi.
2. Domain kanonis dan subdomain preview/callback yang benar; catat URL preview yang diterbitkan Vercel sebelum menyetel redirect Auth.
3. Apakah Supabase Auth dan database akan digunakan pada rilis awal, beserta penanggung jawabnya.
4. Pemilik operasional, kontak insiden, batas biaya, monitoring, dukungan, serta jadwal pemeliharaan.
5. Persetujuan migration owner, RLS/security reviewer, dan pihak yang menyetujui rollback.

Jangan menaruh secret, service-role key, credential database, atau token di Git, bundle browser, tiket publik, atau chat.

## Urutan deployment aman

1. **Pilih hosting dan buat staging** menggunakan akun organisasi; batasi akses preview bila konten belum siap publik.
2. **Konfirmasi build reproducible** dengan CI hijau pada commit yang akan dipromosikan. Artefak hanya `dist/`; jangan mengunggah `.env`, source map privat, atau file kerja.
3. **Tetapkan header hosting** setelah mengecek kebutuhan aktual: HTTPS wajib; fallback SPA ke `index.html`; `index.html` tidak disimpan lama; aset ber-hash boleh immutable; Service Worker diperbarui dan diuji untuk cache lama/offline. Tinjau CSP dari daftar sumber yang benar-benar digunakan—jangan pasang kebijakan tebakan yang merusak fungsi.
4. **Uji staging statis** pada perangkat/browser sasaran: navigasi langsung/refresh, offline lalu reconnect, update service worker, aksesibilitas, ukuran unduhan dan WebGPU opsional. Uji bahwa halaman tetap berfungsi tanpa WebGPU dan jelaskan kebutuhan unduhan model.
5. **Jika Supabase diperlukan:** gunakan project staging terpisah; lakukan review SQL, prinsip least privilege, RLS positif/negatif, backup dan uji restore. Catat rencana perubahan dan rollback. Minta persetujuan migration owner sebelum menerapkan migrasi apa pun.
6. **Auth hanya setelah domain disahkan:** masukkan URL situs dan redirect URI yang tepat untuk setiap environment; tinjau email/konfirmasi dan alur pemulihan akun. Jangan mengganti localhost dengan URL contoh.
7. **Smoke test staging** dengan akun uji dan data non-pribadi; cek log tanpa data sensitif, tautan sumber, feed/research yang gagal, fallback, error browser dan metrik performa.
8. **Promosi terbatas** hanya setelah checklist `docs/release-readiness.md` memiliki bukti dan persetujuan untuk gerbang yang relevan. Lakukan canary/rollout bertahap, pantau, dan siapkan rollback hosting. Jangan membuka transaksi berbayar sebelum persetujuan hukum, privasi, dukungan dan operasional.

## Kriteria rollback

Rollback rilis frontend ke artefak sebelumnya jika smoke test penting gagal, crash/error meningkat, navigasi/offline rusak, atau ada kebocoran data. Perubahan database tidak otomatis dapat dibalik: operator database harus mengikuti rencana rollback yang telah ditinjau, menjaga backup, dan memastikan pemulihan tidak menghapus data pengguna.

## Batas klaim

Selesainya CI atau build hanya membuktikan validasi kode tertentu. Itu tidak membuktikan deployment, uptime, keamanan independen, kesesuaian hukum, kebenaran editorial, kesiapan Supabase, atau izin peluncuran komersial.
