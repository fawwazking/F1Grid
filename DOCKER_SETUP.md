# F1 Grid dengan Docker Compose

## Konfigurasi sekali

1. Jalankan Docker Desktop dengan Linux containers dan pastikan `docker info` berhasil.
2. Buka PowerShell di root project.
3. Siapkan Supabase Session pooler URI dengan placeholder password, password database, dan Gemini API key.
4. Pastikan dataset 8 tim dan 20 sirkuit sudah diimpor. Urutan SQL untuk database baru tercantum di [Backend/SETUP.md](Backend/SETUP.md).

```powershell
cd 'C:\ProjectWas\RAG Web'
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-docker.ps1
```

Script menyimpan credential dalam `.env` di root. File ini diabaikan Git, dan context build Docker hanya mencakup folder aplikasi masing-masing. Alternatifnya, salin `.env.example` menjadi `.env` dan isi nilainya secara manual.

Jika port 3000 masih digunakan server Next.js lama, hentikan server lokal tersebut atau ubah `FRONTEND_PORT` di `.env` menjadi `3001`.

## Jalankan aplikasi

```powershell
docker compose up --build -d
```

Buka `http://127.0.0.1:3000` (sesuaikan dengan `FRONTEND_PORT`). Build pertama mengunduh base image, dependencies dan membangun aplikasi. Build berikutnya menggunakan cache untuk layer yang tidak berubah.

Frontend mengakses backend melalui hostname internal `backend:8080`, dan browser mengakses route `/api/chat` frontend. Database tetap di Supabase dan Gemini tetap menggunakan API. Frontend baru dimulai ketika healthcheck backend berhasil.

## Periksa dan hentikan

```powershell
docker compose ps
docker compose logs -f
docker compose down
```

Untuk cek langsung backend:

```powershell
docker compose exec backend wget -qO- http://127.0.0.1:8080/healthz
```

Hasil `{"status":"ok"}` menunjukkan database dan embedding RAG untuk seluruh 28 halaman siap. Container backend tersedia melalui jaringan internal Compose, dan frontend hanya dipublikasikan ke localhost. `docker compose down` menghentikan aplikasi; database cloud tetap tersedia.

Dokumentasi resmi: [Docker Compose startup order](https://docs.docker.com/compose/how-tos/startup-order/) dan [Next.js standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).
