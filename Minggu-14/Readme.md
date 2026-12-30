Tugas 14

Fathan Ghani 103122400053

Hasil screenshot ada di minggu 14/atlas-bumi/frontend/docs/screenshots

## Deploy Atlas Bumi (Neon + Vercel)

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
