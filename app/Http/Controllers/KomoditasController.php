<?php

namespace App\Http\Controllers;

use App\Models\Komoditas;
use App\Models\Lahan;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class KomoditasController extends Controller
{
    public function index(Request $request)
    {
        $edit = $request->integer('edit');

        return view('komoditas.index', [
            'items' => Komoditas::orderBy('nama')->get(),
            'editItem' => $edit ? Komoditas::find($edit) : null,
        ]);
    }

    public function create()
    {
        return view('komoditas.form', ['item' => new Komoditas()]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100', Rule::unique('komoditas', 'nama')],
        ]);

        Komoditas::create($data);

        return redirect()->route('komoditas.index')->with('sukses', 'Jenis tanaman ditambahkan.');
    }

    public function edit(Komoditas $komoditas)
    {
        return view('komoditas.form', ['item' => $komoditas]);
    }

    public function update(Request $request, Komoditas $komoditas)
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100', Rule::unique('komoditas', 'nama')->ignore($komoditas->id)],
        ]);

        $komoditas->update($data);

        return redirect()->route('komoditas.index')->with('sukses', 'Jenis tanaman diperbarui.');
    }

    public function destroy(Komoditas $komoditas)
    {
        Lahan::where('komoditas_id', $komoditas->id)->update(['komoditas_id' => null]);
        $komoditas->delete();

        return back()->with('sukses', 'Jenis tanaman dihapus.');
    }
}
