# Checklist operator sebelum layanan komersial

**Status saat ini: NO-GO untuk peluncuran publik berbayar.** Dokumen ini memisahkan pekerjaan yang dapat disiapkan di repository dari keputusan/kontrak yang hanya dapat dibuat pengelola. Tidak ada status “siap komersial” sampai setiap gerbang memiliki bukti, pemilik, dan persetujuan yang sesuai. Ini checklist operasional, bukan nasihat hukum atau pajak.

## Cara membuka dukungan dana dengan aman

Jangan buka tombol pembayaran dahulu. Jalankan urutan ini dan simpan bukti pada arsip internal yang aksesnya dibatasi:

1. **Tetapkan penerima dana.** Catat nama hukum penerima, bentuk/nomor registrasi bila ada, alamat/kontak resmi, orang yang berwenang, tujuan dana, rekening penyelesaian atas nama penerima, dan siapa yang bertanggung jawab atas laporan. Jika belum ada badan/proyek dengan tata kelola dan rekening yang bisa diverifikasi, tunda pengumpulan dana. Jangan gunakan rekening pribadi pendiri atau staf sebagai rekening resmi aplikasi.
2. **Tentukan sifat transaksi dan wilayah.** Minta penasihat hukum/akuntansi setempat menilai apakah arus ini benar-benar donasi sukarela atau pembayaran produk/layanan, serta kewajiban registrasi, perlindungan konsumen, pajak, bukti transaksi, pencatatan, dan penggalangan dana yang berlaku. Jangan menjanjikan potongan pajak atau status nirlaba kecuali telah diverifikasi secara tertulis.
3. **Pilih penyedia pembayaran resmi.** Buat akun merchant atas nama penerima dana yang sama; periksa kelayakan untuk donasi, kontrak, metode/currency, jadwal pencairan, settlement account, biaya persentase dan biaya tetap, pajak atas biaya, refund, chargeback/dispute, dukungan, dashboard, dan aturan penggunaan logo/link. Simpan kontrak serta tarif yang berlaku. Jangan tempel tautan/QR yang diterima lewat pesan atau milik akun orang lain.
4. **Publikasikan transparansi sebelum bayar.** Tampilkan nama penerima dan hubungan dengan KALA NUSA, tujuan/anggaran penggunaan, nominal atau pilihan bebas yang jelas, mata uang, rincian biaya yang relevan, apakah biaya dibebankan ke donor, refund/cancellation, waktu pemrosesan, bukti transaksi, kontak dukungan, dan cara melihat laporan. Jangan gunakan dark pattern atau mengunci fitur penting.
5. **Implementasikan pembayaran tanpa menyimpan kartu.** Gunakan hosted checkout/tokenisasi provider. Browser hanya meminta checkout dari server tepercaya; rahasia provider hanya di server/secret store. Verifikasi tanda tangan webhook di server, idempotency, status pembayaran dari provider, amount/currency/recipient, duplicate/out-of-order event, refund/chargeback, audit trail minim data, dan rekonsiliasi settlement. Jangan menganggap redirect browser sebagai bukti pembayaran.
6. **Uji sebelum mengaktifkan.** Sandbox/test mode saja; jalankan skenario sukses, batal, gagal, timeout, retry, webhook berulang, refund penuh/parsial, chargeback, salah nominal/mata uang, serta akses admin. Tinjau aksesibilitas, notifikasi/email, privasi, kebijakan retensi, monitoring, incident response, dan rekonsiliasi oleh orang kedua.
7. **Aktifkan lewat gerbang rilis.** Pemilik penerima dana, keuangan, engineering, dukungan, dan penasihat terkait menyetujui checklist; deployment melalui Preview dahulu; lakukan smoke test; aktivasi produksi hanya dengan persetujuan eksplisit dan rollback yang jelas. Mulai dengan fitur donasi mati sampai semua bukti ada.

**Transparansi hitung bersih:** jumlah yang diterima penerima tidak selalu sama dengan jumlah donor. Catat dan jelaskan, bila relevan, jumlah bruto dikurangi biaya provider, biaya tetap, pajak/biaya lain, refund dan chargeback. Jangan mengarang persentase atau total bila belum ada tarif kontraktual dan rekonsiliasi.

### Catatan keputusan yang wajib diisi pengelola

- Penerima resmi dan bukti kewenangan: **belum ditetapkan**
- Wilayah hukum/negara yang dilayani dan telaah kewajiban: **belum ditetapkan**
- Provider merchant yang telah lolos onboarding dan kontrak: **belum dipilih**
- Tarif, payout, currency, refund/chargeback: **belum dikonfirmasi**
- Tujuan/anggaran dan format laporan: **belum disahkan**
- Email/kontak dukungan yang dipantau: **belum ditetapkan**
- Pemilik keputusan go/no-go dan bukti persetujuan: **belum ditetapkan**

## Gerbang produk komunikasi

Urutan minimum: (A) kebijakan, identitas, audience/usia, aturan komunitas dan tim moderator/dukungan; (B) threat model, inventaris data, consent, retensi, export/hapus dan prosedur insiden; (C) implementasi ruang teks di staging dengan autentikasi tepercaya, RLS diuji positif/negatif, report/block/appeal, antispam/rate limit, backup-restore, monitoring dan cost cap; (D) pilot terbatas tanpa media/call; (E) review keamanan/privasi dan kesiapan moderator; baru sesudah itu evaluasi pesan pribadi/media/call sebagai proyek terpisah. Jangan membuka semua kemampuan sekaligus.

Uji publik wajib membuktikan bahwa pengguna tidak dapat membaca/menulis pesan, berkas, laporan, atau metadata milik orang/ruang lain dengan akses langsung, manipulasi UUID, klien non-browser, atau token kedaluwarsa. Moderasi tidak boleh bergantung hanya pada filter otomatis. Jangan mengklaim enkripsi end-to-end tanpa implementasi dan audit yang membuktikan protokol serta pengelolaan kuncinya.

## Status konfigurasi layanan yang diperiksa (read-only)

Pemeriksaan konektor Supabase terbaru menemukan proyek berstatus aktif dan layanan Auth/DB/Realtime/REST/Storage melaporkan `ACTIVE_HEALTHY`. Namun health detail Realtime menyatakan `db_connected=false` dan `replication_connected=false`, sehingga kesehatan tersebut **bukan bukti** kanal realtime dapat melayani chat. Auth masih memiliki `site_url=http://localhost:3000`, redirect allow-list kosong, dan pendaftaran diaktifkan. Daftar migrasi yang dikembalikan kosong. Tidak ada konfigurasi yang diubah atau migrasi dijalankan dalam pemeriksaan ini. Kondisi itu belum siap untuk autentikasi/komunikasi publik; periksa ulang di dashboard dan buat staging dengan persetujuan sebelum perubahan.

## Kriteria keputusan rilis

- **NO-GO** jika penerima/provider/biaya/kebijakan/contact belum dapat diverifikasi, atau konfigurasi Auth/Realtime/RLS belum lulus uji.
- **Pilot terbatas** hanya dengan undangan, batas pengguna, dukungan yang benar-benar dipantau, pemberitahuan jelas, rencana penghentian, serta tanpa penerimaan uang bila gerbang donasi belum lulus.
- **Komersial** hanya setelah seluruh gerbang hukum, keamanan, privasi, konten, operasional, pembayaran, backup/restore, support, serta smoke/load tests tercatat dan disetujui manusia yang berwenang. Tes build saja bukan bukti kesiapan komersial.
