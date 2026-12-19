@extends('layouts.app')

@section('title', ($item->exists ? 'Ubah' : 'Tambah') . ' Musim Tanam · Aplikasi Lahan')

@php
  $rincianLama = fn ($rows) => $rows->map(fn ($r) => [
      'tanggal' => $r->tanggal?->format('Y-m-d'),
      'rincian' => $r->rincian,
      'nominal' => (string) (int) $r->nominal,
  ])->values()->all();

  $modals = old('modals', $item->exists ? $rincianLama($item->modals) : []);
  $biayaAdmin = old('biayaAdmin', $item->exists ? $rincianLama($item->biayaAdmin) : []);
  $biayaOperasional = old('biayaOperasional', $item->exists ? $rincianLama($item->biayaOperasional) : []);
  $bisarohZakat = old('bisarohZakat', $item->exists ? $rincianLama($item->bisarohZakat) : []);
  $ujrohPelunasan = old('ujrohPelunasan', $item->exists
      ? $rincianLama($item->ujroh->concat($item->pelunasan)->sortBy('tanggal')->values())
      : []);
  $pekerja = old('pekerja', $item->exists
      ? $item->pekerja->map(fn ($r) => [
          'tanggal' => $r->tanggal?->format('Y-m-d'),
          'kegiatan' => $r->kegiatan,
          'jumlahTenagaKerja' => (string) $r->jumlah_tenaga_kerja,
          'upahPekerja' => (string) (int) $r->upah_pekerja,
      ])->values()->all()
      : []);
  $saprotan = old('biayaSaprotan', $item->exists
      ? $item->saprotan->map(fn ($r) => [
          'tanggal' => $r->tanggal?->format('Y-m-d'),
          'namaObatAlat' => $r->nama_obat_alat,
          'jumlah' => (string) (float) $r->jumlah,
          'harga' => (string) (int) $r->harga,
          'keterangan' => $r->keterangan,
          'toko' => $r->toko,
      ])->values()->all()
      : []);
  $nominalLama = fn ($collection) => $item->exists ? (string) (int) $collection->sum('nominal') : '';
  [$musimAwal, $tahunAwal] = array_pad(explode('/', (string) $item->periode), 2, '');
@endphp

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / <a href="{{ route('musim.index') }}">Catat Musim Tanam</a> / <span data-aksi-form>{{ $item->exists ? 'Ubah' : 'Tambah' }}</span></div>
      <h1><span data-aksi-form>{{ $item->exists ? 'Ubah' : 'Tambah' }}</span> Catatan Musim Tanam</h1>
      <p class="sub">Pilih identitas usaha tani dan musim tanam, lalu isi tanggal mulai tanam dan tanggal panen.</p>
    </div>
    <div class="head-actions">
      <span class="autosave-status" id="autosaveStatus" role="status" aria-live="polite">Tidak perlu klik Simpan, perubahan tersimpan otomatis.</span>
      <a class="btn outline" href="{{ route('musim.index') }}"><i data-feather="arrow-left"></i> Kembali</a>
    </div>
  </div>

  <div class="card">
    <form id="musimForm" method="POST"
          action="{{ $item->exists ? route('musim.update', $item) : route('musim.store') }}"
          data-id="{{ $item->exists ? $item->id : '' }}"
          data-update-url="{{ $item->exists ? route('musim.update', $item) : '' }}"
          data-edit-url="{{ $item->exists ? route('musim.edit', $item) : '' }}">
      @csrf
      @if ($item->exists)
        @method('PUT')
      @endif

      <div class="grid-2">
        <div class="field">
          <label for="lahanId">Identitas Usaha Tani <span style="color:#d81b48">*</span></label>
          <select class="input" id="lahanId" name="lahanId" required>
            <option value="">-- Pilih Usaha Tani --</option>
            @foreach ($lahanOptions as $lahan)
              <option value="{{ $lahan->id }}" @selected((string) old('lahanId', $item->lahan_id) === (string) $lahan->id)>
                {{ $lahan->nama }}{{ $lahan->komoditas ? ' - ' . $lahan->komoditas->nama : '' }}
              </option>
            @endforeach
          </select>
          <div class="hint">Jenis tanaman lahannya belum ada atau mau tambah? <a href="{{ route('komoditas.index') }}">Atur di Jenis Tanaman</a>.</div>
        </div>

        <div class="field">
          <label>Musim Tanam <span style="color:#d81b48">*</span></label>
          <div class="grid-2">
            <input class="input" list="pilihan-musim" inputmode="numeric" name="musim"
                   value="{{ old('musim', $musimAwal) }}" placeholder="Musim ke-">
            <input class="input" inputmode="numeric" name="tahun"
                   value="{{ old('tahun', $tahunAwal) }}" placeholder="Tahun">
          </div>
          <datalist id="pilihan-musim">
            @for ($n = 1; $n <= 12; $n++)
              <option value="{{ $n }}">Musim {{ $n }}</option>
            @endfor
          </datalist>
          <div class="hint">Tersimpan sebagai periode musim/tahun, contoh 1/2026.</div>
        </div>

        <div class="field">
          <label for="tanggalMulai">Tanggal Mulai Tanam <span style="color:#d81b48">*</span></label>
          <input class="input" type="date" id="tanggalMulai" name="tanggalMulai"
                 value="{{ old('tanggalMulai', $item->tanggal_mulai?->format('Y-m-d')) }}" required>
        </div>
        <div class="field">
          <label for="tanggalPanen">Tanggal Panen</label>
          <input class="input" type="date" id="tanggalPanen" name="tanggalPanen"
                 value="{{ old('tanggalPanen', $item->tanggal_panen?->format('Y-m-d')) }}">
          <div class="hint">Boleh dikosongkan kalau belum tahu, bisa diisi nanti.</div>
        </div>
      </div>

      <div class="form-section">
        <h5>Modal</h5>
        <p>Catat modal dan hasil panen. Total modal dihitung dari keduanya.</p>
      </div>

      @include('musim.partials.rincian-group', [
        'group' => 'modals', 'judul' => 'Modal', 'rows' => $modals,
        'deskripsi' => 'Bisa lebih dari satu baris, misalnya modal kantor sendiri atau kantor pusat.',
        'placeholder' => 'Contoh: Kantor pusat', 'tambah' => 'Tambah Modal',
        'kosong' => 'Belum ada modal. Klik Tambah Modal untuk mencatat modal kantor sendiri, kantor pusat, atau sumber lain.',
        'totalLabel' => 'Total modal',
      ])

      <div class="field" style="max-width:420px">
        <label for="hasilPanen">Hasil Panen</label>
        <input class="input" id="hasilPanen" inputmode="numeric" data-rupiah name="hasilPanen"
               value="{{ old('hasilPanen', $nominalLama($item->hasilPanen ?? collect())) }}" placeholder="Contoh: Rp 5.000">
      </div>

      <div class="form-section">
        <h5>Biaya</h5>
        <p>Catat biaya yang keluar selama musim tanam ini.</p>
      </div>

      @include('musim.partials.rincian-group', [
        'group' => 'biayaAdmin', 'judul' => 'Biaya Admin', 'rows' => $biayaAdmin,
        'deskripsi' => 'Catat biaya administrasi untuk musim tanam ini. Bisa lebih dari satu baris.',
        'tambah' => 'Tambah Biaya Admin', 'kosong' => 'Belum ada biaya admin.',
        'totalLabel' => 'Total biaya admin',
      ])

      <div class="field">
        <label for="biayaSewaLahan">Biaya Sewa Lahan</label>
        <input class="input" style="max-width:420px" id="biayaSewaLahan" inputmode="numeric" data-rupiah name="biayaSewaLahan"
               value="{{ old('biayaSewaLahan', $nominalLama($item->biayaSewaLahan ?? collect())) }}" placeholder="Contoh: Rp 5.000">
      </div>

      @include('musim.partials.rincian-group', [
        'group' => 'ujrohPelunasan', 'judul' => 'Ujroh & Pelunasan', 'rows' => $ujrohPelunasan,
        'deskripsi' => 'Catat ujroh dan pelunasan untuk musim tanam ini. Bisa lebih dari satu baris.',
        'tambah' => 'Tambah Ujroh & Pelunasan', 'kosong' => 'Belum ada ujroh atau pelunasan.',
        'totalLabel' => 'Total ujroh & pelunasan',
      ])

      <div class="rincian-box">
        <div class="rincian-head">
          <h6>Biaya Pekerja</h6>
          <span class="total">Total upah: <b id="total-pekerja">Rp 0</b></span>
        </div>
        <div id="pekerja">
          @foreach ($pekerja as $i => $row)
            <div class="rincian-row pekerja">
              <label class="mini-field"><span>Tanggal <span class="wajib">*</span></span>
                <input type="date" class="input" name="pekerja[{{ $i }}][tanggal]" value="{{ $row['tanggal'] ?? '' }}">
              </label>
              <label class="mini-field"><span>Kegiatan <span class="wajib">*</span></span>
                <input type="text" class="input" name="pekerja[{{ $i }}][kegiatan]" value="{{ $row['kegiatan'] ?? '' }}" placeholder="Contoh: Tanam padi">
              </label>
              <label class="mini-field"><span>Jumlah TK <span class="wajib">*</span></span>
                <input type="text" class="input" inputmode="numeric" data-jumlah-kerja name="pekerja[{{ $i }}][jumlahTenagaKerja]" value="{{ $row['jumlahTenagaKerja'] ?? '' }}" placeholder="0">
              </label>
              <label class="mini-field"><span>Upah Pekerja <span class="wajib">*</span></span>
                <input type="text" class="input" inputmode="numeric" data-rupiah data-upah name="pekerja[{{ $i }}][upahPekerja]" value="{{ $row['upahPekerja'] ?? '' }}" placeholder="Rp 0">
              </label>
              <div class="mini-field"><span>Jumlah Upah</span>
                <div class="input" data-jumlah-upah style="display:flex;align-items:center;background:#f6f8fb">Rp 0</div>
              </div>
              <button type="button" class="hapus-baris" data-remove><i data-feather="trash-2"></i> Hapus</button>
            </div>
          @endforeach
        </div>
        <p class="rincian-empty">Belum ada biaya pekerja.</p>
        <button type="button" class="rincian-tambah" data-add="#pekerja" data-template="tpl-pekerja"><i data-feather="plus"></i> Tambah Biaya Pekerja</button>
      </div>

      <div class="rincian-box">
        <div class="rincian-head">
          <h6>Biaya Saprotan</h6>
          <span class="total">Total saprotan: <b id="total-biayaSaprotan">Rp 0</b></span>
        </div>
        <div id="biayaSaprotan">
          @foreach ($saprotan as $i => $row)
            <div class="rincian-row saprotan">
              <label class="mini-field"><span>Tanggal <span class="wajib">*</span></span>
                <input type="date" class="input" name="biayaSaprotan[{{ $i }}][tanggal]" value="{{ $row['tanggal'] ?? '' }}">
              </label>
              <label class="mini-field"><span>Obat/Alat <span class="wajib">*</span></span>
                <select class="input" name="biayaSaprotan[{{ $i }}][namaObatAlat]">
                  <option value="">-- Pilih Obat/Alat --</option>
                  @foreach ($obatOptions as $obat)
                    <option value="{{ $obat->nama }}" @selected(($row['namaObatAlat'] ?? '') === $obat->nama)>{{ $obat->nama }}</option>
                  @endforeach
                </select>
              </label>
              <label class="mini-field"><span>Jumlah <span class="wajib">*</span></span>
                <input type="text" class="input" inputmode="numeric" data-jumlah name="biayaSaprotan[{{ $i }}][jumlah]" value="{{ $row['jumlah'] ?? '' }}" placeholder="0">
              </label>
              <label class="mini-field"><span>Harga <span class="wajib">*</span></span>
                <input type="text" class="input" inputmode="numeric" data-rupiah data-harga name="biayaSaprotan[{{ $i }}][harga]" value="{{ $row['harga'] ?? '' }}" placeholder="Rp 0">
              </label>
              <div class="mini-field"><span>Total</span>
                <div class="input" data-total style="display:flex;align-items:center;background:#f6f8fb">Rp 0</div>
              </div>
              <label class="mini-field"><span>Keterangan</span>
                <input type="text" class="input" name="biayaSaprotan[{{ $i }}][keterangan]" value="{{ $row['keterangan'] ?? '' }}" placeholder="Opsional">
              </label>
              <label class="mini-field"><span>Toko</span>
                <input type="text" class="input" name="biayaSaprotan[{{ $i }}][toko]" value="{{ $row['toko'] ?? '' }}" placeholder="Opsional">
              </label>
              <button type="button" class="hapus-baris" data-remove><i data-feather="trash-2"></i> Hapus</button>
            </div>
          @endforeach
        </div>
        <p class="rincian-empty">Belum ada biaya saprotan.</p>
        <button type="button" class="rincian-tambah" data-add="#biayaSaprotan" data-template="tpl-saprotan"><i data-feather="plus"></i> Tambah Biaya Saprotan</button>
      </div>

      @include('musim.partials.rincian-group', [
        'group' => 'biayaOperasional', 'judul' => 'Biaya Operasional', 'rows' => $biayaOperasional,
        'deskripsi' => 'Catat biaya operasional untuk musim tanam ini.',
        'tambah' => 'Tambah Biaya Operasional', 'kosong' => 'Belum ada biaya operasional.',
        'totalLabel' => 'Total biaya operasional',
      ])

      @include('musim.partials.rincian-group', [
        'group' => 'bisarohZakat', 'judul' => 'Bisaroh & Zakat', 'rows' => $bisarohZakat,
        'deskripsi' => 'Catat bisaroh dan zakat untuk musim tanam ini.',
        'tambah' => 'Tambah Bisaroh & Zakat', 'kosong' => 'Belum ada bisaroh dan zakat.',
        'totalLabel' => 'Total bisaroh & zakat',
      ])

      <div class="totals-box">
        <div class="baris"><span>Total Modal (Modal + Hasil Panen)</span><b id="total-modal-akhir">Rp 0</b></div>
        <div class="baris"><span>Total Biaya</span><b id="total-biaya">Rp 0</b></div>
        <div class="baris"><span>Laba/Rugi (Hasil Panen - Total Biaya)</span>
          <b><span id="laba-rugi" class="laba">Rp 0</span> <span id="label-laba">(Impas)</span></b>
        </div>
        <div class="baris"><span>Modal Akhir (Total Modal - Total Biaya)</span><b id="modal-akhir">Rp 0</b></div>
      </div>

      {{-- Template baris baru --}}
      <template id="tpl-rincian">
        <div class="rincian-row">
          <label class="mini-field"><span>Tanggal <span class="wajib">*</span></span>
            <input type="date" class="input" name="__GROUP__[__INDEX__][tanggal]">
          </label>
          <label class="mini-field"><span>Rincian <span class="wajib">*</span></span>
            <input type="text" class="input" name="__GROUP__[__INDEX__][rincian]" placeholder="Rincian">
          </label>
          <label class="mini-field"><span>Nominal <span class="wajib">*</span></span>
            <input type="text" class="input" inputmode="numeric" data-rupiah data-nominal name="__GROUP__[__INDEX__][nominal]" placeholder="Contoh: Rp 5.000">
          </label>
          <button type="button" class="hapus-baris" data-remove><i data-feather="trash-2"></i> Hapus</button>
        </div>
      </template>

      <template id="tpl-pekerja">
        <div class="rincian-row pekerja">
          <label class="mini-field"><span>Tanggal <span class="wajib">*</span></span>
            <input type="date" class="input" name="pekerja[__INDEX__][tanggal]">
          </label>
          <label class="mini-field"><span>Kegiatan <span class="wajib">*</span></span>
            <input type="text" class="input" name="pekerja[__INDEX__][kegiatan]" placeholder="Contoh: Tanam padi">
          </label>
          <label class="mini-field"><span>Jumlah TK <span class="wajib">*</span></span>
            <input type="text" class="input" inputmode="numeric" data-jumlah-kerja name="pekerja[__INDEX__][jumlahTenagaKerja]" placeholder="0">
          </label>
          <label class="mini-field"><span>Upah Pekerja <span class="wajib">*</span></span>
            <input type="text" class="input" inputmode="numeric" data-rupiah data-upah name="pekerja[__INDEX__][upahPekerja]" placeholder="Rp 0">
          </label>
          <div class="mini-field"><span>Jumlah Upah</span>
            <div class="input" data-jumlah-upah style="display:flex;align-items:center;background:#f6f8fb">Rp 0</div>
          </div>
          <button type="button" class="hapus-baris" data-remove><i data-feather="trash-2"></i> Hapus</button>
        </div>
      </template>

      <template id="tpl-saprotan">
        <div class="rincian-row saprotan">
          <label class="mini-field"><span>Tanggal <span class="wajib">*</span></span>
            <input type="date" class="input" name="biayaSaprotan[__INDEX__][tanggal]">
          </label>
          <label class="mini-field"><span>Obat/Alat <span class="wajib">*</span></span>
            <select class="input" name="biayaSaprotan[__INDEX__][namaObatAlat]">
              <option value="">-- Pilih Obat/Alat --</option>
              @foreach ($obatOptions as $obat)
                <option value="{{ $obat->nama }}">{{ $obat->nama }}</option>
              @endforeach
            </select>
          </label>
          <label class="mini-field"><span>Jumlah <span class="wajib">*</span></span>
            <input type="text" class="input" inputmode="numeric" data-jumlah name="biayaSaprotan[__INDEX__][jumlah]" placeholder="0">
          </label>
          <label class="mini-field"><span>Harga <span class="wajib">*</span></span>
            <input type="text" class="input" inputmode="numeric" data-rupiah data-harga name="biayaSaprotan[__INDEX__][harga]" placeholder="Rp 0">
          </label>
          <div class="mini-field"><span>Total</span>
            <div class="input" data-total style="display:flex;align-items:center;background:#f6f8fb">Rp 0</div>
          </div>
          <label class="mini-field"><span>Keterangan</span>
            <input type="text" class="input" name="biayaSaprotan[__INDEX__][keterangan]" placeholder="Opsional">
          </label>
          <label class="mini-field"><span>Toko</span>
            <input type="text" class="input" name="biayaSaprotan[__INDEX__][toko]" placeholder="Opsional">
          </label>
          <button type="button" class="hapus-baris" data-remove><i data-feather="trash-2"></i> Hapus</button>
        </div>
      </template>
    </form>
  </div>
@endsection
