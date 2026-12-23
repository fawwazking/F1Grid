# PRD F1debrief

**Revisi 16 Desember 2026 · Musim acuan 2026**

F1debrief adalah situs eksplorasi Formula 1. Pengunjung menemukan momen balapan di Beranda, memilih tim untuk melihat mobil dan statistik pembalap di Garage, serta menjelajahi sirkuit dan riwayat pemenangnya.

## Halaman dan navigasi

| Halaman | Isi dan alur |
| --- | --- |
| Beranda | Hero yang ringkas, pengenalan F1debrief, dan Best Moments. Tim F1 di header menjadi pintu masuk ke daftar tim. |
| Tim F1 | Studio Three.js dengan delapan logo tim. Memilih logo memulai transisi kamera ke Garage tim tersebut. |
| Garage | Mobil 3D, interior dan logo sesuai tim, serta statistik dua pembalap. Ikon kembali membawa pengunjung ke Studio Tim F1. |
| Sirkuit | Direktori sirkuit berdasarkan data lokal. Kartu membuka halaman detail sirkuit. |
| Detail sirkuit | Nama, lokasi, render lintasan dari GLB, About, dan lima pembalap dengan kemenangan GP terbanyak sesuai cakupan data. |

Header menampilkan logo F1 asli, wordmark **debrief**, dan menu **Beranda / Tim F1 / Sirkuit**. Di ponsel, ketiga tujuan tersedia dari menu ringkas. Tandai menu aktif. Garage berada di bawah menu Tim F1. Navbar transparan saat berada di atas Beranda, Studio Tim F1, dan Garage, lalu menyatu dengan logo dalam bar persegi panjang berlatar gelap saat halaman digulir. Hero Beranda tampil tanpa tombol **Pilih Tim F1**.

## Cakupan tim

| Nama tampilan | ID di data proyek | Aset mobil di `CarModel/` | Konsep Garage |
| --- | --- | --- | --- |
| Ferrari | `ferrari` | `Ferrari SF-26.glb` | Merah dan arang, kabinet rendah, rak ban simetris, dan marking merah. Acuan kamera dan interaksi. |
| McLaren | `mclaren` | `scene.gltf` + `scene.bin` + `textures/`, MCL39 2025 | Grafit dan papaya, panel diagonal, serta ujung kabinet papaya. |
| Mercedes | `mercedes` | `mercedes-w17-2026.glb` | Aluminium satin, grafit, dan turquoise, dengan panel berlubang dan kabinet aluminium. |
| Red Bull Racing | `red-bull-racing` | `redbull-rb22-2026.glb` | Navy, merah, dan kuning, dengan panel bertingkat dan grafis diagonal. |
| Aston Martin | `aston-martin` | `aston-martin-amr26-2026.glb` | Hijau balap, karbon, dan lime, dengan panel vertikal bertekstur dan meja kerja gelap. |
| Audi | `audi` | `audi-r26-2026.glb` | Perak, hitam, dan merah, dengan panel modular dan kabinet metal simetris. |
| Alpine | `alpine` | `alpine-a525-2025.glb`, aset 2025 | Biru dan pink, panel dua warna, dan marking lantai berlapis. |
| Cadillac | `cadillac` | `cadillac-mac26-2026.glb` | Hitam, perak, dan champagne, dengan panel berundak dan kabinet hitam satin. |

Williams, Haas, dan Racing Bulls berada di luar cakupan halaman Tim F1 dan Garage. Untuk frontend, gunakan delapan entri di `Frontend/data/studio-teams.json` dan logo di `Frontend/public/assets/team-marks`. Simpan salinan GLB yang disajikan web di `Frontend/public/assets/studio`, lalu isi `modelFile` untuk setiap tim. Kemas glTF McLaren menjadi GLB dengan buffer dan tekstur tertanam. Catat MCL39 dan A525 sebagai model tahun 2025 pada metadata aset. Sertakan atribusi McLaren dari `CarModel/license.txt`.

## Garage

- **Alur.** Buka `/tim` langsung ke studio Three.js. Pemilih memakai delapan logo berwarna tanpa gambar konsep dan tanpa judul pemilih. Memilih logo membuka `/tim?team=<id>` dan menggerakkan kamera lurus ke Garage. Tautan langsung, kembali lewat ikon, dan navigasi riwayat browser harus berfungsi. Beri ikon kembali label aksesibel **Pilih tim lain**.
- **Kamera.** Semua tim memakai jalur masuk, durasi, easing, sudut akhir, dan framing Ferrari. Hidung mobil menghadap kamera di tengah frame dan roda menapak di lantai. Koreksi orientasi, skala, dan posisi pada model mobil. Pertahankan reduced motion serta dukungan mouse, sentuh, dan panah keyboard untuk orbit setelah model siap.
- **Tema.** Pakai ulang struktur dasar scene Three.js dan terapkan palet sesuai livery aset. Setiap tim wajib punya minimal dua detail interior khas selain warna lampu dan logo. Buat detail dengan material atau geometri ringan seperti pola dinding, kabinet, dan marking lantai. Pasang logo tim terpilih sebagai objek Three.js di dinding belakang. Lihat [tema interior per tim di DESIGN.md](DESIGN.md#tema-interior-per-tim).
- **Statistik.** Tampilkan nomor, nama, **Gelar juara dunia**, dan **Kemenangan GP** dari snapshot data pembalap proyek. Dua blok teks tanpa kartu muncul bergantian setelah kamera tiba. Posisi kiri dan kanan di desktop serta berada di bawah area mobil pada ponsel. Kemenangan dihitung dari finis pertama balapan utama GP. Angka nol yang terverifikasi tampil sebagai **0** dan data kosong sebagai **—**. Area panggung bebas dari judul tim, label model, tombol Play atau Jeda, dan teks instruksi.
- **Aset dan pemuatan.** Saat pengguna masuk, muat GLB tim terpilih dan pertahankan poster saat memuat, ketika model gagal, atau ketika WebGL tidak tersedia. Batalkan pemuatan dan lepaskan resource model lama saat keluar agar mobil atau logo dari pilihan sebelumnya tidak muncul. Pakai scene yang sama untuk delapan tim.

## Best Moments

- Tempatkan judul **Best Moments** di tengah setelah hero. Gunakan foto proyek dari `Moment/`. Tiga baris horizontal memakai koleksi yang sama dengan urutan berbeda. Arah otomatis dari atas ke bawah adalah kanan ke kiri, kiri ke kanan, lalu kanan ke kiri.
- Preview menggunakan satu gerak otomatis singkat per pemuatan, maksimum 5 detik, lalu berhenti. Jika pengurangan gerak aktif, tampilkan komposisi statis sejak awal. Galeri tanpa tombol **Jeda**, filter atau tombol tahun, dan tanpa geser, drag, atau scroll horizontal manual.
- Tahun boleh tampil sebagai metadata pada foto. Simpan judul, GP, tahun, caption, alt text, kredit dan sumber jika tersedia. Verifikasi isi gambar sebelum memasang caption. Foto dapat dibuka melalui tautan atau lightbox dengan sasaran klik dan fokus yang jelas.
- Cinematic Monza 2024 bersifat pilihan. Jika dipakai, beri label **Rekonstruksi sinematik**.

## Sirkuit

Bangun direktori dari `needed/circuits.json`. Cocokkan setiap `id` dengan `circuit-final/<id>.glb`. Render model lintasan di Blender untuk thumbnail kartu dan visual utama di detail. Preview HTML dan CSS menampilkan hasil render statis. Gunakan peta SVG dari `map_path` sebagai fallback jika GLB tidak tersedia atau gagal dirender. Foto lokasi dari `needed/circuit/` menjadi visual pendamping. Setiap kartu membuka detail sendiri.

Detail memuat nama dan lokasi, peta lintasan, **About**, serta **Kemenangan terbanyak**. Tampilkan nama, peringkat, dan jumlah kemenangan dari `top_winners`. Beri peringkat seri untuk total yang sama dan urutkan nama secara alfabetis di dalam seri. Cantumkan periode dari `history_from` dan `history_to`, status cakupan, serta sumber. Gunakan sebanyak data yang tersedia hingga lima nama. Rekap pemenang berdasarkan `circuit_id`, dengan finis pertama GP utama sebagai satu kemenangan.

Snapshot lokal yang diperiksa berisi 20 entri dan beberapa riwayat berstatus parsial. Preview menampilkan cakupan yang terbaca dari data. Monza menjadi detail pertama untuk review.

## Tahap dan kriteria selesai

1. **Referensi preview.** Preview HTML dan CSS di `preview/` adalah arsip review awal. Implementasi Garage dilanjutkan pada proyek Next.js di `Frontend`, dengan Garage Ferrari sebagai patokan.
2. **Garage siap direview.** Jalankan `npm run build` di `Frontend`. Uji delapan logo dan tautan langsung di lebar 1440 px dan 390 px. Semua Garage menampilkan GLB tim yang benar, bisa diorbit, punya interior yang berbeda, dan berhenti pada framing Ferrari. Cek logo dinding, kemunculan pembalap, tombol kembali, riwayat browser, perpindahan cepat, keyboard, reduced motion, dan fallback ketika model gagal dimuat.
3. **Review alur situs.** Pastikan menu header tersedia, hero tanpa tombol **Pilih Tim F1**, galeri otomatis tanpa kontrol tahun atau geser manual, dan jalur Sirkuit → Monza → daftar Sirkuit berfungsi. Integrasi data Go dan fitur Tanya F1 dengan rujukan masuk fase lanjutan.
