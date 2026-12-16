<?php

namespace App\Http\Controllers;

use App\Models\Obat;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ObatController extends Controller
{
    public function index(Request $request)
    {
        $edit = $request->integer('edit');

        return view('obat.index', [
            'items' => Obat::orderByDesc('id')->get(),
            'editItem' => $edit ? Obat::find($edit) : null,
        ]);
    }

    public function create()
    {
        return view('obat.form', ['item' => new Obat()]);
    }

    public function store(Request $request)
    {
        Obat::create($this->validated($request));

        return redirect()->route('obat.index')->with('sukses', 'Data obat/saprotan disimpan.');
    }

    public function edit(Obat $obat)
    {
        return view('obat.form', ['item' => $obat]);
    }

    public function update(Request $request, Obat $obat)
    {
        $obat->update($this->validated($request, $obat));

        return redirect()->route('obat.index')->with('sukses', 'Data obat/saprotan diperbarui.');
    }

    public function destroy(Obat $obat)
    {
        $obat->delete();

        return back()->with('sukses', 'Data obat/saprotan dihapus.');
    }

    private function validated(Request $request, ?Obat $obat = null): array
    {
        return $request->validate([
            'nama' => ['required', 'string', 'max:100', Rule::unique('obat', 'nama')->ignore($obat?->id)],
            'berat_bersih' => 'required|string|max:50',
        ]);
    }
}
