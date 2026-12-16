@extends('layouts.app')

@section('title', ($item->exists ? 'Ubah' : 'Tambah') . ' Jenis Tanaman · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('lahan.index') }}">Lahan</a> / <a href="{{ route('komoditas.index') }}">Jenis Tanaman</a> / {{ $item->exists ? 'Ubah' : 'Input' }}</div>
      <h1>Master Data Jenis Tanaman</h1>
    </div>
  </div>

  <div class="card">
    <form method="POST" action="{{ $item->exists ? route('komoditas.update', $item) : route('komoditas.store') }}">
      @csrf
      @if ($item->exists)
        @method('PUT')
      @endif

      <h2>{{ $item->exists ? 'Ubah Jenis Tanaman' : 'Tambah Jenis Tanaman' }}</h2>
      <p class="hint" style="margin:4px 0 20px">Nama jenis tanaman, misalnya Padi, Jagung, atau Cabai (Lombok).</p>

      <div class="field" style="max-width:420px">
        <label for="nama">Nama Jenis Tanaman</label>
        <input class="input" id="nama" name="nama" value="{{ old('nama', $item->nama) }}" placeholder="Contoh: Padi" required>
      </div>

      <div class="form-actions">
        <a class="btn outline" href="{{ route('komoditas.index') }}">Kembali</a>
        <button type="submit" class="btn"><i data-feather="save"></i> {{ $item->exists ? 'Simpan Perubahan' : 'Tambah' }}</button>
      </div>
    </form>
  </div>
@endsection
