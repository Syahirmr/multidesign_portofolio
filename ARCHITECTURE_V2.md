# Retro-Informatics 3D

Dokumen acuan V2 untuk cabang v2/retro-3d. Keputusan di sini menggantikan aturan V1 tentang warna, bahasa, potret WebGL, dan larangan Three.js. Konten terverifikasi, navigasi dan rute statis tetap berlaku.

## Teenage Engineering Pop · 1A

| Token | Nilai | Peran |
| --- | --- | --- |
| --bg | #F4F1EA | Kertas |
| --surface | #FFFFFF | Bidang depan |
| --surface-muted | #EBE7DD | Bidang sekunder |
| --ink | #121212 | Teks dan kontrol |
| --accent-orange | #FF5500 | Aksi dan penanda |
| --accent-cobalt | #1D4ED8 | Pilihan aktif |
| --accent-yellow | #FFD400 | Label |
| --accent-green | #10B981 | Indikator perangkat |

Tulis antarmuka dan label aksesibilitas dalam bahasa Indonesia. Awali dari masalah pengguna, jelaskan solusi secara konkret, lalu sertakan bukti dan batasannya. Pertahankan nama produk, judul sertifikat, institusi, dan angka asli.

## Panggung hibrida 3D dan 2,5D

Astro menghasilkan konten HTML sebelum modul 3D dimuat. Satu kanvas WebGL2 persisten di beranda berada di belakang konten. Jika WebGL2 tidak tersedia atau pengguna membatasi gerakan, Hero menampilkan ilustrasi laptop SVG tanpa menggambar frame WebGL. Halaman studi kasus mandiri tidak memuat panggung. Tanpa React, R3F atau GLB.

| Titik kamera | Arah dan fungsi |
| --- | --- |
| Hero | Laptop grafit, kubus kode dan chip di sudut tiga perempat. Geser atau tekan panah kiri dan kanan untuk memutar laptop. Klik untuk mengganti tampilan Kode, Sistem dan Terminal. |
| Proyek | Kamera mengorbit mengikuti folio aktif. Kartrid di sisi kiri berganti label saat folio berikutnya menutupi separuh folio lama. Pantulan pada label mengikuti gerak dan sorotan penunjuk. |
| Arsip | Indeks proyek dengan pratinjau dan catatan pengembang selama peralihan dari kartrid ke meja sertifikat. |
| Sertifikasi | Pandangan tegak lurus ke meja. Grid meredup dan perangkat keluar dari bidang pandang. |
| Perjalanan | Kamera mundur. Horizon rendah di belakang foto. |
| Kontak | Sudut lebih landai di bawah judul dan terminal tautan kontak. |

Lenis dan ScrollTrigger berbagi ticker GSAP. Ukur batas saat refresh, gunakan posisi gulir absolut untuk interpolasi dua arah. Gambar ulang hanya saat diperlukan, maksimum 35 draw call per frame, DPR maksimum 1,75. Hentikan render saat diam, tab tersembunyi, dialog terbuka atau gerakan dibatasi. Lepas listener, observer, trigger, geometri, material, tekstur dan renderer saat halaman ditinggalkan.

Laptop memakai geometri gabungan untuk sasis, engsel dan komponen elektronik. Tombol berbagi satu InstancedMesh. workstationDisplay.ts melukis tiga tampilan ilustratif ke CanvasTexture sekali saat perakitan. Shader mengatur sapuan cahaya selama pembukaan layar dan pergantian mode. Terminal pada laptop adalah ilustrasi, sedangkan terminal di footer berisi tautan dan dialog kontak asli.

ScrollTrigger menangani gulir native. Lenis hanya meneruskan frame interpolasi. Saat refreshInit, scrollEngine.ts menyimpan posisi dan tinggi folio untuk navigasi, kedalaman tumpukan dan kamera. Setelah tampilan awal, requestIdleCallback memuat gambar beranda dengan prioritas rendah agar ukuran intrinsik tidak berubah saat gulir pertama. Pada layar sempit dan perangkat sentuh, langkah ini memerlukan estimasi koneksi 4g atau 3g dengan downlink minimal 2 Mbps. Koneksi lambat dan mode hemat data tetap memakai lazy loading bawaan. Saat gerakan dibatasi sejak awal, impor panggung 3D ditunda hingga preferensi berubah.

## Batas integrasi dan fase

1. **Selesai · Pondasi 3D dan Hero.** stage.ts mengatur siklus hidup, cameraWaypoints.ts mengatur POV, heroRig.ts membangun perangkat, retroGridShader.ts menggambar lantai.
2. **Selesai · Etalase proyek hibrida (opsi 3).** Sticky Depth Deck tetap mengatur tumpukan folio. cartridge.ts membuat satu kartrid prosedural di kamera yang sama. Kecepatan gulir dan hover mengatur kemiringan. Teks, WebP, slider COCO dan tautan studi kasus tetap di HTML. Di layar sempit atau saat gerakan dibatasi, navigasi warna dan folio tetap berfungsi tanpa kartrid 3D.
3. **Selesai · Harmoni visual 1A dan Bahasa Indonesia.** Arsip memakai baris spesifikasi. Sertifikasi memakai palet 1A tanpa mengubah mesin kamera, Vault, fokus atau gestur. Enam foto Perjalanan memakai label warna dan paralaks ringan. Inspeksi FLIP tetap terpisah dari WebGL. Kontak menyediakan tautan profil serta email yang bisa disalin. Lima studi kasus menyajikan masalah, solusi, implementasi, hasil dan batasan.
4. Validasi empat viewport, anggaran JS awal dan chunk terpisah, aksesibilitas, pemulihan konteks serta lima URL studi kasus. Deploy statis setelah persetujuan.

## Publikasi proyek

Di src/data/projects.ts, daftar flagships hanya mengambil entri catalog berstatus published. Etalase, navigasi antarproyek, pemetaan aset dan getStaticPaths memakai daftar yang sama. Tulis masalah di problem dan solusi di summary. Label hasil di reel.label opsional.

Noura Bouquet Studio (noura-bouquet) masih draft. Siapkan tangkapan layar 16:9 di public/images/projects/noura-bouquet.webp. Setelah kontennya disetujui, ubah hanya status entri itu dari 'draft' ke 'published' dan bangun ulang. Jika gambar belum tersedia, kartu menampilkan stack tanpa meminta berkas yang hilang.
