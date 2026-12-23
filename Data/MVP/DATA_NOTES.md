# Dataset MVP F1 Grid — Ferrari dan Spa-Francorchamps

Snapshot terverifikasi 22 Desember 2026. Data dalam CSV UTF-8, dengan satu baris per entitas, gelar, balapan, atau potongan pengetahuan. Ruang lingkupnya profil Ferrari, pembalap Ferrari musim 2026, gelar WCC Ferrari, profil Spa, dan pemenang balapan utama Formula 1 yang berlangsung di Spa hingga musim 2026.

## Urutan impor ke PostgreSQL / Supabase

| File | Baris | Kunci utama | Referensi |
| --- | ---: | --- | --- |
| `sources.csv` | 17 | `id` | — |
| `teams.csv` | 1 | `id` | sources |
| `drivers.csv` | 30 | `id` | sources |
| `circuits.csv` | 1 | `id` | sources |
| `team_drivers.csv` | 2 | `(team_id, driver_id, season)` | teams, drivers, sources |
| `constructor_titles.csv` | 16 | `(team_id, season)` | teams, sources |
| `race_results.csv` | 59 | `race_id` | circuits, drivers, sources |
| `knowledge_chunks.csv` | 20 | `id` | teams atau circuits, sources |

Gunakan `text` untuk ID agar sesuai dengan slug frontend, `date` untuk tanggal, `integer` untuk statistik bilangan bulat, dan `numeric` untuk `length_km`. Kolom CSV kosong menjadi `NULL` saat diimpor. Nama pemenang tersedia melalui join `race_results.winner_driver_id` ke `drivers.id`. Nama konstruktor yang menang disimpan sebagaimana era balapannya; tim historis dapat ditambahkan sebagai entitas ketika cakupan data diperluas.

## Pembersihan dan verifikasi

- Semua 59 balapan menggunakan tanggal ISO `YYYY-MM-DD`. Dari data awal, 58 tanggal balapan Spa yang kosong telah dilengkapi.
- Dari 71 entri yang semula berlabel Spa, 12 dihapus dari dataset MVP karena lokasi balapannya berada di sirkuit lain. Nivelles pada 1972 dan 1974, serta Zolder pada 1973, 1975–1982, dan 1984. [Riwayat lokasi dan tanggal GP Belgia](https://www.statsf1.com/en/grand-prix-belgium.aspx) dan [arsip FIA 2022](https://www.fia.com/sites/default/files/mediakit_2022.pdf#page=15).
- Seluruh pemenang menggunakan klasifikasi akhir. GP 2024 dimenangkan Lewis Hamilton setelah diskualifikasi George Russell. GP 2021 tetap dihitung sesuai hasil resmi. Sprint dikeluarkan dari cakupan.
- Konstruktor pemenang telah ditambahkan untuk setiap balapan, termasuk 14 kemenangan Ferrari di Spa. Untuk 1955 dan 1961, data FIA historis dilengkapi dengan halaman hasil resmi Formula 1 [1955](https://www.formula1.com/en/results/1955/races/138/belgium/race-result) dan [1961](https://www.formula1.com/en/results/1961/races/190/belgium/race-result).
- Deskripsi Spa menggunakan nama tikungan Spa yang sesuai dan lokasi Stavelot–Malmedy. Panjang 7,004 km adalah konfigurasi modern. [Sirkuit Spa](https://www.spa-francorchamps.be/en/news/96_the-corners-of-the-spa-francorchamps-circuit) dan [Spa Grand Prix](https://www.spagrandprix.com/fr/le-circuit).
- Tahun juara Ferrari diverifikasi terhadap [arsip FIA](https://www.fia.com/sites/default/files/f1mediakit2018_print.pdf#page=20) dan total gelar terhadap [profil Ferrari Formula 1](https://www.formula1.com/en/teams/ferrari). Statistik karier Leclerc dan Hamilton merujuk pada profil resminya; statistik karier pembalap pemenang Spa lainnya dibiarkan kosong karena berada di luar cakupan verifikasi MVP.
- `needed/` menyimpan input historis proyek. Untuk backend MVP, gunakan paket ini sebagai dataset hasil pembersihan. `sources.csv` menyimpan tautan, penerbit, tanggal verifikasi, serta cakupan setiap sumber.

## Penggunaan untuk RAG

Ambil statistik dan agregasi melalui SQL. Gunakan `knowledge_chunks.csv` sebagai bahan embedding untuk pertanyaan naratif, dengan filter `team_id` atau `circuit_id` sesuai halaman aktif. Setiap chunk memiliki satu entitas dan satu referensi sumber. Embedding belum dihasilkan agar tahapan berikutnya dapat memakai model Gemini yang ditetapkan saat implementasi. Statistik musiman memakai tanggal snapshot dari data.

## Contoh hasil yang bisa diperiksa

| Pertanyaan | Hasil dari dataset |
| --- | --- |
| Berapa gelar WCC Ferrari? | 16 |
| Kapan Ferrari pertama dan terakhir juara konstruktor? | 1961 dan 2008 |
| Siapa pembalap Ferrari musim 2026? | Charles Leclerc (#16), Lewis Hamilton (#44) |
| Berapa GP F1 yang benar-benar berlangsung di Spa sampai musim 2026? | 59 |
| Siapa paling sering menang di Spa? | Michael Schumacher, 6 kemenangan |
| Siapa pemenang Spa lainnya dengan minimal 4 kemenangan? | Ayrton Senna dan Lewis Hamilton (5), Jim Clark dan Kimi Räikkönen (4) |
| Berapa kemenangan Ferrari sebagai konstruktor di Spa? | 14 |
| Siapa pemenang resmi Spa 2024? | Lewis Hamilton |
| Apakah GP Belgia 1974 berlangsung di Spa? | Nivelles |

Dataset hanya menyimpan pemenang balapan utama dan data profil yang tercantum. Pertanyaan seperti semua finis Ferrari, pole position, jumlah podium, atau telemetri membutuhkan sumber dan cakupan tambahan. Untuk uji RAG, pertanyaan umum mengenai tim dan sirkuit lain di luar MVP perlu menghasilkan jawaban bahwa data belum tersedia.
