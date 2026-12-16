@extends('layouts.app')

@section('title', 'Dasbor · Aplikasi Lahan')

@section('content')
  <section class="dash-head">
    <div>
      <p class="eyebrow">RINGKASAN PENGELOLAAN</p>
      <h1>{{ $sapaan }}, {{ auth()->user()->name }}</h1>
      <p class="sub">Pantau data lahan dan kegiatan musim tanam Anda.</p>
    </div>
  </section>

  <section class="summary-grid">
    <article class="summary-card">
      <div>
        <p class="label">Total Lahan</p>
        <p class="value">{{ number_format($jumlahLahan, 0, ',', '.') }}</p>
        <p class="detail">Lahan terdaftar</p>
      </div>
      <span class="icon-box" style="background:#e9f8f0;color:#187446"><i data-feather="map"></i></span>
    </article>
    <article class="summary-card">
      <div>
        <p class="label">Catatan Musim Tanam</p>
        <p class="value">{{ number_format($jumlahMusim, 0, ',', '.') }}</p>
        <p class="detail">Seluruh periode tercatat</p>
      </div>
      <span class="icon-box" style="background:#e9f5ed;color:#24834f"><i data-feather="calendar"></i></span>
    </article>
    <article class="summary-card">
      <div>
        <p class="label">Obat &amp; Saprotan</p>
        <p class="value">{{ number_format($jumlahObat, 0, ',', '.') }}</p>
        <p class="detail">Jenis persediaan terdata</p>
      </div>
      <span class="icon-box" style="background:#fff4e5;color:#a15c00"><i data-feather="package"></i></span>
    </article>
  </section>

  <section class="card" style="margin-top:30px">
    <div class="card-head" style="align-items:flex-end">
      <div>
        <h2>Laba/Rugi per Musim Tanam</h2>
        <p class="muted small" style="margin-top:4px">Hasil panen dikurangi total biaya tiap musim.</p>
      </div>
      @if ($grafik)
        @php $terakhir = $grafik[count($grafik) - 1]; @endphp
        <span class="badge {{ $terakhir['nilai'] < 0 ? '' : 'brand' }}"
              style="{{ $terakhir['nilai'] < 0 ? 'background:#fdecef;color:#d81b48' : '' }}">
          Terbaru: {{ rupiah($terakhir['nilai']) }}
        </span>
      @endif
    </div>

    @if (! $grafik)
      <p class="muted small" style="text-align:center;padding:28px 0">Belum ada data musim tanam untuk grafik.</p>
    @else
      <div id="grafikLabaRugi"></div>
      <p class="muted" style="font-size:11.5px;margin-top:8px">Titik merah = rugi. Arahkan kursor ke titik untuk melihat detail.</p>
    @endif
  </section>

  <section class="card" style="margin-top:30px">
    <div style="margin-bottom:18px">
      <h2>Akses cepat</h2>
      <p class="muted small" style="margin-top:4px">Pilih data yang ingin Anda kelola.</p>
    </div>
    <div class="quick-grid">
      <a class="quick-link" href="{{ route('lahan.index') }}">
        <span class="icon-box" style="background:#e9f5ed;color:#24834f"><i data-feather="map-pin"></i></span>
        <span class="isi">
          <span class="t">Data Lahan</span>
          <span class="d">Lihat dan kelola lahan</span>
        </span>
        <i data-feather="arrow-up-right" class="panah"></i>
      </a>
      <a class="quick-link" href="{{ route('komoditas.index') }}">
        <span class="icon-box" style="background:#e9f5ed;color:#24834f"><i data-feather="feather"></i></span>
        <span class="isi">
          <span class="t">Jenis Tanaman</span>
          <span class="d">Atur daftar tanaman</span>
        </span>
        <i data-feather="arrow-up-right" class="panah"></i>
      </a>
      <a class="quick-link" href="{{ route('musim.index') }}">
        <span class="icon-box" style="background:#e9f5ed;color:#24834f"><i data-feather="calendar"></i></span>
        <span class="isi">
          <span class="t">Musim Tanam</span>
          <span class="d">Catat proses budidaya</span>
        </span>
        <i data-feather="arrow-up-right" class="panah"></i>
      </a>
      <a class="quick-link" href="{{ route('obat.index') }}">
        <span class="icon-box" style="background:#e9f5ed;color:#24834f"><i data-feather="package"></i></span>
        <span class="isi">
          <span class="t">Obat &amp; Saprotan</span>
          <span class="d">Kelola kebutuhan tanam</span>
        </span>
        <i data-feather="arrow-up-right" class="panah"></i>
      </a>
    </div>
  </section>

  <section class="card" style="margin-top:18px">
    <div class="card-head" style="align-items:flex-end">
      <div>
        <h2>Catatan Terbaru</h2>
        <p class="muted small" style="margin-top:4px">Catatan musim tanam terakhir yang masuk.</p>
      </div>
      <a class="small" href="{{ route('musim.index') }}" style="font-weight:500">Lihat semua</a>
    </div>

    @if ($recent->isEmpty())
      <p class="muted small" style="text-align:center;padding:22px 0">Belum ada catatan musim tanam.</p>
    @else
      <ul class="catatan-list">
        @foreach ($recent as $item)
          @php $r = $item->ringkasan(); @endphp
          <li>
            <a href="{{ route('musim.laporan', $item) }}">
              <span class="isi">
                <span class="t">{{ $item->lahan?->nama ?? '-' }}</span>
                <span class="d">
                  {{ $item->lahan?->komoditas ? $item->lahan->komoditas->nama . ' · ' : '' }}{{ label_musim($item->periode) }} · {{ tanggal_pendek($item->tanggal_mulai) }} - {{ tanggal_pendek($item->tanggal_panen) }}
                </span>
              </span>
              <span class="nominal" style="color: {{ $r['modalAkhir'] < 0 ? '#d81b48' : '#187446' }}">{{ rupiah($r['modalAkhir']) }}</span>
              <i data-feather="arrow-up-right" class="panah"></i>
            </a>
          </li>
        @endforeach
      </ul>
    @endif
  </section>

  <footer style="margin-top:34px;border-top:1px solid var(--line);padding-top:16px;text-align:center;font-size:12px;color:var(--muted)">
    Aplikasi Lahan · Pengelolaan budidaya dalam satu tempat
  </footer>
@endsection

@push('scripts')
  @if ($grafik)
    <script src="{{ asset('js/apexcharts.min.js') }}"></script>
    <script>
      (function () {
        const data = @json($grafik);
        const el = document.getElementById('grafikLabaRugi');
        if (!el || !window.ApexCharts) return;

        const singkat = (v) => {
          const n = Number(v) || 0;
          const neg = n < 0 ? '-' : '';
          const a = Math.abs(n);
          if (a >= 1000000) return neg + (a / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
          if (a >= 1000) return neg + Math.round(a / 1000).toLocaleString('id-ID') + ' rb';
          return neg + a.toLocaleString('id-ID');
        };

        // Satu seri per segmen garis, warnanya mengikuti nilai tujuan:
        // hijau kalau laba, merah kalau rugi (seperti grafik naik/turun).
        const seri = [];
        const warna = [];
        for (let i = 0; i < data.length - 1; i++) {
          const baris = data.map(() => null);
          baris[i] = data[i].nilai;
          baris[i + 1] = data[i + 1].nilai;
          seri.push({ name: 'Laba/Rugi', data: baris });
          warna.push(data[i + 1].nilai < 0 ? '#d81b48' : '#24834f');
        }
        if (data.length === 1) {
          seri.push({ name: 'Laba/Rugi', data: [data[0].nilai] });
          warna.push(data[0].nilai < 0 ? '#d81b48' : '#24834f');
        }

        new ApexCharts(el, {
          chart: {
            type: 'line',
            height: 280,
            fontFamily: 'Rubik, ui-sans-serif, sans-serif',
            toolbar: { show: false },
            zoom: { enabled: false },
          },
          series: seri,
          colors: warna,
          legend: { show: false },
          stroke: { curve: 'straight', width: 3 },
          markers: { size: 4, strokeWidth: 2, strokeColors: '#fff', hover: { size: 6 } },
          xaxis: {
            categories: data.map((d) => d.kategori),
            labels: { style: { fontSize: '11px', colors: '#667085' } },
            axisBorder: { color: '#e9ecef' },
            axisTicks: { color: '#e9ecef' },
          },
          yaxis: {
            labels: { formatter: singkat, style: { fontSize: '11px', colors: '#667085' } },
          },
          grid: { borderColor: '#eef1f5', strokeDashArray: 4 },
          dataLabels: { enabled: false },
          fill: { type: 'solid' },
          tooltip: {
            y: { formatter: (v) => (v == null ? '' : 'Rp ' + Number(v).toLocaleString('id-ID')) },
          },
          annotations: { yaxis: [{ y: 0, borderColor: '#cbd5e1', strokeDashArray: 4 }] },
        }).render();
      })();
    </script>
  @endif
@endpush
