-- Jalankan lewat MySQL: mysql -u root -p < backend/schema.sql
CREATE DATABASE IF NOT EXISTS aplikasi_lahan
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE aplikasi_lahan;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL DEFAULT 'Admin Koperasi',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dashboard_stats (
  stat_key VARCHAR(50) PRIMARY KEY,
  value VARCHAR(50) NOT NULL,
  change_value VARCHAR(20) NULL
);

CREATE TABLE IF NOT EXISTS leaders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL,
  photo VARCHAR(255) NOT NULL,
  project VARCHAR(150) NOT NULL,
  members VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  status_color VARCHAR(50) NOT NULL,
  weeks INT NOT NULL,
  budget VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS komoditas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lahan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE,
  pengelola VARCHAR(100) NOT NULL,
  lokasi VARCHAR(200) NOT NULL,
  pemilik VARCHAR(100) NOT NULL,
  luas VARCHAR(50) NOT NULL,
  komoditas_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS musim_tanam (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lahan_id INT NOT NULL,
  tanggal_mulai DATE NULL,
  tanggal_panen DATE NULL,
  periode VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unik_lahan_periode (lahan_id, periode),
  CONSTRAINT fk_musim_lahan FOREIGN KEY (lahan_id) REFERENCES lahan(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS musim_tanam_rincian (
  id INT AUTO_INCREMENT PRIMARY KEY,
  musim_tanam_id INT NOT NULL,
  jenis VARCHAR(50) NOT NULL,
  tanggal DATE NOT NULL,
  rincian VARCHAR(255) NOT NULL,
  nominal DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unik_rincian (musim_tanam_id, jenis, tanggal, rincian),
  CONSTRAINT fk_rincian_musim FOREIGN KEY (musim_tanam_id) REFERENCES musim_tanam(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS musim_tanam_pekerja (
  id INT AUTO_INCREMENT PRIMARY KEY,
  musim_tanam_id INT NOT NULL,
  tanggal DATE NOT NULL,
  kegiatan VARCHAR(255) NOT NULL,
  jumlah_tenaga_kerja INT NOT NULL,
  upah_pekerja DECIMAL(15,2) NOT NULL,
  jumlah_upah DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unik_pekerja (musim_tanam_id, tanggal, kegiatan),
  CONSTRAINT fk_pekerja_musim FOREIGN KEY (musim_tanam_id) REFERENCES musim_tanam(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS musim_tanam_saprotan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  musim_tanam_id INT NOT NULL,
  tanggal DATE NOT NULL,
  nama_obat_alat VARCHAR(255) NOT NULL,
  jumlah DECIMAL(15,2) NOT NULL,
  harga DECIMAL(15,2) NOT NULL,
  total DECIMAL(15,2) NOT NULL,
  keterangan VARCHAR(255) NULL,
  toko VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unik_saprotan (musim_tanam_id, tanggal, nama_obat_alat),
  CONSTRAINT fk_saprotan_musim FOREIGN KEY (musim_tanam_id) REFERENCES musim_tanam(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS obat (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE,
  berat_bersih VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
