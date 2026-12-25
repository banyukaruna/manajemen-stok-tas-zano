# Zano Production

Web app inventaris tas dengan Next.js App Router, Tailwind CSS, dan Supabase.

## Menjalankan aplikasi

1. Install dependency dengan `npm install`.
2. Salin `.env.local.example` menjadi `.env.local`, lalu isi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `APP_ACCESS_PIN`
3. Jalankan `supabase/schema.sql` di SQL Editor proyek Supabase.
4. Jalankan `npm run dev` dan buka `http://localhost:3000`.

Bucket `product-images` dan kebijakan aksesnya dibuat oleh skrip SQL. Realtime
untuk tabel `products` juga diaktifkan oleh skrip tersebut.

## Build dan lint

```bash
npm run lint
npm run build
```

Untuk mencoba dari ponsel di jaringan Wi-Fi yang sama, jalankan
`npm run dev -- --hostname 0.0.0.0`, lalu buka aplikasi memakai alamat IPv4
laptop. Jika alamat Wi-Fi laptop berubah, perbarui hostname tersebut pada
`allowedDevOrigins` di `next.config.ts`.

Untuk deploy ke Netlify, atur tiga environment variable di dashboard Netlify;
konfigurasi plugin Next.js tersedia di `netlify.toml`.

## Catatan akses database

PIN memproteksi tampilan aplikasi, sedangkan kebijakan Supabase pada schema
mengizinkan akses baca/tulis publik sesuai spesifikasi shared workspace.
Karena itu URL dan anon key Supabase bukan kredensial rahasia, dan kebijakan
tersebut tidak membatasi akses langsung ke database hanya kepada pengguna PIN.
