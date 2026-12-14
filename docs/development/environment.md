# Spesifikasi Lingkungan Pengembangan

**Tujuan:** lingkungan lokal yang dapat direproduksi, zero-cost, tanpa layanan cloud/paid yang diaktifkan otomatis.

## Web lokal yang tersedia sekarang

- Node.js 20+ (diperlukan oleh `pdfjs-dist` untuk pembaca PDF; lingkungan yang diuji: Node.js 22.22.3; npm 10.9.8).
- React 18, TypeScript 5, Vite 5, Tailwind 3, Three.js / React Three Fiber 8.
- `npm install` memakai `package-lock.json`; gunakan `npm ci` bila lockfile bersih untuk build reproduktif.
- Perintah:

```bash
npm ci
npm run dev        # Vite, lokal (preview agent mengikat 0.0.0.0:5173)
npm run build      # tsc -b && vite build
npm run preview
```

- Build terakhir sebelum baseline dokumen: `npm run build` lulus; Vite memberi warning chunk Scene3D asynchronous sekitar 847 KB / 229 KB gzip. Ukuran ini perlu diukur pada perangkat target; bukan bukti performa Android.
- Fase 1 menambahkan `npm test` (Vitest), `npm run typecheck:test` (TypeScript untuk test dan sumber), serta `npm run test:watch`. Playwright/Pytest, lint, API integration dan Android tests belum dikonfigurasi.
- Data pribadi demo saat ini disimpan localStorage; gunakan profil demo dan jangan menaruh password, rahasia atau data sensitif nyata.

## Target stack menurut dokumen

| Bagian | Target | Tahap |
|---|---|---|
| Web | React + TypeScript + Vite, progressive enhancement dan 2D fallback | Ada sebagai prototipe; refactor contract/tes bertahap |
| Android | Kotlin + Jetpack Compose, native speech, SQLite/local DB | Fondasi belum ada; mulai setelah kontrak calendar/chronology stabil |
| Backend | Python + FastAPI modular monolith, REST `/api/v1` | Belum ada; jalankan lokal saat tahap API |
| Database server | PostgreSQL lokal, SQLAlchemy, Alembic; pgvector opsional | Belum ada; tidak memakai hosted DB sebagai default |
| Android local DB | SQLite | Belum ada proyek Android |
| 3D | Three.js + React Three Fiber, GLB/GLTF, optimized textures, LOD/2D | Prototipe R3F ada; target asset pipeline belum |
| AI | Orchestrator/adapters terpisah, RAG/source control; deterministic tools | Saat ini local keyword router saja |
| QA | Pytest, Playwright, Android instrumentation, security/performance tests | Belum dikonfigurasi |

## Isolasi dan konfigurasi

- Simpan secrets hanya di environment backend lokal yang di-ignore; sediakan `.env.example` tanpa nilai rahasia ketika backend ditambahkan.
- Jangan masukkan API key, service-role key, password DB, token atau data pribadi ke Vite `VITE_*` variable. Semua `VITE_*` dapat dibaca browser.
- Tidak menggunakan hosted PostgreSQL, Supabase, cloud AI, cloud storage, paid map tiles atau deployment pada fase ini.
- Konektor BMKG/MAGMA/NASA/UNESCO/Perpusnas/BRIN tetap nonaktif sampai ada adapter, ketentuan lisensi, atribusi, timestamp, fallback, dan persetujuan.
- Data seed harus berlisensi/berprovenance; source PDF dan aset upload perlu review izin distribusi sebelum rilis publik.
- Backup database dan restore script menjadi syarat sebelum data user persisten server-side.

## Reproducibility & compatibility

- Kunci dependensi melalui lockfile dan catat versi toolchain; evaluasi lisensi, aktivitas maintenance dan ukuran tiap library.
- Tanggal memakai format ISO 8601; tanggal calendar diproses lokal secara eksplisit, timestamp UTC. Simpan zona waktu pengguna terpisah.
- Tidak menggunakan waktu browser sebagai timestamp publikasi sumber; simpan `event_time`, `recorded_at`, dan `source_published_at` terpisah.
- Mesin kalender murni (tanpa DOM/React) agar bisa diuji ulang dan dibawa ke API/Android.
- Tes pada viewport Android sempit, browser keyboard/screen-reader, perangkat tanpa WebGL, `prefers-reduced-motion`, mode data hemat, dan perangkat memori terbatas. Jangan mengklaim threshold/frame rate sebelum uji perangkat nyata.
