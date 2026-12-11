export const fallbackStats = {
  clients: { value: '236', change: '+18,33%' },
  earnings: { value: '$18.306' },
  newProjects: { value: '1538', change: '-18,33%' },
  projects: { value: '864' },
}

export const fallbackLeaders = [
  { name: 'Hanna Gover', email: 'hgover@gmail.com', photo: '/images/leader-1.jpg', project: 'Elite Admin', team: ['DS', 'SS', 'RP'], status: 'Sedang Diuji', statusColor: 'bg-brand', weeks: 35, budget: '$96K' },
  { name: 'Daniel Kristeen', email: 'Kristeen@gmail.com', photo: '/images/leader-2.jpg', project: 'Real Homes WP Theme', team: ['DS', 'SS'], status: 'Selesai', statusColor: 'bg-success', weeks: 32, budget: '$85K' },
  { name: 'Julian Josephs', email: 'Josephs@gmail.com', photo: '/images/leader-3.jpg', project: 'MedicalPro WP Theme', team: ['DS', 'SS'], status: 'Selesai', statusColor: 'bg-brand', weeks: 29, budget: '$81K' },
  { name: 'Jan Petrovic', email: 'hgover@gmail.com', photo: '/images/leader-4.jpg', project: 'Hosting Press HTML', team: ['DS', 'SS', 'RP'], status: 'Sedang Berjalan', statusColor: 'bg-danger', weeks: 23, budget: '$80K' },
]

export const demoLahan = [
  { id: 1, nama: 'Sawah Utara', pengelola: 'Ahmad Suryana', lokasi: 'Desa Margasari, Kec. Sukamaju', pemilik: 'Pak Amin', luas: '2,5 hektar', komoditasId: 1, komoditas: 'Padi' },
  { id: 2, nama: 'Kebun Selatan', pengelola: 'Siti Aminah', lokasi: 'Desa Cempaka, Kec. Rajeg', pemilik: 'Bu Rina', luas: '1,75 hektar', komoditasId: 2, komoditas: 'Jagung' },
  { id: 3, nama: 'Lahan Timur', pengelola: 'Budi Santoso', lokasi: 'Kel. Sukahati, Kec. Cibinong', pemilik: 'Pak Joko', luas: '0,9 hektar', komoditasId: 3, komoditas: 'Cabai (Lombok)' },
]

export const demoKomoditas = [
  { id: 1, nama: 'Padi' },
  { id: 2, nama: 'Jagung' },
  { id: 3, nama: 'Cabai (Lombok)' },
]

export const demoObat = [
  { id: 1, nama: 'Insektisida Padi', beratBersih: '1 liter' },
  { id: 2, nama: 'Fungisida Jagung', beratBersih: '100 gram' },
  { id: 3, nama: 'Pupuk NPK', beratBersih: '50 kg' },
]

export const demoMusimTanam = [
  {
    id: 1,
    lahanId: 1,
    namaLahan: 'Sawah Utara',
    komoditas: 'Padi',
    tanggalMulai: '2026-01-05',
    tanggalPanen: '2026-04-20',
    periode: '1/2026',
    modals: [
      { id: 1, tanggal: '2026-01-10', rincian: 'Pencairan kantor pusat', nominal: 450000 },
      { id: 2, tanggal: '2026-01-18', rincian: 'Pencairan kantor pusat', nominal: 275000 },
    ],
    biayaAdmin: [{ id: 6, tanggal: '2026-01-04', rincian: 'Administrasi lahan', nominal: 25000 }],
    biayaSewaLahan: [{ id: 3, tanggal: '2026-01-03', rincian: 'Sewa lahan', nominal: 50000 }],
    sisaUangDitabungan: [],
    ujroh: [{ id: 4, tanggal: '2026-01-06', rincian: 'Jasa penggarap', nominal: 150000 }],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [],
    bisarohZakat: [],
    biayaSaprotan: [
      { id: 1, tanggal: '2026-01-15', namaObatAlat: 'Insektisida Padi', jumlah: 2, harga: 85000, total: 170000, keterangan: 'Untuk hama wereng', toko: 'Toko Tani Makmur' },
    ],
    pekerja: [
      { id: 7, tanggal: '2026-01-08', kegiatan: 'Bajak sawah', jumlahTenagaKerja: 4, upahPekerja: 100000, jumlahUpah: 400000 },
      { id: 8, tanggal: '2026-01-12', kegiatan: 'Tanam padi', jumlahTenagaKerja: 6, upahPekerja: 80000, jumlahUpah: 480000 },
    ],
  },
  {
    id: 2,
    lahanId: 2,
    namaLahan: 'Kebun Selatan',
    komoditas: 'Jagung',
    tanggalMulai: '2026-05-12',
    tanggalPanen: '2026-08-05',
    periode: '2/2026',
    modals: [{ id: 5, tanggal: '2026-05-15', rincian: 'Pencairan kantor pusat', nominal: 320000 }],
    biayaAdmin: [],
    biayaSewaLahan: [],
    sisaUangDitabungan: [],
    ujroh: [],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [],
    bisarohZakat: [],
    biayaSaprotan: [],
    pekerja: [],
  },
  {
    id: 3,
    lahanId: 3,
    namaLahan: 'Lahan Timur',
    komoditas: 'Cabai (Lombok)',
    tanggalMulai: '2026-01-20',
    tanggalPanen: '2026-05-15',
    periode: '1/2026',
    modals: [],
    biayaAdmin: [],
    biayaSewaLahan: [],
    sisaUangDitabungan: [],
    ujroh: [],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [],
    bisarohZakat: [],
    biayaSaprotan: [],
    pekerja: [],
  },
  {
    id: 4,
    lahanId: 1,
    namaLahan: 'Sawah Utara',
    komoditas: 'Padi',
    tanggalMulai: '2026-05-02',
    tanggalPanen: '2026-08-25',
    periode: '2/2026',
    modals: [{ id: 7, tanggal: '2026-05-06', rincian: 'Pencairan kantor pusat', nominal: 600000 }],
    biayaAdmin: [],
    biayaSewaLahan: [{ id: 8, tanggal: '2026-05-01', rincian: 'Sewa lahan', nominal: 50000 }],
    sisaUangDitabungan: [],
    ujroh: [{ id: 9, tanggal: '2026-05-03', rincian: 'Jasa penggarap', nominal: 150000 }],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [{ id: 10, tanggal: '2026-08-25', rincian: 'Hasil Panen', nominal: 2000000 }],
    bisarohZakat: [],
    biayaSaprotan: [],
    pekerja: [
      { id: 9, tanggal: '2026-05-10', kegiatan: 'Tanam padi', jumlahTenagaKerja: 5, upahPekerja: 80000, jumlahUpah: 400000 },
    ],
  },
]
