@extends('layouts.laporan')

@section('title', 'Laporan ' . label_musim($musim->periode) . ' · Aplikasi Lahan')

@php
  $koperasi = [
      'nama' => 'KOPERASI KONSUMEN CINDE BAROKAH SEJAHTERA',
      'ahu' => 'AHU-0004655.AH.01.29.TAHUN 2026',
      'nik' => '3523070230034',
      'nib' => '2105260044023',
      'telepon' => '085177421819',
      'email' => 'konsumencindebarokahsejahtera@gmail.com',
      'alamat' => 'Ds. Plumpung, RT.005/RW.004, Ds. Sumurcinde, Kec. Soko, Kab. Tuban',
      'direktur' => 'SUDIONO',
  ];

  $r = $ringkasan;
  $hasilAkhir = $judul === 'hasilAkhir';
  $rincianUjroh = $musim->ujroh->concat($musim->pelunasan)->sortBy('tanggal')->values();
  $labelTerpilih = collect($sections)->firstWhere('kunci', $judul)['label'] ?? '';

  $ringkasanRows = [
      ['label' => 'Modal', 'value' => $r['totalPembiayaan'], 'kelas' => ''],
      ['label' => 'Hasil Panen', 'value' => $r['totalHasilPanen'], 'kelas' => ''],
      ['label' => 'Total Modal', 'value' => $r['totalModal'], 'kelas' => 'total'],
      ['label' => 'Biaya Admin', 'value' => $r['totalAdmin'], 'kelas' => ''],
      ['label' => 'Biaya Sewa Lahan', 'value' => $r['totalSewa'], 'kelas' => ''],
      ['label' => 'Ujroh & Pelunasan', 'value' => $r['totalUjrohPelunasan'], 'kelas' => ''],
      ['label' => 'Biaya Pekerja', 'value' => $r['totalPekerja'], 'kelas' => ''],
      ['label' => 'Biaya Saprotan', 'value' => $r['totalSaprotan'], 'kelas' => ''],
      ['label' => 'Biaya Operasional', 'value' => $r['totalOperasional'], 'kelas' => ''],
      ['label' => 'Bisaroh & Zakat', 'value' => $r['totalBisaroh'], 'kelas' => ''],
      ['label' => 'Total Biaya', 'value' => $r['totalBiaya'], 'kelas' => 'total'],
      ['label' => 'Laba/Rugi', 'value' => $r['labaRugi'], 'kelas' => $r['labaRugi'] > 0 ? 'laba' : ($r['labaRugi'] < 0 ? 'rugi' : '')],
      ['label' => 'Modal Akhir', 'value' => $r['modalAkhir'], 'kelas' => 'final'],
  ];
@endphp

@section('content')
  <div class="laporan-page">
    <header class="laporan-toolbar no-print">
      <div class="laporan-toolbar-inner">
        <a class="tombol" href="{{ route('musim.index') }}">&larr; Kembali</a>
        <div class="toolbar-info">
          <div class="judul">Laporan {{ $musim->lahan?->nama ?? '-' }} · {{ $musim->periode }}</div>
          <div class="ket">Pratinjau laporan. Klik Cetak lalu pilih Simpan sebagai PDF.</div>
        </div>
        <label class="pilih-judul">
          Pilih Judul
          <select onchange="window.location = this.value">
            <option value="{{ route('musim.laporan', ['musim' => $musim, 'judul' => 'hasilAkhir']) }}" @selected($hasilAkhir)>Hasil Akhir</option>
            @foreach ($sections as $section)
              @if ($section['kunci'] !== 'sisaUang')
                <option value="{{ route('musim.laporan', ['musim' => $musim, 'judul' => $section['kunci']]) }}" @selected($judul === $section['kunci'])>{{ $section['label'] }}</option>
              @endif
            @endforeach
          </select>
        </label>
        <button type="button" class="tombol" onclick="window.print()">Cetak / Simpan PDF</button>
        <a class="tombol outline" href="{{ route('musim.excel', ['musim' => $musim, 'judul' => $judul]) }}">Export Excel</a>
      </div>
    </header>

    <div class="laporan-sheet">
      @if ($hasilAkhir)
        <header class="laporan-kop">
          <div class="laporan-kop-bar">
            <img class="laporan-kop-logo" src="{{ asset('images/logo-koperasi-indonesia.webp') }}" alt="Lambang Koperasi Indonesia">
            <div class="laporan-kop-teks">
              <h1 class="laporan-kop-nama">{{ $koperasi['nama'] }}</h1>
              <p class="laporan-kop-baris laporan-kop-baris--tebal">{{ $koperasi['ahu'] }}</p>
              <p class="laporan-kop-baris laporan-kop-baris--tebal">NIK : {{ $koperasi['nik'] }} - NIB : {{ $koperasi['nib'] }}</p>
              <p class="laporan-kop-baris">Telepon : {{ $koperasi['telepon'] }}, e-mail : {{ $koperasi['email'] }}</p>
              <p class="laporan-kop-baris laporan-kop-baris--miring">{{ $koperasi['alamat'] }}</p>
            </div>
            <img class="laporan-kop-logo laporan-kop-logo--cinde" src="{{ asset('images/logo-cinde.jpeg') }}" alt="Logo Koperasi Konsumen Cinde Barokah Sejahtera">
          </div>
        </header>

        <div class="laporan-title">
          Laporan Usaha Tani {{ $musim->lahan?->komoditas->nama ?? 'Padi' }} &ndash; {{ judul_musim($musim->periode) }}
          <br>
          Lahan {{ $musim->lahan?->nama ?? '-' }}
        </div>

        <section class="laporan-section laporan-section--first laporan-section--identitas">
          <h2 class="laporan-section-title">Identitas Usaha Tani</h2>
          <table class="laporan-identitas">
            <tbody>
              @foreach ([
                  ['Nama kelompok/pengelola', $musim->lahan?->pengelola ?? '-'],
                  ['Lokasi lahan', $musim->lahan?->lokasi ?? '-'],
                  ['Pemilik lahan', $musim->lahan?->pemilik ?? '-'],
                  ['Luas lahan (ha)', $musim->lahan?->luas ?? '-'],
                  ['Jenis Tanaman', $musim->lahan?->komoditas->nama ?? '-'],
                  ['Tanggal mulai tanam', tanggal_panjang($musim->tanggal_mulai, true)],
                  ['Tanggal panen', tanggal_panjang($musim->tanggal_panen, true)],
                  ['Periode/tahun', $musim->periode],
              ] as [$label, $value])
                <tr>
                  <th>{{ $label }}</th>
                  <td class="laporan-identitas-colon">:</td>
                  <td>{{ $value }}</td>
                </tr>
              @endforeach
            </tbody>
          </table>
        </section>

        <section class="laporan-section laporan-section--ringkasan">
          <h2 class="laporan-section-title">Ringkasan Keuangan</h2>
          <table class="laporan-ringkasan">
            <tbody>
              @foreach ($ringkasanRows as $row)
                <tr class="{{ $row['kelas'] }}">
                  <td>{{ $row['label'] }}</td>
                  <td class="nominal">
                    <span class="laporan-ringkasan-nominal-inner">
                      <span class="laporan-ringkasan-rupiah">Rp</span>
                      <span class="laporan-ringkasan-angka">{{ angka_laporan($row['value']) }}</span>
                    </span>
                  </td>
                </tr>
              @endforeach
            </tbody>
          </table>
        </section>

        <div class="laporan-signature">
          <p>Tuban, {{ tanggal_panjang(now()) }}</p>
          <p>{{ $koperasi['nama'] }}</p>
          <p>Direktur</p>
          <div class="laporan-signature-space"></div>
          <p class="laporan-signature-name">{{ $koperasi['direktur'] }}</p>
        </div>
      @else
        @php $judulKuning = in_array($labelTerpilih, ['Modal', 'Biaya Admin', 'Ujroh & Pelunasan', 'Biaya Pekerja', 'Biaya Saprotan', 'Biaya Operasional', 'Bisaroh & Zakat'], true); @endphp
        <section class="laporan-section">
          <h2 class="laporan-section-title {{ $judulKuning ? 'laporan-section-title--kuning' : '' }}">{{ $labelTerpilih }}</h2>

          @if ($judul === 'pembiayaan')
            @include('laporan.partials.rincian', ['rows' => $musim->modals, 'label' => 'Rincian'])
          @elseif ($judul === 'biayaAdmin')
            @include('laporan.partials.rincian', ['rows' => $musim->biayaAdmin, 'label' => 'Rincian'])
          @elseif ($judul === 'ujrohPelunasan')
            @include('laporan.partials.rincian', ['rows' => $rincianUjroh, 'label' => 'Rincian'])
          @elseif ($judul === 'pekerja')
            <table class="laporan-table">
              <thead>
                <tr>
                  <th style="width:5%;text-align:center">No.</th>
                  <th style="width:21%">Hari/Tanggal</th>
                  <th style="width:30%">Kegiatan</th>
                  <th style="width:12%;text-align:right">Jumlah Tenaga Kerja</th>
                  <th style="width:15%;text-align:right">Upah Pekerja</th>
                  <th style="width:17%;text-align:right">Jumlah Upah</th>
                </tr>
              </thead>
              <tbody>
                @forelse ($musim->pekerja as $i => $row)
                  <tr>
                    <td style="text-align:center">{{ $i + 1 }}</td>
                    <td>{{ hari_tanggal($row->tanggal) }}</td>
                    <td>{{ $row->kegiatan }}</td>
                    <td style="text-align:right">{{ $row->jumlah_tenaga_kerja }}</td>
                    <td style="text-align:right">{{ rupiah_laporan($row->upah_pekerja) }}</td>
                    <td style="text-align:right">{{ rupiah_laporan($row->jumlah_upah) }}</td>
                  </tr>
                @empty
                  <tr><td class="laporan-empty" colspan="6">Tidak ada data.</td></tr>
                @endforelse
              </tbody>
              <tfoot>
                <tr><td colspan="5" style="text-align:right">Jumlah</td><td style="text-align:right">{{ rupiah_laporan($r['totalPekerja']) }}</td></tr>
              </tfoot>
            </table>
          @elseif ($judul === 'saprotan')
            <table class="laporan-table">
              <thead>
                <tr>
                  <th style="width:12%">Tanggal</th>
                  <th style="width:22%">Nama Obat/Alat</th>
                  <th style="width:8%;text-align:right">Jumlah</th>
                  <th style="width:13%;text-align:right">Harga</th>
                  <th style="width:15%;text-align:right">Total</th>
                  <th style="width:15%">Keterangan</th>
                  <th style="width:15%">Toko</th>
                </tr>
              </thead>
              <tbody>
                @forelse ($musim->saprotan as $row)
                  <tr>
                    <td>{{ tanggal_pendek($row->tanggal) }}</td>
                    <td>{{ $row->nama_obat_alat }}</td>
                    <td style="text-align:right">{{ $row->jumlah }}</td>
                    <td style="text-align:right">{{ rupiah_laporan($row->harga) }}</td>
                    <td style="text-align:right">{{ rupiah_laporan($row->total) }}</td>
                    <td>{{ $row->keterangan ?: '-' }}</td>
                    <td>{{ $row->toko ?: '-' }}</td>
                  </tr>
                @empty
                  <tr><td class="laporan-empty" colspan="7">Tidak ada data.</td></tr>
                @endforelse
              </tbody>
              <tfoot>
                <tr><td colspan="6" style="text-align:right">Jumlah</td><td style="text-align:right">{{ rupiah_laporan($r['totalSaprotan']) }}</td></tr>
              </tfoot>
            </table>
          @elseif ($judul === 'operasional')
            @if ($musim->biayaOperasional->count())
              @include('laporan.partials.rincian', ['rows' => $musim->biayaOperasional, 'label' => 'Rincian'])
            @else
              <p class="laporan-empty">Belum ada rincian.</p>
            @endif
          @elseif ($judul === 'bisaroh')
            @if ($musim->bisarohZakat->count())
              @include('laporan.partials.rincian', ['rows' => $musim->bisarohZakat, 'label' => 'Rincian'])
            @else
              <p class="laporan-empty">Belum ada rincian.</p>
            @endif
          @endif
        </section>
      @endif
    </div>
  </div>
@endsection
