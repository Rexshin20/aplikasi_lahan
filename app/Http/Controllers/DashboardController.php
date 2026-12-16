<?php

namespace App\Http\Controllers;

use App\Models\Lahan;
use App\Models\MusimTanam;
use App\Models\Obat;

class DashboardController extends Controller
{
    public function index()
    {
        $semuaMusim = MusimTanam::with(['lahan.komoditas', 'rincian', 'pekerja', 'saprotan'])
            ->orderBy('id')
            ->get();

        $jam = now()->hour;
        $sapaan = $jam < 11 ? 'Selamat pagi' : ($jam < 15 ? 'Selamat siang' : ($jam < 18 ? 'Selamat sore' : 'Selamat malam'));

        return view('dashboard', [
            'recent' => $semuaMusim->sortByDesc('id')->take(4)->values(),
            'grafik' => $this->grafikLabaRugi($semuaMusim),
            'sapaan' => $sapaan,
            'jumlahLahan' => Lahan::count(),
            'jumlahMusim' => $semuaMusim->count(),
            'jumlahObat' => Obat::count(),
        ]);
    }

    private function grafikLabaRugi($daftar): ?array
    {
        if ($daftar->isEmpty()) {
            return null;
        }

        return $daftar->map(fn ($m) => [
            'label' => ($m->lahan?->nama ?? '-') . ' · ' . label_musim($m->periode),
            'kategori' => $m->periode,
            'nilai' => (float) $m->ringkasan()['labaRugi'],
        ])->values()->all();
    }
}
