# Ruang Rukun, saran pengembang, dan dukungan dana

## Arah produk

KALA NUSA dapat menambahkan ruang kebersamaan untuk membantu pengguna bertukar pengetahuan dan membangun kerukunan. Istilah “sinkronisasi vibrasi” diperlakukan sebagai bahasa pengalaman/refleksi, bukan pengukuran fisik, bukti sinkronisasi biologis, terapi, atau janji hasil.

## Yang tersedia di prototipe

- Panel **Pusat Kendali → Ruang Rukun** menjelaskan konsep ruang dan batasnya. Pesan lintas pengguna, akun komunitas, grup aktif, DM, voice note, lampiran, panggilan suara, dan video **belum tersedia**.
- Panel **Saran** menyimpan draf lokal sampai 20 masukan, maksimum 1.000 karakter. Draf tidak terkirim ke pengembang; pengguna dapat menyalin atau menghapusnya. Tidak ada transkrip chat, audio, profil, tanggal lahir, atau log otomatis yang dilampirkan.
- Panel **Donasi** tidak menyediakan pembayaran/tautan aktif. Jangan meminta transfer ke rekening pribadi atau menampilkan QR/tautan sebelum penerima dana, payment provider, biaya, pengembalian, pelaporan, dan dukungan ditetapkan.

## Tahapan layanan komunikasi

1. **Tahap awal: ruang teks termoderasi.** Pilih ruang secara sukarela; keanggotaan dan visibilitas dijelaskan; aturan, lapor/blokir, keluar, penghapusan, batas laju, antispam, dan alur insiden harus tersedia. Tidak ada grup otomatis berdasarkan weton, kota, etnis, atau tanggal lahir.
2. **Pesan pribadi dan media** hanya setelah threat model, RLS, upload karantina/scan, jenis file yang diizinkan, retensi, penghapusan, batas ukuran, hak media, dan enkripsi disetujui. Jangan mengirim pesan/media ke pencarian atau model tanpa opt-in terpisah.
3. **Voice/video call** baru setelah memilih infrastruktur signaling/SFU yang ditinjau, menguji biaya dan kualitas jaringan, kontrol mute/block/report, persetujuan perekaman (rekaman mati secara default), dan kebijakan metadata. Aplikasi tidak boleh menyatakan E2EE kecuali implementasi dan audit kriptografinya membuktikan hal itu.

## Saran pengembang

Saran harus dapat dikirim terpisah tanpa melampirkan chat/history/audio. Endpoint produksi kelak memerlukan validasi, batas laju/antispam, opsi anonim, consent yang jelas, retention/deletion, penanggung jawab, dan pemberitahuan apakah balasan dimungkinkan. Draf lokal saat ini bukan tiket yang terkirim.

## Donasi

Donasi bersifat opsional dan tidak membeli akses, prioritas, atau perlakuan khusus. Sebelum transaksi: verifikasi identitas penerima/badan, payment provider resmi, biaya/nominal/currency, pajak/receipt dan kewajiban yurisdiksi, refund/contact, penyalahgunaan/chargeback, serta laporan penggunaan dana. Jangan menyimpan nomor kartu atau kredensial pembayaran di database KALA NUSA; gunakan hosted checkout/tokenisasi provider dan verifikasi webhook server-side.

## Gerbang teknis dan operasional

Pemeriksaan Supabase sebelumnya menyatakan belum ada tabel aplikasi/riwayat migrasi, Auth masih memakai localhost, dan Realtime tidak sehat. Tidak ada migrasi/config Supabase yang diterapkan. Sebelum mengaktifkan chat perlu staging terpisah, provider identity/JWT mapping yang ditinjau (skema local `app.principal_id` belum otomatis menjadi Supabase Auth), RLS negatif/positif dengan peran non-owner, audit keamanan, pemulihan backup, monitoring minim data, moderasi, dukungan, dan uji beban/cost. Teks prototipe saat ini tidak menggantikan backend.
