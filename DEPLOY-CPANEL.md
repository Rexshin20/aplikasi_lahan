# Deploy ke cPanel Jagoan Hosting

Aplikasi ini butuh **Node.js + MySQL**. Tampilannya ada di `frontend/`, API-nya ada di `backend/`.

## 1. Siapkan database di cPanel

1. Masuk cPanel > **MySQL Database Wizard**.
2. Buat database, misalnya `cinde_lahan`. Nama lengkapnya biasanya `usernamecpanel_lahan`.
3. Buat user database dan password kuat.
4. Tambahkan user ke database dengan **ALL PRIVILEGES**.
5. Catat `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`.

`DB_HOST` biasanya `localhost`. Nama database dan user harus ditulis lengkap dengan prefix cPanel, bukan hanya `aplikasi_lahan`.

## 2. Siapkan Node.js

Di cPanel > **Setup Node.js App**:

- Node.js version: pilih yang tersedia, minimal **18.18**, lebih baik **20 LTS** atau lebih baru.
- Application mode: **Production**.
- Application root: folder tempat backend diupload, misalnya `aplikasi-lahan-backend`.
- Application URL: pilih domain/subdomain API, misalnya `api.domain.com`.
- Application startup file: **`server.js`**.

Cek versi Node.js dari terminal cPanel:

```bash
node --version
node -e "console.log(typeof fetch)"
```

Perintah kedua harus menampilkan `function`. Kalau `fetch` belum tersedia, backend tidak akan bisa dijalankan versi ini.

Jalankan dari terminal cPanel atau SSH:

```bash
cd ~/path/ke/aplikasi-lahan-backend
npm install --omit=dev
```

Kalau paket hosting tidak menyediakan **Setup Node.js App**, backend tidak bisa jalan di situ. Minta provider mengaktifkannya atau pakai VPS.

## 3. Isi environment variable backend

Buat file `backend/.env` atau isi environment variable lewat Setup Node.js App.

```env
PORT=5000
JWT_SECRET=isi-string-acak-panjang-minimal-32-karakter

DB_HOST=localhost
DB_PORT=3306
DB_USER=usernamecpanel_userdb
DB_PASSWORD=password-database
DB_NAME=usernamecpanel_lahan
DB_CREATE_DATABASE=false
DB_SEED_ON_START=false

DB_CONNECTION_LIMIT=5
DB_CONNECT_TIMEOUT=10000

ADMIN_PASSWORD=ganti-password-admin-kuat
```

`DB_CREATE_DATABASE=false` dipakai karena database sudah dibuat lewat cPanel. Jangan buat database lewat aplikasi.

## 4. Buat tabel dan data awal

Dari folder backend:

```bash
npm run setup
```

Perintah ini membuat tabel dari `schema.sql` dan mengisi data awal. Setelah itu backend akan membuat tabel juga saat start, jadi restart aplikasi aman.

Kalau setup gagal, cek:

- Nama database dan user di `.env` sudah lengkap dengan prefix cPanel.
- User sudah ditambahkan ke database dengan ALL PRIVILEGES.
- `DB_HOST` dan `DB_PORT` sesuai informasi provider.
- Database server mengizinkan koneksi dari akun hosting tersebut.

Alternatif manual: pilih database di **phpMyAdmin**, lalu import `backend/schema.sql`. Setelah itu jalankan `npm run seed`.

## 5. Upload backend

Upload isi folder `backend/` ke application root Node.js. File yang wajib ada:

- `server.js`
- `db.js`
- `schema.sql`
- `seed.js`
- `setup.js`
- `package.json`
- `.env`

`node_modules/` tidak perlu diupload kalau bisa menjalankan `npm install` di server.

## 6. Build dan upload frontend

Kalau frontend dan backend memakai domain berbeda, buat `frontend/.env`:

```env
VITE_API_URL=https://api.domain.com
```

Lalu build:

```bash
cd frontend
npm install
npm run build
```

Upload isi folder `frontend/dist/` ke `public_html/` atau document root domain utama. `index.html` harus berada langsung di document root.

Kalau frontend dan backend berada di satu domain yang sama, proxy `/api` ke port backend. Konfigurasi proxy mengikuti fitur hosting. Kalau tidak ada proxy, pakai subdomain API dan `VITE_API_URL` seperti di atas.

## 7. Restart dan cek

Restart Node.js App dari cPanel, lalu buka:

```text
https://api.domain.com/api/health
```

Hasil yang diharapkan:

```json
{"ok":true,"database":"terkonfigurasi"}
```

Kalau hasilnya `mode demo`, aplikasi belum memakai MySQL. Data yang masuk akan hilang saat restart.

Login awal:

- Username: `admin`
- Password: nilai `ADMIN_PASSWORD` saat `npm run setup`, default `admin123`

Ganti password admin setelah aplikasi dipakai.

## 8. Domain dan struktur yang disarankan

- Frontend: `https://domain.com`
- Backend API: `https://api.domain.com`
- Database: MySQL dari cPanel yang sama

SSL/HTTPS bisa diaktifkan lewat **SSL/TLS Status** atau AutoSSL di cPanel.

## 9. Setelah aplikasi berjalan

Matikan seed otomatis di production:

```env
DB_SEED_ON_START=false
```

Backup database secara berkala lewat cPanel > **Backup** atau `mysqldump`:

```bash
mysqldump -u USER -p NAMA_DATABASE > backup-lahan.sql
```

Restart backend setelah mengubah environment variable. Jangan mengandalkan mode demo untuk data asli.
