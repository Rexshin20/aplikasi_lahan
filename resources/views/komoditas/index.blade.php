@extends('layouts.app')

@section('title', 'Master Data Jenis Tanaman · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('lahan.index') }}">Lahan</a> / Jenis Tanaman</div>
      <h1>Master Data Jenis Tanaman</h1>
      <p class="sub">Kelola jenis tanaman, misalnya padi, jagung, atau kedelai.</p>
    </div>
    <button type="button" class="btn" data-modal-open="modalKomoditas"><i data-feather="plus"></i> Tambah Jenis Tanaman</button>
  </div>

  <div class="card">
    <div class="card-head">
      <h2>Daftar Jenis Tanaman</h2>
      <label class="table-search">
        <i data-feather="search"></i>
        <input type="search" data-filter="#tabelKomoditas" placeholder="Cari jenis tanaman...">
      </label>
    </div>
    <div class="table-wrap">
      <table class="tabel" id="tabelKomoditas">
        <thead>
          <tr>
            <th>Nama Jenis Tanaman</th>
            <th style="text-align:right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          @forelse ($items as $item)
            <tr>
              <td><strong>{{ $item->nama }}</strong></td>
              <td>
                <div class="row-actions" style="justify-content:flex-end">
                  <a class="icon-btn edit" href="{{ route('komoditas.index', ['edit' => $item->id]) }}" title="Ubah" aria-label="Ubah {{ $item->nama }}"><i data-feather="edit-2"></i></a>
                  <form method="POST" action="{{ route('komoditas.destroy', $item) }}"
                        onsubmit="return confirm('Hapus jenis tanaman {{ $item->nama }}? Lahan yang memakainya menjadi tanpa jenis tanaman.')">
                    @csrf
                    @method('DELETE')
                    <button type="submit" class="icon-btn hapus" title="Hapus" aria-label="Hapus {{ $item->nama }}"><i data-feather="trash-2"></i></button>
                  </form>
                </div>
              </td>
            </tr>
          @empty
            <tr><td colspan="2" class="kosong">Belum ada jenis tanaman.</td></tr>
          @endforelse
        </tbody>
      </table>
    </div>
  </div>

  <div class="modal-backdrop" id="modalKomoditas" @if ($editItem || $errors->any()) data-auto-open @endif>
    <div class="modal" style="max-width:480px" role="dialog" aria-modal="true" aria-labelledby="judulModalKomoditas">
      <div class="modal-head">
        <h2 id="judulModalKomoditas">{{ $editItem ? 'Ubah Jenis Tanaman' : 'Tambah Jenis Tanaman' }}</h2>
        <button type="button" class="modal-close" data-modal-close aria-label="Tutup">&times;</button>
      </div>
      <form method="POST" action="{{ $editItem ? route('komoditas.update', $editItem) : route('komoditas.store') }}">
        @csrf
        @if ($editItem)
          @method('PUT')
        @endif
        <div class="modal-body">
          <div class="field">
            <label for="namaKomoditas">Nama Jenis Tanaman</label>
            <input class="input" id="namaKomoditas" name="nama" value="{{ old('nama', $editItem->nama ?? '') }}" placeholder="Contoh: Padi" required>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn outline" data-modal-close>Batal</button>
          <button type="submit" class="btn"><i data-feather="save"></i> Simpan</button>
        </div>
      </form>
    </div>
  </div>
@endsection
