# Menjalankan backend F1 Grid

Backend lokal memakai Go 1.26+, PostgreSQL Supabase (pgx), Gemini Embedding 2 (768 dimensi), dan Gemini 3.1 Flash-Lite. RAG mencakup 8 tim dan 20 sirkuit.

Jika menyiapkan database baru, jalankan berurutan `Data/MVP/supabase/01_schema.sql`, `02_import_mvp.sql`, `04_embeddings.sql`, lalu `Data/Expansion/01_import_expansion.sql`, `02_embeddings.sql`, dan `03_verify.sql`. Database yang sudah berisi MVP cukup menjalankan tiga SQL di `Data/Expansion`.

## 1. Siapkan koneksi

Di dashboard Supabase, buka project F1 Grid, klik **Connect**, pilih **Session pooler**, lalu salin URI yang masih memiliki placeholder password. Gunakan database password yang dibuat saat membuat project. Siapkan juga Gemini API key yang digunakan untuk generate embedding.

Di PowerShell:

```powershell
cd 'C:\ProjectWas\RAG Web\Backend'
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

Script meminta URI, database password, dan API key. Input password dan API key disembunyikan, karakter khusus password di-encode, dan credential hanya digunakan di environment proses. Alternatifnya, set `DATABASE_URL` dan `GEMINI_API_KEY` di environment lokal lalu jalankan `go run .`.

Server melakukan pemeriksaan database saat startup, termasuk apakah semua 28 konteks memiliki embedding. Server siap pada `http://127.0.0.1:8080`. Tekan Ctrl+C untuk menghentikannya.

## 2. Cek server

Di PowerShell kedua:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8080/healthz'
```

Hasil `status : ok` berarti koneksi database dan embedding RAG siap. Ini belum memanggil Gemini.

## 3. Uji endpoint tanya jawab

Ferrari:

```powershell
$body = @{
    question = 'Berapa gelar WCC Ferrari dan tahun berapa saja?'
    context = @{ type = 'team'; id = 'ferrari' }
} | ConvertTo-Json -Depth 3
Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8080/api/chat' -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 5
```

Spa-Francorchamps:

```powershell
$body = @{
    question = 'Siapa pembalap paling sering menang di Spa?'
    context = @{ type = 'circuit'; id = 'spa' }
} | ConvertTo-Json -Depth 3
Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8080/api/chat' -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 5
```

Hasil Ferrari seharusnya mencakup 16 gelar dan tahun juaranya; hasil Spa seharusnya Michael Schumacher dengan enam kemenangan. Coba juga pertanyaan siapa pemenang Spa 2024 dan berapa kemenangan Ferrari di Spa (Lewis Hamilton dan 14).

## 4. Kontrak API untuk frontend

`POST /api/chat` menerima JSON berisi `question` (1–1000 karakter) dan `context` dengan pasangan `type` dan `id` seperti contoh, dan `language` opsional (`id` atau `en`) untuk bahasa jawaban. Respons mencakup `answer`, `answered`, `context`, dan array `sources` (id, judul, URL, penerbit, tanggal verifikasi), serta `mode: "rag"` atau `"fallback"` ketika terjawab. Jika bukti RAG belum lengkap, Gemini mencoba melengkapinya dengan pengetahuan model. Halaman di luar daftar 8 tim dan 20 sirkuit mendapat HTTP 422. Kuota Gemini mendapat HTTP 429. Origin frontend lokal port 3000 diizinkan; untuk port berbeda, atur `FRONTEND_ORIGIN` sebelum memulai server.

Setiap permintaan mengambil fakta terstruktur melalui SQL, membuat embedding pertanyaan dengan format question answering, mencari lima chunk terdekat berdasarkan cosine distance dan halaman, lalu meminta Gemini menghasilkan teks dan ID sumber. Backend memeriksa ID sumber terhadap evidence yang tersedia dan mengambil tautan asli dari tabel `sources`.

Backend ini berjalan lokal di loopback. Untuk penggunaan publik, tambahkan autentikasi, pembatasan permintaan, dan pengelolaan credential server sesuai deployment. Pengujian otomatis dapat dijalankan dengan `go test ./...` dan `go vet ./...`.
