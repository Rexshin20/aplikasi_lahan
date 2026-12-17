# Aplikasi Lahan

Aplikasi pencatatan lahan dan musim tanam untuk koperasi: modal, biaya, hasil panen, ringkasan laba/rugi, dan laporan siap cetak A4.

Dibangun dengan **Laravel 10** (PHP 8.1+) dan **MySQL**.

## Fitur

- Login admin (session).
- Halaman akun: lihat akun aktif dan ganti password admin.
- Dasbor: ringkasan data, grafik Laba/Rugi per musim tanam (ApexCharts), dan catatan terbaru.
- Data lahan: nama, pengelola, lokasi, pemilik, luas, jenis tanaman.
- Master jenis tanaman dan obat/saprotan.
- Catat musim tanam: modal, hasil panen, biaya admin, sewa lahan, ujroh & pelunasan, pekerja, saprotan, operasional, bisaroh & zakat.
- Ringkasan otomatis: Total Modal, Total Biaya, Laba/Rugi, Modal Akhir.
- Laporan per musim tanam: Hasil Akhir atau satu rincian, siap dicetak/simpan PDF (A4).

## Kebutuhan

- PHP 8.1 atau lebih baru (dengan ekstensi pdo_mysql)
- Composer
- MySQL / MariaDB

## Menjalankan di lokal

```bash
composer install
cp .env.example .env
# isi DB_HOST, DB_DATABASE, DB_USERNAME, DB_PASSWORD di .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Buka `http://127.0.0.1:8000`.

Login awal: `admin` / `ADMIN_PASSWORD` (default `admin123`).

## Tes

```bash
php artisan test
```

## Struktur

```
app/            Controller, model, provider
app/helpers.php Format rupiah, tanggal, judul musim
config/         Konfigurasi Laravel
database/       Migration dan seeder
public/         Document root (index.php, CSS, JS, gambar)
resources/views Template Blade (layout, halaman, laporan)
routes/web.php  Routing aplikasi
tests/          Tes otomatis
```

## Deploy

Panduan deploy ke cPanel ada di `LARAVEL-DEPLOY.md`.
