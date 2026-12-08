# uinpomenfess

Platform menfess anonim otomatis ke Instagram **@uinpomenfess** untuk mahasiswa UIN Ponorogo.
Dibangun menggunakan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma (PostgreSQL)**, **Gemini AI Moderation**, **Satori / `@vercel/og`**, dan **Instagram Graph API**.

## Fitur Utama

- **Ruang Tulis & Live Preview Real-Time**: Editor menfess berdampingan dengan simulasi kartu postingan Instagram `@uinpomenfess`.
- **Multi-Slide Carousel**: Maksimal 5 slide per fess (maksimal 400 karakter per slide) + kolom `From / To` opsional.
- **4 Template Visual**: `Langit` (gradasi biru langit), `Kaca` (glassmorphism), `Stiker` (catatan tempel), dan `Custom` (pilih warna latar & warna teks sendiri).
- **Keamanan & Filter Otomatis 2 Lapis**:
  - Cloudflare Turnstile CAPTCHA & Rate Limiting (maksimal 3 fess/jam per hash IP anonim).
  - **Filter Lapis 1**: Regex & Blacklist (blokir otomatis nomor HP, URL/link, dan kata kasar/vulgar/spam).
  - **Filter Lapis 2**: Gemini API AI Moderation (deteksi SARA, ujaran kebencian berat, ancaman, dan doxing).
- **Render Gambar 4:5 (1080×1350px)**: Render otomatis via `@vercel/og` (Satori) lalu diunggah ke Supabase Storage / S3.
- **Auto-Post Worker (`/api/cron/publish`)**: Cron job terproteksi `Authorization: Bearer CRON_SECRET` yang mempublikasikan single post maupun multi-slide Carousel ke Instagram Graph API.
- **Papan Pengumuman Kita & Cek Status**: Arsip fess yang sudah tayang (dengan fitur tahan/klik untuk perbesar & pagination) serta pelacakan status tiket `#XXXX-XXXX`.

## Panduan Instalasi & Menjalankan Lokal

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment**
   Salin `.env.example` menjadi `.env`, lalu isi kredensial PostgreSQL, Turnstile, Gemini API, Supabase Storage/S3, dan Instagram Graph API:
   ```bash
   cp .env.example .env
   ```

3. **Generate Prisma Client & Jalankan Migrasi Database**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. **Jalankan Server Development**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

5. **Memicu Worker Cron Publish secara Manual (Testing)**
   ```bash
   curl -H "Authorization: Bearer YOUR_CRON_SECRET" http://localhost:3000/api/cron/publish
   ```

## Kontak & Takedown

Permintaan penghapusan (takedown) postingan dapat diajukan melalui DM Instagram **@uinpomenfess** atau email **admin@uinpomenfess.my.id** dengan menyertakan kode tiket (`#XXXX-XXXX`).
