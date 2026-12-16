<?php

namespace App\Http\Controllers;

use App\Models\MusimTanam;
use Illuminate\Http\Request;

class LaporanController extends Controller
{
    public const SECTIONS = [
        ['kunci' => 'pembiayaan', 'label' => 'Modal'],
        ['kunci' => 'biayaAdmin', 'label' => 'Biaya Admin'],
        ['kunci' => 'ujrohPelunasan', 'label' => 'Ujroh & Pelunasan'],
        ['kunci' => 'pekerja', 'label' => 'Biaya Pekerja'],
        ['kunci' => 'saprotan', 'label' => 'Biaya Saprotan'],
        ['kunci' => 'operasional', 'label' => 'Biaya Operasional'],
        ['kunci' => 'bisaroh', 'label' => 'Bisaroh & Zakat'],
    ];

    public function show(Request $request, MusimTanam $musim)
    {
        $musim->load(['lahan.komoditas', 'rincian', 'pekerja', 'saprotan']);

        $judul = (string) $request->query('judul', 'hasilAkhir');
        $valid = collect(self::SECTIONS)->pluck('kunci')->contains($judul);

        if ($judul !== 'hasilAkhir' && ! $valid) {
            $judul = 'hasilAkhir';
        }

        return view('laporan.show', [
            'musim' => $musim,
            'judul' => $judul,
            'sections' => self::SECTIONS,
            'ringkasan' => $musim->ringkasan(),
        ]);
    }
}
