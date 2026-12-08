# Aplikasi Lahan - React + Tailwind + Express/MySQL

Versi baru dari template FreeDash yang **tampilannya tetap sama**, hanya teknologinya yang diganti:

- Tampilan: React + Tailwind CSS (utility Tailwind murni, tanpa Bootstrap/jQuery)
- Backend: Node.js + Express + MySQL
- Bahasa teks UI: Bahasa Indonesia
- Halaman yang dibuat: **Dasbor**, **Masuk**, **Lahan**, **Catat Musim Tanam**, dan **Obat/Saprotan** (landing page dihapus sesuai permintaan)

Folder lama `src/` (template Bootstrap asli) sudah dihapus. `package.zip` masih disimpan sebagai arsip referensi.
File gambar asli sudah disalin ke `frontend/public/images/`.

## 0. Cara paling singkat (dari root)

Dari folder utama proyek, jalankan:

```bash
npm install:all   # hanya perlu sekali, kalau node_modules belum ada
npm run dev       # menyalakan MySQL, backend :5000, dan frontend :5173 sekaligus
```

Tekan `Ctrl+C` untuk menghentikan keduanya. Kalau ingin menjalankan satu per satu, ikuti bagian 1 dan 2 di bawah.

Catatan PowerShell: kalau muncul error `npm.ps1 cannot be loaded because running scripts is disabled`, pakai `npm.cmd run dev` (atau `npm.cmd install:all`). Alternatif permanen: jalankan `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` sekali, lalu `npm run dev` seperti biasa.

## 1. Menjalankan Frontend

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173. Halaman awal akan mengarah ke `/login`.

Akun demo (tanpa MySQL pun bisa masuk): **admin** / **admin123**.

Build produksi:

```bash
npm run build
npm run preview
```

## 2. Menjalankan Backend (Express + MySQL)

```bash
cd backend
copy .env.example .env
npm install
```

Isi `.env` sesuai MySQL Anda, lalu cukup jalankan:

```bash
npm.cmd run dev     # http://localhost:5000
```

Kalau dijalankan dari folder utama dengan `npm run dev`, script akan mencoba menyalakan service MySQL lokal lebih dulu, lalu menunggu port `DB_PORT` siap. Setelah itu backend otomatis membuat database, menjalankan `schema.sql`, dan mengisi data awal. Kalau service MySQL tidak ditemukan, tidak bisa dinyalakan, atau koneksinya gagal, backend otomatis memakai mode demo supaya aplikasi tetap bisa dipakai. Perintah `npm.cmd run setup:db` dari folder utama tetap tersedia kalau database mau disiapkan tanpa menjalankan server.

Kalau `DB_HOST` dikosongkan **atau MySQL tidak bisa dijangkau**, backend otomatis berjalan dalam **mode demo** (tetap merespons endpoint dengan data statis).

Endpoint yang tersedia:

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/health` | Status server dan database |
| POST | `/api/auth/login` | Masuk, mengembalikan JWT |
| GET | `/api/auth/me` | Data akun (butuh Bearer token) |
| GET | `/api/dashboard/stats` | Angka kartu dasbor |
| GET | `/api/dashboard/leaders` | Data tabel pemimpin |
| GET | `/api/lahan` | Daftar master data lahan |
| POST | `/api/lahan` | Tambah lahan |
| PUT | `/api/lahan/:id` | Ubah lahan |
| DELETE | `/api/lahan/:id` | Hapus lahan |
| GET | `/api/musim-tanam` | Daftar catatan musim tanam |
| POST | `/api/musim-tanam` | Tambah catatan musim tanam |
| PUT | `/api/musim-tanam/:id` | Ubah catatan musim tanam |
| DELETE | `/api/musim-tanam/:id` | Hapus catatan musim tanam |
| GET | `/api/obat` | Daftar master data obat/saprotan |
| POST | `/api/obat` | Tambah obat/saprotan |
| PUT | `/api/obat/:id` | Ubah obat/saprotan |
| DELETE | `/api/obat/:id` | Hapus obat/saprotan |

Frontend sudah memakai proxy Vite `/api → http://localhost:5000`. Untuk memakai alamat lain, isi `frontend/.env` dengan `VITE_API_URL=https://alamat-backend`.

## 2b. Master Data Lahan dan Catat Musim Tanam

Menu **Komponen → Lahan** memiliki dua anak: **View Lahan** (`/lahan/view`) dan **Input Lahan** (`/lahan/input`). Master jenis tanamnya dikelola di menu **Komponen → Master Jenis Tanaman** (`/lahan/komoditas`) — dari form Catat Musim Tanam ada link ke sana, dan dari form Input Lahan jenis tanaman baru bisa ditambah langsung lewat pilihan **+ Tambah jenis tanaman baru...** di dropdown Jenis Tanaman. Isinya hanya identitas lahan: **nama lahan, pengelola, lokasi lahan, pemilik lahan, luas lahan, dan jenis tanaman** (misalnya Padi, Jagung, atau Cabai/Lombok, dipilih dari Master Jenis Tanaman). Lahan yang masih memiliki catatan musim tanam tidak bisa dihapus; hapus dulu catatan musim tanamnya supaya data tidak ikut terhapus.

Menu **Aplikasi → Catat Musim Tanam** (`/aplikasi/musim-tanam`) berisi tabel + form untuk mencatat kegiatan musim tanam. Bagian identitas usaha tani memakai dropdown yang diambil dari master data Lahan. Field utamanya: **identitas usaha tani, musim tanam, tanggal mulai tanam, dan tanggal panen**. Nomor musim tanam diisi bebas (ada saran cepat 1 sampai 12, bisa juga lebih besar dari 12) dan tahun diisi terpisah; keduanya disimpan sebagai periode `1/2026`. Di dropdown pilihan lahan, tabel, dan laporan, nama lahan ditampilkan bersama jenis tanamannya (misalnya `Sawah Utara — Padi` atau `Lahan Timur — Cabai (Lombok)`) supaya jenis tanamnya langsung ketahuan. Di bawah dropdown lahan di form ada link **Atur di Master Jenis Tanaman** menuju halaman master jenis tanaman.

Di bawah field utama ada dua kelompok: **Modal** dan **Biaya**. Grup **Modal** berisi **Pembiayaan**, **Sisa Uang di Tabungan**, dan **Hasil Panen**. Grup **Biaya** berisi **Biaya Admin**, **Biaya Sewa Lahan**, **Ujroh & Pelunasan**, **Biaya Pekerja**, **Biaya Saprotan**, **Biaya Operasional**, dan **Bisaroh & Zakat**. Pembiayaan berisi pencairan modal, misalnya `Kantor pusat` atau `Modal kantor sendiri`. **Sisa Uang di Tabungan**, **Biaya Sewa Lahan**, dan **Hasil Panen** hanya berisi satu field **nominal**. Nominal ditampilkan dengan pemisah ribuan, misalnya `Rp 5.000`. Bagian **Pembiayaan**, **Biaya Admin**, **Ujroh & Pelunasan**, **Biaya Operasional**, dan **Bisaroh & Zakat** memakai baris **tanggal, rincian, dan nominal** dan bisa ditambah berkali-kali.

Bagian **Biaya Saprotan** berisi baris dengan **tanggal, nama obat/alat, jumlah, harga, total, keterangan, dan toko**. Nama obat/alat dipilih dari dropdown yang memuat data halaman **Obat/Saprotan**. Harga ditampilkan dengan pemisah ribuan, misalnya `Rp 5.000`. Total dihitung otomatis dari jumlah dikali harga. Keterangan dan toko boleh dikosongkan. Tombol **Tambah Biaya Saprotan** bisa dipakai berkali-kali.

Bagian **Biaya Pekerja** juga bisa ditambah banyak. Tiap baris berisi **tanggal, kegiatan, jumlah tenaga kerja, upah pekerja, dan jumlah upah**. Upah pekerja ditampilkan dengan pemisah ribuan, misalnya `Rp 5.000`. Jumlah upah dihitung otomatis dari jumlah tenaga kerja dikali upah pekerja. Tiap bagian menampilkan total otomatis. Form juga menampilkan **Total Modal** (Pembiayaan + Hasil Panen), **Total Biaya** (Biaya Admin, Biaya Sewa Lahan, Ujroh & Pelunasan, Biaya Pekerja, Biaya Saprotan, Biaya Operasional, dan Bisaroh & Zakat), **Laba/Rugi** (Hasil Panen - Total Biaya), dan **Modal Akhir** (Total Modal - Total Biaya) di paling bawah setelah bagian Biaya; urutan paling bawahnya **Total Biaya**, lalu **Laba/Rugi**, lalu **Modal Akhir**. Tabel Catat Musim Tanam menampilkan kolom **Total Modal**, **Sisa Uang di Tabungan**, **Total Hasil Panen**, **Total Biaya Admin**, **Total Biaya Sewa Lahan**, **Total Ujroh & Pelunasan**, **Total Biaya Pekerja**, **Total Biaya Saprotan**, **Total Biaya Operasional**, **Total Bisaroh & Zakat**, **Laba/Rugi**, dan **Modal Akhir**. Laporan juga menampilkan **Laba/Rugi** sebelum **Modal Akhir**. Biaya Sewa Lahan hanya nominal tunggal, jadi di laporan ia tampil di Ringkasan Keuangan saja tanpa tabel rincian; tabel rincian di laporan hanya untuk kelompok yang memang berisi baris tanggal/rincian/nominal. Sebelum mencetak PDF, bagian rincian yang ikut dicetak bisa dipilih lewat dropdown **Pilih Judul** di toolbar laporan (di dropdown itu tinggal pilih judulnya: **Hasil Akhir** hanya menampilkan kop (lambang Koperasi Indonesia di kiri dan logo Cinde Barokah Sejahtera di kanan), judul, Identitas, Ringkasan Keuangan, dan tanda tangan tanpa rincian, atau satu rincian tertentu yang hanya menampilkan rincian itu tanpa kop, judul, Identitas, Ringkasan, dan tanda tangan).

Bagian rincian selain pekerja dan saprotan disimpan di tabel `musim_tanam_rincian` dengan kolom `jenis` bertipe `VARCHAR(50)`. Nilai yang dipakai: `modal`, `biaya_admin`, `biaya_sewa_lahan`, `biaya_operasional`, `hasil_panen`, `ujroh`, `pelunasan`, `sisa_uang_ditabungan`, dan `bisaroh_zakat`. Data lama dari `musim_tanam_modal` otomatis dipindahkan ke tabel baru saat backend start dengan MySQL, lalu tabel lama dihapus. Data lama berjenis `ujroh_pelunasan` tetap dibaca sebagai `ujroh`, dan di form Ujroh dan Pelunasan kini jadi satu kelompok **Ujroh & Pelunasan**. Data Biaya Pekerja disimpan di tabel `musim_tanam_pekerja`. Data Biaya Saprotan disimpan di tabel `musim_tanam_saprotan` dengan kolom `tanggal`, `nama_obat_alat`, `jumlah`, `harga`, `total`, `keterangan`, dan `toko`. Semua data ikut tersimpan saat catatan dibuat atau diubah, dan ikut terhapus saat catatan dihapus. Field lanjutan seperti tanaman dan status belum ada. Mode demo menyimpan data ini di memori kalau MySQL tidak tersedia.

## 2c. Master Data Obat/Saprotan

Menu **Komponen → Obat/Saprotan** mengikuti pola menu Lahan, dengan anak **View Obat/Saprotan** (`/obat/view`) dan **Input Obat/Saprotan** (`/obat/input`). Field yang dicatat hanya **nama obat/saprotan** dan **berat bersih**. Keduanya wajib diisi. Berat bersih berupa teks bebas, misalnya `1 liter`, `100 gram`, atau `50 kg`.

Tanpa MySQL, data obat/saprotan ikut tersimpan di memori dalam mode demo. Dengan MySQL, jalankan ulang `schema.sql` dan `npm run seed` agar tabel `obat` tersedia. Kalau tabel `obat` lama masih ada, hapus dulu dengan `DROP TABLE IF EXISTS obat;` sebelum menjalankan kedua perintah itu. Halaman View Obat/Saprotan memakai tombol pensil dan tempat sampah seperti View Lahan, sedangkan Input Obat/Saprotan memakai form yang sama untuk tambah dan ubah data lewat query `?edit=id`.

## 3. Struktur

```
frontend/
  src/
    components/  Sidebar, Topbar, ikon Feather, grafik SVG, LahanLayout, LahanTable/Form, MusimTanamTable/Form, RincianSaprotanForm, ObatTable/Form
    pages/       Dashboard.jsx, Login.jsx, ViewLahan.jsx, InputLahan.jsx, MusimTanam.jsx, ViewObat.jsx, InputObat.jsx
    lib/api.js   pemanggil API + JWT
    index.css    tema Tailwind (warna/font template lama)
  public/images/ aset gambar dari package.zip
backend/
  server.js      route Express
  db.js          koneksi pool MySQL
  schema.sql     struktur database
  seed.js        data awal
```

Catatan: grafik donut/batang/garis/peta dibuat dengan SVG agar tidak memakai jQuery/c3/Chartist, sementara warna, jarak, font, dan susunan elemen mengikuti template lama.
