@extends('layouts.app')

@section('title', 'Catat Musim Tanam · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('musim.index') }}">Aplikasi</a> / Catat Musim Tanam</div>
      <h1>Catat Musim Tanam</h1>
      <p class="sub">Catatan modal, biaya, hasil panen, dan tenaga kerja per musim tanam.</p>
    </div>
    <a class="btn" href="{{ route('musim.create') }}"><i data-feather="plus"></i> Tambah Catatan</a>
  </div>

  <div class="card">
    <div class="card-head">
      <h2>Daftar Musim Tanam</h2>
      <label class="table-search">
        <i data-feather="search"></i>
        <input type="search" data-filter="#tabelMusim" placeholder="Cari lahan, musim, tanggal...">
      </label>
    </div>
    <div class="table-wrap">
      <table class="tabel" id="tabelMusim">
        <thead>
          <tr>
            <th>Lahan</th>
            <th>Musim</th>
            <th>Tanggal Tanam</th>
            <th>Tanggal Panen</th>
            <th class="num">Total Modal</th>
            <th class="num">Total Biaya</th>
            <th class="num">Laba/Rugi</th>
            <th class="num">Modal Akhir</th>
            <th style="text-align:right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          @forelse ($items as $item)
            @php $r = $item->ringkasan(); @endphp
            <tr>
              <td>
                <strong>{{ $item->lahan?->nama ?? '-' }}</strong>
                @if ($item->lahan?->komoditas)
                  <div class="small muted">{{ $item->lahan->komoditas->nama }}</div>
                @endif
              </td>
              <td class="nowrap">{{ label_musim($item->periode) }}</td>
              <td class="nowrap">{{ tanggal_panjang($item->tanggal_mulai) }}</td>
              <td class="nowrap">{{ tanggal_panjang($item->tanggal_panen) }}</td>
              <td class="num">{{ rupiah($r['totalModal']) }}</td>
              <td class="num">{{ rupiah($r['totalBiaya']) }}</td>
              <td class="num" style="color: {{ $r['labaRugi'] > 0 ? '#187446' : ($r['labaRugi'] < 0 ? '#d81b48' : 'inherit') }}">
                {{ rupiah($r['labaRugi']) }}
              </td>
              <td class="num">{{ rupiah($r['modalAkhir']) }}</td>
              <td>
                <div class="row-actions" style="justify-content:flex-end">
                  <a class="icon-btn edit" href="{{ route('musim.edit', $item) }}" title="Ubah" aria-label="Ubah"><i data-feather="edit-2"></i></a>
                  <a class="icon-btn laporan" href="{{ route('musim.laporan', $item) }}" title="Laporan" aria-label="Laporan"><i data-feather="file-text"></i></a>
                  <form method="POST" action="{{ route('musim.destroy', $item) }}"
                        onsubmit="return confirm('Hapus catatan musim tanam {{ $item->periode }} untuk lahan {{ $item->lahan?->nama }}?')">
                    @csrf
                    @method('DELETE')
                    <button type="submit" class="icon-btn hapus" title="Hapus" aria-label="Hapus"><i data-feather="trash-2"></i></button>
                  </form>
                </div>
              </td>
            </tr>
          @empty
            <tr><td colspan="9" class="kosong">Belum ada catatan musim tanam.</td></tr>
          @endforelse
        </tbody>
      </table>
    </div>
  </div>
@endsection
