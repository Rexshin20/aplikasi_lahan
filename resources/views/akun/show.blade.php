@extends('layouts.app')

@section('title', 'Akun · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / Akun</div>
      <h1>Akun &amp; Keamanan</h1>
      <p class="sub">Lihat akun admin yang sedang dipakai dan ganti password-nya.</p>
    </div>
  </div>

  <div class="card" style="max-width:640px">
    <h2>Informasi Akun</h2>
    <p class="hint" style="margin:4px 0 18px">Akun ini dipakai untuk masuk ke panel pengelolaan.</p>

    <div class="grid-2">
      <div class="field">
        <span class="label">Nama</span>
        <div class="input" style="display:flex;align-items:center;background:#f6f8fb">{{ auth()->user()->name }}</div>
      </div>
      <div class="field">
        <span class="label">Nama Pengguna</span>
        <div class="input" style="display:flex;align-items:center;background:#f6f8fb">{{ auth()->user()->username }}</div>
      </div>
    </div>

    <div class="form-section" style="margin-top:8px">
      <h5>Ganti Password</h5>
      <p>Masukkan password lama, lalu password baru minimal 8 karakter.</p>
    </div>

    <form method="POST" action="{{ route('akun.password') }}">
      @csrf
      @method('PUT')

      <div class="field">
        <label for="password_lama">Password Lama</label>
        <input class="input" id="password_lama" type="password" name="password_lama"
               autocomplete="current-password" required>
      </div>

      <div class="grid-2">
        <div class="field">
          <label for="password_baru">Password Baru</label>
          <input class="input" id="password_baru" type="password" name="password_baru"
                 autocomplete="new-password" minlength="8" required>
          <div class="hint">Minimal 8 karakter.</div>
        </div>
        <div class="field">
          <label for="password_baru_confirmation">Ulangi Password Baru</label>
          <input class="input" id="password_baru_confirmation" type="password"
                 name="password_baru_confirmation" autocomplete="new-password" required>
        </div>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn"><i data-feather="lock"></i> Simpan Password</button>
      </div>
    </form>
  </div>
@endsection
