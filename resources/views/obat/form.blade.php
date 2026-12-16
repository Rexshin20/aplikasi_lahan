@extends('layouts.app')

@section('title', ($item->exists ? 'Ubah' : 'Tambah') . ' Obat/Saprotan · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('lahan.index') }}">Lahan</a> / {{ $item->exists ? 'Ubah Obat/Saprotan' : 'Input Obat/Saprotan' }}</div>
      <h1>Data Obat/Saprotan</h1>
    </div>
  </div>

  <div class="card">
    <form method="POST" action="{{ $item->exists ? route('obat.update', $item) : route('obat.store') }}">
      @csrf
      @if ($item->exists)
        @method('PUT')
      @endif

      <h2>Identitas Obat/Saprotan</h2>
      <p class="hint" style="margin:4px 0 20px">Data obat atau alat yang dipakai pada biaya saprotan.</p>

      <div class="grid-2">
        <div class="field">
          <label for="nama">Nama Obat/Alat</label>
          <input class="input" id="nama" name="nama" value="{{ old('nama', $item->nama) }}" required>
        </div>
        <div class="field">
          <label for="berat_bersih">Berat Bersih</label>
          <input class="input" id="berat_bersih" name="berat_bersih" value="{{ old('berat_bersih', $item->berat_bersih) }}" placeholder="Contoh: 1 liter" required>
        </div>
      </div>

      <div class="form-actions">
        <a class="btn outline" href="{{ route('obat.index') }}">Kembali</a>
        <button type="submit" class="btn"><i data-feather="save"></i> Simpan</button>
      </div>
    </form>
  </div>
@endsection
