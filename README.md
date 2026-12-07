# Rewrap

Rekap chat grup WhatsApp ala story. Unggah file export, tonton rekapnya slide demi slide, lalu simpan kartu 1080 x 1920 buat dipamerin di story.

Semua proses jalan di browser. Tidak ada backend, tidak ada analytics, dan setelah halaman termuat tidak ada request jaringan sama sekali. Isi chat tidak pernah keluar dari perangkat.

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev
```

| Perintah                | Fungsi                                                          |
| ----------------------- | --------------------------------------------------------------- |
| `npm run dev`           | Server pengembangan                                             |
| `npm run build`         | Cek tipe lalu build ke `dist/`                                  |
| `npm run preview`       | Menyajikan hasil build                                          |
| `npm test`              | Menjalankan semua test                                          |
| `npm run lint`          | ESLint                                                          |
| `npm run format`        | Prettier                                                        |
| `npm run check:samples` | Menguji parser terhadap export asli di `samples/`               |
| `npm run perf`          | Membuat chat karangan 40.000 pesan dan mengukur waktu prosesnya |

## Struktur singkat

- `src/core/`: parser, statistik, award, dan pembaca zip. Tidak bergantung pada React, jadi bisa dites di Node.
- `src/workers/`: Web Worker yang menjalankan analisis supaya UI tetap responsif.
- `src/components/`, `src/pages/`: tampilan. Semua teks yang dilihat pengguna ada di `src/copy/id.ts`.
- `src/share/`: mengubah kartu jadi PNG. Font ditanam di bundle supaya tidak ada request saat menyimpan.
- `tests/`: test dan fixture. Fixture hanya berisi chat karangan.

## Data asli

Export chat asli taruh di `samples/`. Folder itu dan semua file `*.zip` sudah masuk `.gitignore`, jadi jangan dipindah ke tempat lain.

## Deploy

Setiap push ke `main` akan menjalankan test, lint, dan build, lalu deploy ke GitHub Pages lewat `.github/workflows/deploy.yml`.

Untuk pertama kali, buka **Settings > Pages** di repository lalu pilih **Source: GitHub Actions**. Build memakai path relatif (`base: './'`), jadi hasilnya juga bisa dipasang di Vercel atau hosting statis lain tanpa perubahan.
