# Deploy Laravel ke cPanel Jagoan Hosting

Aplikasi Laravel ada di root repo (`~/aplikasi-lahan`). Butuh PHP 8.1+ dan MySQL, tanpa Node.js.

## 1. Database

cPanel > MySQL Database Wizard:
1. Buat database `lahan` (jadi `bmtcind1_lahan`).
2. Buat user + password.
3. User ditambahkan ke database dengan ALL PRIVILEGES.

## 2. Ambil kode dari GitHub

```bash
cd ~
git clone https://github.com/Rexshin20/aplikasi_lahan.git aplikasi-lahan
cd aplikasi-lahan
```

Kalau folder `aplikasi-lahan` sudah ada:

```bash
cd ~/aplikasi-lahan
git pull
```

## 3. PHP dan Composer

- cPanel > MultiPHP Manager: pastikan domain/subdomain memakai PHP 8.1 atau lebih baru.
- Cek `composer --version`. Kalau belum ada, install composer di terminal cPanel atau upload folder `vendor/` hasil `composer install` dari laptop.

## 4. Konfigurasi .env

```bash
cd ~/aplikasi-lahan
cp .env.example .env
nano .env
```

Sesuaikan:

```env
APP_URL=https://lahan.bmtcindebarokah.web.id
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=bmtcind1_lahan
DB_USERNAME=bmtcind1_lahan
DB_PASSWORD=password-database
ADMIN_PASSWORD=password-admin-kuat
```

Lalu:

```bash
composer install --no-dev --optimize-autoloader
php artisan key:generate
```

## 5. Tabel dan data awal

Kalau database baru (kosong):

```bash
php artisan migrate --force
php artisan db:seed --force
```

Kalau database ini bekas versi Next.js (tabel `lahan`, `musim_tanam`, dll sudah ada): jangan jalankan migrate, strukturnya sama. Isi `.env` saja lalu lanjut. Login awal `admin` dengan password admin lama.

## 6. Document Root subdomain

cPanel > Domains > Manage pada `lahan.bmtcindebarokah.web.id`:

- Document Root: `/home/bmtcind1/aplikasi-lahan/public`
- Save.

Semua akses lewat folder `public`, bukan root Laravel.

Kalau subdomain ini sebelumnya dipakai Node.js App (versi Next.js): Setup Node.js App > **Destroy application**, dan isi `public_html/lahan` lama boleh dihapus.

## 7. Permission folder

```bash
cd ~/aplikasi-lahan
chmod -R 775 storage bootstrap/cache
```

## 8. Cek

Buka `https://lahan.bmtcindebarokah.web.id`.

- Halaman login muncul.
- Login `admin` / `ADMIN_PASSWORD`.
- Tambah lahan dan musim tanam.

Kalau error 500, cek `storage/logs/laravel.log`.

## 9. Update berikutnya

```bash
cd ~/aplikasi-lahan
git pull
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan optimize:clear
```

Backup database dulu kalau ada perubahan tabel.

## 10. Backup

```bash
mysqldump -u bmtcind1_lahan -p bmtcind1_lahan > backup-lahan.sql
```
