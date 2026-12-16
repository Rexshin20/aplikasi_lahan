@extends('layouts.app')

@section('title', ($item->exists ? 'Ubah' : 'Tambah') . ' Lahan · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('lahan.index') }}">Lahan</a> / {{ $item->exists ? 'Ubah Lahan' : 'Input Lahan' }}</div>
      <h1>Data Lahan</h1>
    </div>
  </div>

  <div class="card">
    <form method="POST" action="{{ $item->exists ? route('lahan.update', $item) : route('lahan.store') }}">
      @csrf
      @if ($item->exists)
        @method('PUT')
      @endif

      <h2>Identitas Lahan</h2>
      <p class="hint" style="margin:4px 0 20px">Isi data tetap milik lahan ini.</p>

      <div class="grid-2">
        <div class="field">
          <label for="nama">Nama Lahan</label>
          <input class="input" id="nama" name="nama" value="{{ old('nama', $item->nama) }}" required>
        </div>
        <div class="field">
          <label for="pengelola">Pengelola</label>
          <input class="input" id="pengelola" name="pengelola" value="{{ old('pengelola', $item->pengelola) }}" required>
        </div>
        <div class="field">
          <label for="lokasi">Lokasi Lahan</label>
          <input class="input" id="lokasi" name="lokasi" value="{{ old('lokasi', $item->lokasi) }}" required>
        </div>
        <div class="field">
          <label for="pemilik">Pemilik Lahan</label>
          <input class="input" id="pemilik" name="pemilik" value="{{ old('pemilik', $item->pemilik) }}" required>
        </div>
        <div class="field">
          <label for="luas">Luas Lahan</label>
          <input class="input" id="luas" name="luas" value="{{ old('luas', $item->luas) }}" placeholder="Contoh: 2,5 hektar" required>
        </div>
        <div class="field">
          <label for="komoditas_id">Jenis Tanaman</label>
          <select class="input" id="komoditas_id" name="komoditas_id">
            <option value="">-- Pilih Jenis Tanaman --</option>
            @foreach ($komoditas as $k)
              <option value="{{ $k->id }}" @selected((string) old('komoditas_id', $item->komoditas_id) === (string) $k->id)>{{ $k->nama }}</option>
            @endforeach
          </select>
          <div class="hint">Belum ada pilihan yang cocok? Tambah di <a href="{{ route('komoditas.index') }}">Jenis Tanaman</a>.</div>
        </div>
      </div>

      <div class="form-actions">
        <a class="btn outline" href="{{ route('lahan.index') }}">Batal</a>
        <button type="submit" class="btn">Simpan Lahan</button>
      </div>
    </form>
  </div>
@endsection
