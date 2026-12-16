@php $rows = $rows ?? []; @endphp
<div class="rincian-box">
  <div class="rincian-head">
    <h6>{{ $judul }}</h6>
    <span class="total">{{ $totalLabel ?? 'Total' }}: <b id="total-{{ $group }}">Rp 0</b></span>
  </div>
  @if (! empty($deskripsi))
    <p class="rincian-desc">{{ $deskripsi }}</p>
  @endif
  <div id="{{ $group }}">
    @foreach ($rows as $i => $row)
      <div class="rincian-row">
        <label class="mini-field">
          <span>Tanggal <span class="wajib">*</span></span>
          <input type="date" class="input" name="{{ $group }}[{{ $i }}][tanggal]" value="{{ $row['tanggal'] ?? '' }}">
        </label>
        <label class="mini-field">
          <span>Rincian <span class="wajib">*</span></span>
          <input type="text" class="input" name="{{ $group }}[{{ $i }}][rincian]" value="{{ $row['rincian'] ?? '' }}" placeholder="{{ $placeholder ?? 'Rincian' }}">
        </label>
        <label class="mini-field">
          <span>Nominal <span class="wajib">*</span></span>
          <input type="text" class="input" inputmode="numeric" data-rupiah data-nominal name="{{ $group }}[{{ $i }}][nominal]" value="{{ $row['nominal'] ?? '' }}" placeholder="Contoh: Rp 5.000">
        </label>
        <button type="button" class="hapus-baris" data-remove><i data-feather="trash-2"></i> Hapus</button>
      </div>
    @endforeach
  </div>
  <p class="rincian-empty">{{ $kosong ?? 'Belum ada rincian.' }}</p>
  <button type="button" class="rincian-tambah" data-add="#{{ $group }}" data-template="tpl-rincian" data-group="{{ $group }}">
    <i data-feather="plus"></i> {{ $tambah ?? 'Tambah' }}
  </button>
</div>
