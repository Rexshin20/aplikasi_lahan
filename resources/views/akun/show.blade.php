@extends('layouts.app')

@section('title', 'Akun · Aplikasi Lahan')

@section('content')
  <div class="page-head">
    <div>
      <div class="crumb"><a href="{{ route('dashboard') }}">Dasbor</a> / Akun</div>
      <h1>Akun &amp; Keamanan</h1>
      <p class="sub">Ubah nama, nama pengguna, atau password akun yang sedang dipakai.</p>
    </div>
  </div>

  <div class="card" style="max-width:640px">
    <h2>Data Akun</h2>
    <p class="hint" style="margin:4px 0 20px">Password boleh dikosongkan kalau tidak ingin diganti.</p>

    <form method="POST" action="{{ route('akun.update') }}">
      @csrf
      @method('PUT')

      <div class="grid-2">
        <div class="field">
          <label for="name">Nama</label>
          <input class="input" id="name" name="name" value="{{ old('name', auth()->user()->name) }}" required>
        </div>
        <div class="field">
          <label for="username">Nama Pengguna</label>
          <input class="input" id="username" name="username" value="{{ old('username', auth()->user()->username) }}" autocomplete="username" required>
        </div>
      </div>

      <div class="form-section" style="margin-top:8px">
        <h5>Ganti Password</h5>
        <p>Kosongkan dua kolom ini kalau password tidak diganti. Minimal 8 karakter.</p>
      </div>

      <div class="grid-2">
        <div class="field">
          <label for="password_baru">Password Baru</label>
          <div class="input-icon">
            <i data-feather="lock"></i>
            <input class="input" id="password_baru" type="password" name="password_baru"
                   autocomplete="new-password" minlength="8">
            <button type="button" class="toggle-password" data-toggle-password="#password_baru"
                    aria-label="Tampilkan password" aria-pressed="false">
              <i data-feather="eye"></i>
            </button>
          </div>
        </div>
        <div class="field">
          <label for="password_baru_confirmation">Ulangi Password Baru</label>
          <div class="input-icon">
            <i data-feather="lock"></i>
            <input class="input" id="password_baru_confirmation" type="password"
                   name="password_baru_confirmation" autocomplete="new-password">
            <button type="button" class="toggle-password" data-toggle-password="#password_baru_confirmation"
                    aria-label="Tampilkan password" aria-pressed="false">
              <i data-feather="eye"></i>
            </button>
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn"><i data-feather="save"></i> Simpan</button>
      </div>
    </form>
  </div>
@endsection
