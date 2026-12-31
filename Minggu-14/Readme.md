Tugas 14

Fathan Ghani 103122400053

Hasil screenshot ada di minggu 14/atlas-bumi/frontend/docs/screenshots

## Deploy Atlas Bumi (Neon + Vercel)


-----Hasil run website baru-----

https://github.com/Ghanzxx/103122400053_Fathan-Ghani_PPWEB_Atlas-Bumi.git

dibuat dikarenakan untuk mengatasi error sebelumnya yang ada di minggu ini







Semua file konfigurasi deploy sudah siap di folder `Minggu-14/atlas-bumi`:

- **Backend (`Minggu-14/atlas-bumi/backend`)**:
  - `api/index.js` — handler Vercel Serverless untuk NestJS (`dist/src/app.module`) dengan CORS dari `FRONTEND_URL`.
  - `vercel.json` — menjalankan `npm run build` (`prisma generate && nest build`), menyertakan `dist/**`, dan melakukan rewrite semua route ke `/api/index`.
  - `src/app.controller.ts` — health check `GET /`.
  - `src/main.ts` — CORS dinamis `FRONTEND_URL` & `helmet` `cross-origin` untuk lokal.
  - `package.json` — `build: "prisma generate && nest build"`, `postinstall: "prisma generate"`, `start:prod: "node dist/src/main"`.
- **Frontend (`Minggu-14/atlas-bumi/frontend`)**:
  - `vercel.json` — konfigurasi Vite SPA rewrite.
  - `.env.example` — template `VITE_API_URL`.
  - `src/services/api.js` — otomatis menghapus trailing slash pada `VITE_API_URL`.

### Langkah Singkat Deploy
1. **Neon Database**:
   - Buat project PostgreSQL di https://neon.tech.
   - Jalankan migrasi dari lokal memakai **Direct URL** Neon:
     ```powershell
     cd "Minggu-14/atlas-bumi/backend"
     $env:DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require"
     npx.cmd prisma migrate deploy
     ```
2. **Vercel Backend**:
   - Root Directory: **`Minggu-14/atlas-bumi/backend`**
   - Environment Variables: `DATABASE_URL` (**Pooled URL** `-pooler`), `JWT_SECRET`, `JWT_EXPIRES_IN`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `FRONTEND_URL`.
3. **Vercel Frontend**:
   - Root Directory: **`Minggu-14/atlas-bumi/frontend`**
   - Framework Preset: `Vite`, Output Directory: `dist`.
   - Environment Variables: `VITE_API_URL` = URL backend Vercel Anda (tanpa `/` di akhir).
4. **Sambungkan CORS**:
   - Set `FRONTEND_URL` di Vercel Backend menjadi URL frontend Vercel Anda (tanpa `/` di akhir), lalu **Redeploy** backend.

### Kendala Nyata yang Ditemui & Diagnosis
- **Kategori akar penyebab:** *Karakteristik Platform & Build Configuration* (Vercel Serverless + struktur kompilasi NestJS/Prisma).
- **Deskripsi kendala:**
  1. Saat menyiapkan backend NestJS + Prisma 7 untuk dijalankan di Vercel Serverless, ditemukan bahwa penggunaan konfigurasi `vercel.json` versi lama (properti `"builds"` dengan `@vercel/node`) menyebabkan Vercel **melewati perintah `buildCommand`** (`npm run build`). Akibatnya, `prisma generate && nest build` tidak dijalankan terlebih dahulu sehingga modul hasil kompilasi tidak tersedia dan decorator metadata NestJS (`emitDecoratorMetadata`) berisiko gagal saat Dependency Injection.
  2. Selain itu, karena file `prisma.config.ts` berada di root folder backend sejajar dengan `src/`, hasil kompilasi `nest build` / `tsc` masuk ke **`dist/src/main.js`** dan **`dist/src/app.module.js`**, bukan langsung `dist/main.js` seperti default `start:prod` di `package.json` Pekan 11.
- **Cara diagnosis & penyelesaian:**
  - Mengecek langsung struktur hasil kompilasi folder `dist/` setelah menjalankan `tsc` → ditemukan path sebenarnya `dist/src/app.module.js`.
  - Mengubah `package.json`: `"build": "prisma generate && nest build"`, `"postinstall": "prisma generate"`, dan `"start:prod": "node dist/src/main"`.
  - Mengganti konfigurasi `vercel.json` menjadi skema modern (`buildCommand`, `functions.api/index.js.includeFiles: "dist/**"`, dan `rewrites` ke `/api/index`).
  - Membuat entrypoint `api/index.js` yang meng-cache instance NestJS (`initPromise`) agar *warm invocation* tidak menginisialisasi ulang aplikasi, serta mereset `initPromise = null` bila terjadi kegagalan *cold start* agar request berikutnya dapat mencoba ulang.
  - Menambahkan endpoint health check `GET /` di `src/app.controller.ts` sehingga status hidup backend mudah diverifikasi.

### Verifikasi Teknis Sebelum Deploy
- Kompilasi TypeScript backend (`tsc`) sukses tanpa error menghasilkan `dist/src/app.module.js` dan `dist/src/app.controller.js`.
- Modul serverless `require('./api/index.js')` tervalidasi mengekspor fungsi handler (`typeof handler === 'function'`).
- Pengujian keamanan AI (`node test-ai-security.mjs`) lulus **6/6** (prompt injection raw & JSON dinetralkan, validasi DTO, error `503` saat API key kosong, error `502` tanpa kebocoran key saat key invalid).
- Pemeriksaan sintaks seluruh file JS/JSX frontend (`esbuild`) lulus tanpa error maupun warning.

### Potensi Titik Rawan Paling Berisiko Gagal di Production
1. **Salah memilih URL Neon (`Direct` vs `Pooled`):** Menggunakan URL *direct* di runtime Vercel serverless berisiko memicu batas maksimum koneksi saat traffic meningkat atau banyak instance menyala bersamaan; sebaliknya, memakai URL *pooled* saat `prisma migrate deploy` dapat memicu error *advisory lock*.
2. **Ketidaksinkronan `FRONTEND_URL` / `VITE_API_URL` & lupa Redeploy:** Satu karakter salah (mis. trailing slash `/` atau lupa *redeploy* Vercel setelah mengubah Environment Variable) langsung menyebabkan seluruh panggilan API terblokir CORS.
3. **Dependensi native `bcrypt` pada lingkungan serverless Linux:** Karena `bcrypt` menggunakan binding native/prebuilt binary, perbedaan arsitektur atau versi Node.js antara lokal (Windows) dan Vercel (Linux) dapat memicu error saat runtime. Alternatif mitigasinya adalah beralih ke `bcryptjs` (pure JavaScript) bila terjadi error native module.
