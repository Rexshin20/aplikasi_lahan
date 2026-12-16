@extends('layouts.app')

@section('title', 'Obat/Saprotan · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('lahan.index') }}">Lahan</a> / View Obat/Saprotan</div>
      <h1>Data Obat/Saprotan</h1>
      <p class="sub">Daftar obat dan alat yang dipakai di biaya saprotan.</p>
    </div>
    <button type="button" class="btn" data-modal-open="modalObat"><i data-feather="plus"></i> Tambah Obat/Saprotan</button>
  </div>

  <div class="card">
    <div class="card-head">
      <h2>Daftar Obat/Saprotan</h2>
      <label class="table-search">
        <i data-feather="search"></i>
        <input type="search" data-filter="#tabelObat" placeholder="Cari obat atau alat...">
      </label>
    </div>
    <div class="table-wrap">
      <table class="tabel" id="tabelObat">
        <thead>
          <tr><th>Nama Obat/Alat</th><th>Berat Bersih</th><th style="text-align:right">Aksi</th></tr>
        </thead>
        <tbody>
          @forelse ($items as $item)
            <tr>
              <td><strong>{{ $item->nama }}</strong></td>
              <td>{{ $item->berat_bersih }}</td>
              <td>
                <div class="row-actions" style="justify-content:flex-end">
                  <a class="icon-btn edit" href="{{ route('obat.index', ['edit' => $item->id]) }}" title="Ubah" aria-label="Ubah {{ $item->nama }}"><i data-feather="edit-2"></i></a>
                  <form method="POST" action="{{ route('obat.destroy', $item) }}" onsubmit="return confirm('Hapus {{ $item->nama }}?')">
                    @csrf
                    @method('DELETE')
                    <button type="submit" class="icon-btn hapus" title="Hapus" aria-label="Hapus {{ $item->nama }}"><i data-feather="trash-2"></i></button>
                  </form>
                </div>
              </td>
            </tr>
          @empty
            <tr><td colspan="3" class="kosong">Belum ada data obat/saprotan.</td></tr>
          @endforelse
        </tbody>
      </table>
    </div>
  </div>

  <div class="modal-backdrop" id="modalObat" @if ($editItem || $errors->any()) data-auto-open @endif>
    <div class="modal" style="max-width:520px" role="dialog" aria-modal="true" aria-labelledby="judulModalObat">
      <div class="modal-head">
        <h2 id="judulModalObat">{{ $editItem ? 'Ubah Obat/Saprotan' : 'Tambah Obat/Saprotan' }}</h2>
        <button type="button" class="modal-close" data-modal-close aria-label="Tutup">&times;</button>
      </div>
      <form method="POST" action="{{ $editItem ? route('obat.update', $editItem) : route('obat.store') }}">
        @csrf
        @if ($editItem)
          @method('PUT')
        @endif
        <div class="modal-body">
          <div class="field">
            <label for="namaObat">Nama Obat/Alat</label>
            <input class="input" id="namaObat" name="nama" value="{{ old('nama', $editItem->nama ?? '') }}" placeholder="Contoh: Insektisida Padi" required>
          </div>
          <div class="field">
            <label for="beratBersih">Berat Bersih</label>
            <input class="input" id="beratBersih" name="berat_bersih" value="{{ old('berat_bersih', $editItem->berat_bersih ?? '') }}" placeholder="Contoh: 1 liter" required>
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
