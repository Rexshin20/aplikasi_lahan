<?php

namespace App\Http\Controllers;

use App\Models\Komoditas;
use App\Models\Lahan;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LahanController extends Controller
{
    public function index(Request $request)
    {
        $items = Lahan::with('komoditas')->orderByDesc('id')->get();

        return view('lahan.index', [
            'items' => $items,
            'editItem' => $request->integer('edit') ? Lahan::find($request->integer('edit')) : null,
            'komoditasOptions' => Komoditas::orderBy('nama')->get(),
        ]);
    }

    public function create()
    {
        return view('lahan.form', [
            'item' => new Lahan(),
            'komoditas' => Komoditas::orderBy('nama')->get(),
        ]);
    }

    public function store(Request $request)
    {
        Lahan::create($this->validated($request));

        return redirect()->route('lahan.index')->with('sukses', 'Data lahan disimpan.');
    }

    public function edit(Lahan $lahan)
    {
        return view('lahan.form', [
            'item' => $lahan,
            'komoditas' => Komoditas::orderBy('nama')->get(),
        ]);
    }

    public function update(Request $request, Lahan $lahan)
    {
        $lahan->update($this->validated($request, $lahan));

        return redirect()->route('lahan.index')->with('sukses', 'Data lahan diperbarui.');
    }

    public function destroy(Lahan $lahan)
    {
        $jumlah = $lahan->musimTanam()->count();

        if ($jumlah > 0) {
            return back()->with(
                'gagal',
                "Lahan masih memiliki {$jumlah} catatan musim tanam. Hapus catatan musim tanam terlebih dahulu.",
            );
        }

        $lahan->delete();

        return back()->with('sukses', 'Data lahan dihapus.');
    }

    private function validated(Request $request, ?Lahan $lahan = null): array
    {
        return $request->validate([
            'nama' => ['required', 'string', 'max:100', Rule::unique('lahan', 'nama')->ignore($lahan?->id)],
            'pengelola' => 'required|string|max:100',
            'lokasi' => 'required|string|max:200',
            'pemilik' => 'required|string|max:100',
            'luas' => 'required|string|max:50',
            'komoditas_id' => 'nullable|integer|exists:komoditas,id',
        ]);
    }
}
