@extends('layouts.app')

@section('title', 'Lahan · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('lahan.index') }}">Lahan</a> / View Lahan</div>
      <h1>Data Lahan</h1>
      <p class="sub">Identitas lahan: nama, pengelola, lokasi, pemilik, luas, dan jenis tanaman.</p>
    </div>
    <button type="button" class="btn" data-modal-open="modalLahan"><i data-feather="plus"></i> Tambah Lahan</button>
  </div>

  <div class="card">
    <div class="card-head">
      <h2>Daftar Lahan</h2>
      <label class="table-search">
        <i data-feather="search"></i>
        <input type="search" data-filter="#tabelLahan" placeholder="Cari lahan, pengelola, pemilik...">
      </label>
    </div>
    <div class="table-wrap">
      <table class="tabel" id="tabelLahan">
        <thead>
          <tr>
            <th>Nama Lahan</th>
            <th>Jenis Tanaman</th>
            <th>Pengelola</th>
            <th>Lokasi Lahan</th>
            <th>Pemilik Lahan</th>
            <th>Luas Lahan</th>
            <th style="text-align:right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          @forelse ($items as $item)
            <tr>
              <td class="nowrap"><strong>{{ $item->nama }}</strong></td>
              <td>{{ $item->komoditas->nama ?? '-' }}</td>
              <td>{{ $item->pengelola }}</td>
              <td>{{ $item->lokasi }}</td>
              <td>{{ $item->pemilik }}</td>
              <td class="nowrap">{{ $item->luas }}</td>
              <td>
                <div class="row-actions" style="justify-content:flex-end">
                  <a class="icon-btn edit" href="{{ route('lahan.index', ['edit' => $item->id]) }}" title="Ubah" aria-label="Ubah {{ $item->nama }}"><i data-feather="edit-2"></i></a>
                  <form method="POST" action="{{ route('lahan.destroy', $item) }}"
                        onsubmit="return confirm('Hapus lahan {{ $item->nama }}?')">
                    @csrf
                    @method('DELETE')
                    <button type="submit" class="icon-btn hapus" title="Hapus" aria-label="Hapus {{ $item->nama }}"><i data-feather="trash-2"></i></button>
                  </form>
                </div>
              </td>
            </tr>
          @empty
            <tr><td colspan="7" class="kosong">Belum ada data lahan.</td></tr>
          @endforelse
        </tbody>
      </table>
    </div>
  </div>

  <div class="modal-backdrop" id="modalLahan" @if ($editItem || $errors->any()) data-auto-open @endif>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="judulModalLahan">
      <div class="modal-head">
        <h2 id="judulModalLahan">{{ $editItem ? 'Ubah Lahan' : 'Tambah Lahan' }}</h2>
        <button type="button" class="modal-close" data-modal-close aria-label="Tutup">&times;</button>
      </div>
      <form method="POST" action="{{ $editItem ? route('lahan.update', $editItem) : route('lahan.store') }}">
        @csrf
        @if ($editItem)
          @method('PUT')
        @endif
        <div class="modal-body">
          <div class="grid-2">
            <div class="field">
              <label for="nama">Nama Lahan</label>
              <input class="input" id="nama" name="nama" value="{{ old('nama', $editItem->nama ?? '') }}" placeholder="Contoh: Sawah Utara" required>
            </div>
            <div class="field">
              <label for="pengelola">Pengelola</label>
              <input class="input" id="pengelola" name="pengelola" value="{{ old('pengelola', $editItem->pengelola ?? '') }}" placeholder="Nama pengelola lahan" required>
            </div>
            <div class="field">
              <label for="lokasi">Lokasi Lahan</label>
              <input class="input" id="lokasi" name="lokasi" value="{{ old('lokasi', $editItem->lokasi ?? '') }}" placeholder="Desa, kecamatan, kota" required>
            </div>
            <div class="field">
              <label for="pemilik">Pemilik Lahan</label>
              <input class="input" id="pemilik" name="pemilik" value="{{ old('pemilik', $editItem->pemilik ?? '') }}" placeholder="Nama pemilik lahan" required>
            </div>
            <div class="field">
              <label for="luas">Luas Lahan</label>
              <input class="input" id="luas" name="luas" value="{{ old('luas', $editItem->luas ?? '') }}" placeholder="Contoh: 2,5 hektar" required>
            </div>
            <div class="field">
              <label for="komoditas_id">Jenis Tanaman</label>
              <select class="input" id="komoditas_id" name="komoditas_id">
                <option value="">-- Pilih Jenis Tanaman --</option>
                @foreach ($komoditasOptions as $k)
                  <option value="{{ $k->id }}" @selected((string) old('komoditas_id', $editItem->komoditas_id ?? '') === (string) $k->id)>{{ $k->nama }}</option>
                @endforeach
              </select>
            </div>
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
