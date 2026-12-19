<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>@yield('title', 'Aplikasi Lahan')</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{{ asset('css/app.css') }}?v={{ filemtime(public_path('css/app.css')) }}">
</head>
<body>
<header class="topbar">
  <div class="topbar-brand">
    <button type="button" class="menu-toggle" id="menuToggle" aria-label="Buka menu" aria-expanded="false">
      <i data-feather="menu"></i>
    </button>
    <a href="{{ route('dashboard') }}" style="display:flex;align-items:center;gap:8px;min-width:0;text-decoration:none">
      <img src="{{ asset('images/logo-cinde.jpeg') }}" alt="">
      <span class="brand-text">
        <span class="brand-small">Koperasi Konsumen</span>
        <span class="brand-big">Cinde Barokah <em>Sejahtera</em></span>
      </span>
    </a>
  </div>
  <div class="topbar-right">
    <span class="topbar-note"><i data-feather="feather"></i> Panel Pengelolaan Lahan</span>
    <div class="topbar-user">
      <a class="user-chip" href="{{ route('akun.show') }}"><i data-feather="user"></i> {{ auth()->user()->name }}</a>
      <form method="POST" action="{{ route('logout') }}">
        @csrf
        <button type="submit" class="logout-btn"><i data-feather="log-out"></i> Keluar</button>
      </form>
    </div>
  </div>
</header>

<button type="button" class="backdrop" id="backdrop" aria-label="Tutup menu" tabindex="-1"></button>

<aside class="sidebar" id="sidebar">
  <nav>
    <a class="menu {{ request()->routeIs('dashboard') ? 'active' : '' }}" href="{{ route('dashboard') }}">
      <i data-feather="home"></i> Dasbor
    </a>

    <div class="divider"></div>

    <div class="section-label">Aplikasi</div>
    <a class="menu {{ request()->routeIs('musim.*') ? 'active' : '' }}" href="{{ route('musim.index') }}">
      <i data-feather="calendar"></i> Catat Musim Tanam
    </a>

    <div class="divider"></div>

    <div class="section-label">Komponen</div>
    <a class="menu {{ request()->routeIs('lahan.*') ? 'active' : '' }}" href="{{ route('lahan.index') }}">
      <i data-feather="map-pin"></i> Lahan
    </a>
    <a class="menu {{ request()->routeIs('komoditas.*') ? 'active' : '' }}" href="{{ route('komoditas.index') }}">
      <i data-feather="tag"></i> Jenis Tanaman
    </a>
    <a class="menu {{ request()->routeIs('obat.*') ? 'active' : '' }}" href="{{ route('obat.index') }}">
      <i data-feather="package"></i> Obat/Saprotan
    </a>

    <div class="divider"></div>

    <div class="section-label">Akun</div>
    <a class="menu {{ request()->routeIs('akun.*') ? 'active' : '' }}" href="{{ route('akun.show') }}">
      <i data-feather="user"></i> Akun Saya
    </a>
  </nav>
</aside>

<main class="content">
  @if (session('sukses'))
    <div style="padding: 16px 30px 0">
      <div class="alert sukses">{{ session('sukses') }}</div>
    </div>
  @endif
  @if (session('gagal'))
    <div style="padding: 16px 30px 0">
      <div class="alert gagal">{{ session('gagal') }}</div>
    </div>
  @endif
  @if ($errors->any())
    <div style="padding: 16px 30px 0">
      <div class="alert gagal">
        @foreach ($errors->all() as $pesan)
          <div>{{ $pesan }}</div>
        @endforeach
      </div>
    </div>
  @endif

  @yield('content')
</main>

<div class="modal-backdrop modal-center" id="modalHapus">
  <div class="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="judulModalHapus" aria-describedby="teksModalHapus">
    <div class="modal-head">
      <h2 id="judulModalHapus">Hapus data?</h2>
      <button type="button" class="modal-close" data-modal-close aria-label="Tutup">&times;</button>
    </div>
    <div class="modal-body">
      <p class="confirm-text" id="teksModalHapus" data-confirm-text>Data yang dihapus tidak bisa dikembalikan.</p>
    </div>
    <div class="modal-foot">
      <button type="button" class="btn outline" data-modal-close>Batal</button>
      <button type="button" class="btn danger" data-confirm-yes><i data-feather="trash-2"></i> Hapus</button>
    </div>
  </div>
</div>

<script src="{{ asset('js/feather.min.js') }}"></script>
<script src="{{ asset('js/app.js') }}?v={{ filemtime(public_path('js/app.js')) }}"></script>
@stack('scripts')
</body>
</html>
