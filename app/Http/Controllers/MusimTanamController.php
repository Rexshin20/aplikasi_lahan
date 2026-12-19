<?php

namespace App\Http\Controllers;

use App\Models\Lahan;
use App\Models\MusimTanam;
use App\Models\Obat;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MusimTanamController extends Controller
{
    private const LABEL = [
        'modal' => 'Modal',
        'biaya_admin' => 'Biaya Admin',
        'biaya_sewa_lahan' => 'Biaya Sewa Lahan',
        'biaya_operasional' => 'Biaya Operasional',
        'hasil_panen' => 'Hasil Panen',
        'ujroh' => 'Ujroh & Pelunasan',
        'bisaroh_zakat' => 'Bisaroh & Zakat',
    ];

    public function index()
    {
        $items = MusimTanam::with(['lahan.komoditas', 'rincian', 'pekerja', 'saprotan'])
            ->orderByDesc('id')
            ->get();

        return view('musim.index', compact('items'));
    }

    public function create()
    {
        return view('musim.form', [
            'item' => new MusimTanam(),
            'lahanOptions' => Lahan::with('komoditas')->orderBy('nama')->get(),
            'obatOptions' => Obat::orderBy('nama')->get(),
        ]);
    }

    public function edit(MusimTanam $musim)
    {
        $musim->load(['rincian', 'pekerja', 'saprotan']);

        return view('musim.form', [
            'item' => $musim,
            'lahanOptions' => Lahan::with('komoditas')->orderBy('nama')->get(),
            'obatOptions' => Obat::orderBy('nama')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $musim = new MusimTanam();
        $this->simpan($request, $musim);

        if ($request->expectsJson()) {
            return response()->json([
                'id' => $musim->id,
                'updateUrl' => route('musim.update', $musim),
                'editUrl' => route('musim.edit', $musim),
                'message' => 'Catatan musim tanam disimpan.',
            ]);
        }

        return redirect()->route('musim.index')->with('sukses', 'Catatan musim tanam disimpan.');
    }

    public function update(Request $request, MusimTanam $musim)
    {
        $this->simpan($request, $musim);

        if ($request->expectsJson()) {
            return response()->json([
                'id' => $musim->id,
                'updateUrl' => route('musim.update', $musim),
                'editUrl' => route('musim.edit', $musim),
                'message' => 'Catatan musim tanam diperbarui.',
            ]);
        }

        return redirect()->route('musim.index')->with('sukses', 'Catatan musim tanam diperbarui.');
    }

    public function destroy(MusimTanam $musim)
    {
        $musim->delete();

        return back()->with('sukses', 'Catatan musim tanam dihapus.');
    }

    private function simpan(Request $request, MusimTanam $musim): void
    {
        $validated = $request->validate([
            'lahanId' => 'required|integer|exists:lahan,id',
            'musim' => 'required|integer|min:1|max:99',
            'tahun' => 'required|integer|min:1900|max:2999',
            'tanggalMulai' => 'required|date',
            'tanggalPanen' => 'nullable|date|after_or_equal:tanggalMulai',
        ], [
            'tanggalPanen.after_or_equal' => 'Tanggal panen tidak boleh sebelum tanggal mulai tanam.',
        ]);

        $periode = $validated['musim'] . '/' . $validated['tahun'];
        $lahanId = (int) $validated['lahanId'];
        $tanggalMulai = $validated['tanggalMulai'];

        $sudahAda = MusimTanam::where('lahan_id', $lahanId)
            ->where('periode', $periode)
            ->when($musim->exists, fn ($q) => $q->where('id', '!=', $musim->id))
            ->exists();

        if ($sudahAda) {
            throw ValidationException::withMessages([
                'periode' => "Musim {$validated['musim']} tahun {$validated['tahun']} sudah tercatat untuk lahan ini.",
            ]);
        }

        $groups = [
            'modal' => $this->rows($request->input('modals', []), 'Modal'),
            'biaya_admin' => $this->rows($request->input('biayaAdmin', []), 'Biaya Admin'),
            'biaya_sewa_lahan' => $this->single($request->input('biayaSewaLahan'), 'Biaya Sewa Lahan', $tanggalMulai),
            'biaya_operasional' => $this->rows($request->input('biayaOperasional', []), 'Biaya Operasional'),
            'hasil_panen' => $this->single($request->input('hasilPanen'), 'Hasil Panen', $tanggalMulai),
            'ujroh' => $this->rows($request->input('ujrohPelunasan', []), 'Ujroh & Pelunasan'),
            'pelunasan' => [],
            'bisaroh_zakat' => $this->rows($request->input('bisarohZakat', []), 'Bisaroh & Zakat'),
        ];
        $pekerja = $this->pekerjaRows($request->input('pekerja', []));
        $saprotan = $this->saprotanRows($request->input('biayaSaprotan', []));

        try {
            DB::transaction(function () use ($musim, $validated, $periode, $groups, $pekerja, $saprotan) {
                $musim->fill([
                    'lahan_id' => $validated['lahanId'],
                    'tanggal_mulai' => $validated['tanggalMulai'],
                    'tanggal_panen' => $validated['tanggalPanen'],
                    'periode' => $periode,
                ])->save();

                $musim->rincian()->delete();
                $musim->pekerja()->delete();
                $musim->saprotan()->delete();

                foreach ($groups as $jenis => $rows) {
                    foreach ($rows as $row) {
                        $musim->rincian()->create(['jenis' => $jenis] + $row);
                    }
                }
                foreach ($pekerja as $row) {
                    $musim->pekerja()->create($row);
                }
                foreach ($saprotan as $row) {
                    $musim->saprotan()->create($row);
                }
            });
        } catch (QueryException $error) {
            if (str_contains($error->getMessage(), 'Duplicate')) {
                throw ValidationException::withMessages([
                    'form' => 'Ada baris rincian yang dobel (tanggal, rincian, dan nominal sama). Hapus salah satunya.',
                ]);
            }
            throw $error;
        }
    }

    private function rows($input, string $label): array
    {
        $list = [];

        foreach ((array) $input as $row) {
            $tanggal = trim((string) ($row['tanggal'] ?? ''));
            $rincian = trim((string) ($row['rincian'] ?? ''));
            $nominal = (float) preg_replace('/[^\d]/', '', (string) ($row['nominal'] ?? ''));

            if ($tanggal === '' && $rincian === '' && $nominal == 0.0) {
                continue;
            }
            if ($tanggal === '' || $rincian === '' || $nominal <= 0) {
                throw ValidationException::withMessages([
                    'form' => "Lengkapi tanggal, rincian, dan nominal pada: {$label}.",
                ]);
            }

            $list[] = ['tanggal' => $tanggal, 'rincian' => $rincian, 'nominal' => $nominal];
        }

        return $list;
    }

    private function single($nominal, string $label, string $tanggal): array
    {
        $nilai = (float) preg_replace('/[^\d]/', '', (string) $nominal);

        return $nilai > 0 ? [['tanggal' => $tanggal, 'rincian' => $label, 'nominal' => $nilai]] : [];
    }

    private function pekerjaRows($input): array
    {
        $list = [];

        foreach ((array) $input as $row) {
            $tanggal = trim((string) ($row['tanggal'] ?? ''));
            $kegiatan = trim((string) ($row['kegiatan'] ?? ''));
            $jumlah = (int) preg_replace('/[^\d]/', '', (string) ($row['jumlahTenagaKerja'] ?? ''));
            $upah = (float) preg_replace('/[^\d]/', '', (string) ($row['upahPekerja'] ?? ''));

            if ($tanggal === '' && $kegiatan === '' && $jumlah === 0 && $upah == 0.0) {
                continue;
            }
            if ($tanggal === '' || $kegiatan === '' || $jumlah <= 0 || $upah <= 0) {
                throw ValidationException::withMessages([
                    'form' => 'Lengkapi tanggal, kegiatan, jumlah tenaga kerja, dan upah pada: Biaya Pekerja.',
                ]);
            }

            $list[] = [
                'tanggal' => $tanggal,
                'kegiatan' => $kegiatan,
                'jumlah_tenaga_kerja' => $jumlah,
                'upah_pekerja' => $upah,
                'jumlah_upah' => $jumlah * $upah,
            ];
        }

        return $list;
    }

    private function saprotanRows($input): array
    {
        $list = [];

        foreach ((array) $input as $row) {
            $tanggal = trim((string) ($row['tanggal'] ?? ''));
            $nama = trim((string) ($row['namaObatAlat'] ?? ''));
            $jumlah = (float) preg_replace('/[^\d]/', '', (string) ($row['jumlah'] ?? ''));
            $harga = (float) preg_replace('/[^\d]/', '', (string) ($row['harga'] ?? ''));

            if ($tanggal === '' && $nama === '' && $jumlah == 0.0 && $harga == 0.0) {
                continue;
            }
            if ($tanggal === '' || $nama === '' || $jumlah <= 0 || $harga <= 0) {
                throw ValidationException::withMessages([
                    'form' => 'Lengkapi tanggal, obat/alat, jumlah, dan harga pada: Biaya Saprotan.',
                ]);
            }

            $list[] = [
                'tanggal' => $tanggal,
                'nama_obat_alat' => $nama,
                'jumlah' => $jumlah,
                'harga' => $harga,
                'total' => $jumlah * $harga,
                'keterangan' => trim((string) ($row['keterangan'] ?? '')),
                'toko' => trim((string) ($row['toko'] ?? '')),
            ];
        }

        return $list;
    }
}
