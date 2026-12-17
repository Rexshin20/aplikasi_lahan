<?php

namespace App\Http\Controllers;

use App\Exports\LaporanExcel;
use App\Models\MusimTanam;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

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

    public function excel(Request $request, MusimTanam $musim)
    {
        $musim->load(['lahan.komoditas', 'rincian', 'pekerja', 'saprotan']);

        $judul = (string) $request->query('judul', 'hasilAkhir');
        $valid = collect(self::SECTIONS)->pluck('kunci')->contains($judul);

        if ($judul !== 'hasilAkhir' && ! $valid) {
            $judul = 'hasilAkhir';
        }

        $spreadsheet = LaporanExcel::buat($musim, $judul, self::SECTIONS);
        $nama = 'Laporan-' . Str::slug(
            ($musim->lahan?->nama ?? 'lahan') . '-' . $musim->periode . '-' . $judul,
        ) . '.xlsx';

        $tmp = tempnam(sys_get_temp_dir(), 'laporan') . '.xlsx';
        (new Xlsx($spreadsheet))->save($tmp);
        $spreadsheet->disconnectWorksheets();

        return response()->download($tmp, $nama, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ])->deleteFileAfterSend(true);
    }
}
