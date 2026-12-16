<?php

namespace Database\Seeders;

use App\Models\Komoditas;
use App\Models\Lahan;
use App\Models\MusimTanam;
use App\Models\Obat;
use Illuminate\Database\Seeder;

class DemoMusimSeeder extends Seeder
{
    public function run(): void
    {
        $komoditas = Komoditas::firstOrCreate(['nama' => 'Padi']);

        Obat::firstOrCreate(
            ['nama' => 'Insektisida Padi'],
            ['berat_bersih' => '1 liter'],
        );

        $daftarLahan = [
            'Sawah Utara' => ['Ahmad Suryana', 'Desa Margasari, Kec. Sukamaju', 'Pak Amin', '2,5 hektar'],
            'Kebun Selatan' => ['Siti Aminah', 'Desa Cempaka, Kec. Rajeg', 'Bu Rina', '1,75 hektar'],
            'Lahan Timur' => ['Budi Santoso', 'Kel. Sukahati, Kec. Cibinong', 'Pak Joko', '0,9 hektar'],
        ];

        foreach ($daftarLahan as $nama => [$pengelola, $lokasi, $pemilik, $luas]) {
            Lahan::firstOrCreate(
                ['nama' => $nama],
                [
                    'pengelola' => $pengelola,
                    'lokasi' => $lokasi,
                    'pemilik' => $pemilik,
                    'luas' => $luas,
                    'komoditas_id' => $komoditas->id,
                ],
            );
        }

        // [nama lahan, periode, tanggal mulai, tanggal panen, hasil panen, total biaya]
        $catatan = [
            ['Sawah Utara', '1/2026', '2026-01-05', '2026-04-20', 2000000, 1500000],
            ['Kebun Selatan', '2/2026', '2026-05-10', '2026-08-20', 1200000, 1500000],
            ['Lahan Timur', '1/2026', '2026-01-20', '2026-05-15', 900000, 600000],
            ['Sawah Utara', '2/2026', '2026-05-02', '2026-08-25', 2500000, 2100000],
            ['Kebun Selatan', '1/2026', '2026-01-15', '2026-04-18', 800000, 1100000],
        ];

        foreach ($catatan as [$namaLahan, $periode, $mulai, $panen, $hasil, $biaya]) {
            $lahan = Lahan::where('nama', $namaLahan)->first();
            if (! $lahan) {
                continue;
            }

            $musim = MusimTanam::firstOrCreate(
                ['lahan_id' => $lahan->id, 'periode' => $periode],
                ['tanggal_mulai' => $mulai, 'tanggal_panen' => $panen],
            );

            if ($musim->rincian()->exists()) {
                continue;
            }

            $musim->rincian()->createMany([
                ['jenis' => 'modal', 'tanggal' => $mulai, 'rincian' => 'Pencairan modal', 'nominal' => 500000],
                ['jenis' => 'hasil_panen', 'tanggal' => $panen, 'rincian' => 'Hasil Panen', 'nominal' => $hasil],
                ['jenis' => 'biaya_admin', 'tanggal' => $mulai, 'rincian' => 'Biaya produksi', 'nominal' => $biaya],
            ]);
        }
    }
}
