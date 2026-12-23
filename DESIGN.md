# DESIGN.md · F1debrief

Spesifikasi visual desktop dan ponsel untuk [PRD.md](PRD.md).

## Identitas dan fondasi

| Elemen | Arah desain |
| --- | --- |
| Logo | Logo F1 resmi merah `#E10600`, diikuti wordmark **debrief** putih dalam Poppins Bold Italic. Pertahankan rasio logo. |
| Tipografi | Poppins untuk heading, navigasi, body, dan nama pembalap. Bahnschrift Semibold untuk angka statistik. Fallback `system-ui, sans-serif`. |
| Warna dasar | `#000000` untuk kanvas, `#181818` untuk permukaan kartu direktori, `#FAFAFA` untuk teks utama, `#C1C1C6` untuk teks pendamping, dan `#303034` untuk garis pemisah halaman. Gunakan merah untuk aksen F1. |
| Skala | Ukuran 60/64 px untuk judul desktop, 36/40 px di ponsel, 24/32 px untuk judul kartu dan nama, 16/24 px untuk body, 14/20 px untuk navigasi, dan 12/18 px untuk metadata. |
| Layout | Konten desktop maksimum 1280 px, margin 80 px pada viewport 1440 px. Pada 390 px, pakai padding 24 px. Gunakan ritme 8, 12, 16, 24, 32, 48, 64, dan 80 px. |
| Aksesibilitas | Fokus keyboard terlihat, hirarki heading konsisten, alt text spesifik, dan target sentuh minimum 44 px. Gunakan dinding gelap atau scrim lembut di belakang teks foto. |

## Header dan Beranda

Desktop menempatkan logo di kiri, navigasi Beranda / Tim F1 / Sirkuit di tengah, dan keterangan musim di kanan. Satukan logo dan navigasi dalam satu bar persegi panjang dengan garis bawah untuk menu aktif. Navbar transparan di awal Beranda, Studio Tim F1, dan Garage. Saat halaman digulir, gunakan latar gelap dengan blur halus. Di ponsel, tempatkan logo di kiri dan tombol menu di kanan. Logo menuju Beranda.

Hero memakai komposisi terpusat, kanvas hitam, dan motif garis lintasan merah yang tipis di tepi desktop. Pertahankan judul **Lebih dekat dengan Formula 1** dan deskripsi dua baris tentang tim, pembalap, sirkuit, dan momen. Urutan hero berhenti setelah deskripsi, lalu beralih ke Best Moments.

Best Moments memakai tiga strip foto yang terpotong rapi pada tepi layar. Tinggi acuan kartu 176 px di desktop dan 132 px di ponsel. Pakai radius 12 px, jarak 12–16 px, dan pastikan wajah atau momen utama terbaca dalam crop. Judul galeri berdiri sendiri tanpa kontrol. CSS mengatur ketiga arah dengan keyframe berbeda. Kurangi atau matikan gerakan sesuai preferensi perangkat. Hindari scroll horizontal dan geser manual pada galeri.

## Tim F1

`/tim` langsung menampilkan studio Three.js dengan perspektif simetris. Lampu miring, garis lantai, dan perlengkapan pit memberi detail pada pintu masuk. Letakkan delapan logo tim berwarna pada deretan pemilih di bawah, dengan grid 4 × 2 di ponsel. Setiap logo punya target klik atau sentuh, fokus keyboard, dan nama aksesibel. Studio tampil tanpa gambar konsep, judul **Pilih tim F1**, atau teks di atas panggung.

## Garage

### Kamera dan tata letak

Gunakan satu scene Three.js dengan struktur pit garage yang sama. Ferrari adalah acuan jalur kamera, durasi, easing, arah pandang, dan framing untuk kedelapan tim. Pakai jalur masuk lurus yang ada di `Frontend/app/tim/studio-engine.js`. Transisi klik logo berlangsung 1.320 ms, melewati `(0, 2.05, 9.1)`, lalu berhenti di `(0, 2.05, 7.75)` dengan target `(0, 0.85, 0)`. Pertahankan framing responsif dan sesuaikan skala, orientasi, serta tinggi setiap mobil terhadap lantai. Muat tautan langsung pada posisi akhir dan ikuti preferensi pengurangan gerak.

- **Komposisi.** Mobil menghadap lurus ke kamera. Tempatkan logo tim di tengah dinding belakang sebagai objek Three.js dari `Frontend/public/assets/team-marks`. Sisakan area kosong di sekitar mobil dan jaga kontras sisi kiri dan kanan.
- **Pembalap.** Gunakan dua blok teks tanpa kartu, bingkai, garis pemisah, atau bendera. Susun nomor sebagai aksen, nama sebagai teks utama, lalu gelar juara dunia dan kemenangan GP. Blok muncul berurutan dari sisi masing-masing saat kamera tiba. Pada desktop, letakkan di kiri dan kanan mobil. Pada ponsel, turunkan kedua blok ke bawah area mobil dan pastikan nama panjang tetap terbaca.
- **Kontrol.** Gunakan ikon panah kembali berlabel aksesibel **Pilih tim lain**. Orbit tersedia setelah model siap. Panggung tampil tanpa judul tim, label model, tombol Play atau Jeda, dan teks instruksi.

### Tema interior per tim

Ambil palet dari livery yang terlihat ketika aset dirender. Tiap Garage punya minimal dua detail interior khas di luar warna lampu dan logo. Variasikan pola panel, material dinding, bentuk kabinet, marking lantai, atau susunan perlengkapan pit dengan geometri Three.js yang ringan. Jaga detail di dalam komposisi kamera Ferrari dan jangan menutup logo atau teks pembalap.

| Tim | Palet | Detail interior |
| --- | --- | --- |
| Ferrari | Merah balap, arang, dan beton abu-abu | Pertahankan scene acuan dengan kabinet rendah simetris, rak ban di kedua sisi, dan garis lantai merah yang membingkai SF-26. |
| McLaren | Grafit dan papaya | Panel dinding diagonal dan ujung kabinet papaya yang mengikuti garis livery. |
| Mercedes | Aluminium satin dan grafit dengan aksen turquoise | Kabinet aluminium bertekstur sikat dan panel berlubang dengan pola geometris. |
| Red Bull Racing | Navy matte dengan aksen merah dan kuning | Panel belakang bertingkat dan grafis diagonal lebar di sisi pit. |
| Aston Martin | Hijau balap tua dan karbon gelap dengan garis lime | Panel vertikal bertekstur dan meja kerja gelap dengan trim tipis. |
| Audi | Perak, hitam, dan merah | Panel modular dengan sambungan terlihat dan kabinet metal simetris. |
| Alpine | Biru dan pink mengikuti A525 | Panel belakang dua warna dengan potongan diagonal dan marking lantai berlapis. |
| Cadillac | Hitam dan perak dengan aksen champagne | Panel berundak dengan tepian metal dan kabinet hitam satin. |

## Circuit

Label navigasi memakai **Sirkuit**. Render `circuit-final/<id>.glb` dari atas secara ortografis untuk kartu. Pada detail, gunakan render ortografis sedikit miring agar permukaan lintasan terlihat. Pastikan seluruh lintasan masuk frame, dengan margin yang konsisten dan kontras cukup di atas latar gelap. Gunakan peta SVG sebagai fallback bila model tidak bisa dirender. Foto venue menjadi visual pendamping.

Susun detail dari breadcrumb, nama dan lokasi, render lintasan, About, lalu daftar pemenang. Desktop dapat menempatkan About di sebelah render. Ponsel mengurutkannya dalam satu kolom.

Daftar pemenang memakai tiga kolom sederhana untuk peringkat, nama, dan kemenangan. Tampilkan cakupan tahun dan sumber tepat di bawah daftar. Hindari badge dan grafik dekoratif yang mengulang angka.

## Referensi visual

Gunakan `/tim` dan `/tim?team=ferrari` dari aplikasi `Frontend` sebagai referensi Studio, animasi, dan komposisi Garage. Jika tersedia, tangkapan layar `F1debrief-Studio-Tim.png`, `F1debrief-Studio-Tim-Mobile.png`, dan `F1debrief-Studio-Garage-Ferrari.png` ada di `C:\Users\Fawwaz_Akira\Documents\Codex\2026-12-15\re-2\outputs\`.
