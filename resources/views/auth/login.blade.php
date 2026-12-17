<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Masuk · Aplikasi Lahan</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
<div class="login-page">
  <div style="width:100%;max-width:420px">
    <div class="login-card">
      <img class="logo" src="{{ asset('images/logo-cinde.jpeg') }}" alt="Koperasi Konsumen Cinde Barokah Sejahtera">
      <h1>Masuk</h1>
      <p class="sub">Masukkan nama pengguna dan kata sandi untuk mengakses panel pengelolaan.</p>

      @if ($errors->any())
        <div class="alert gagal">{{ $errors->first() }}</div>
      @endif

      <form method="POST" action="{{ route('login') }}">
        @csrf
        <div class="field">
          <label for="username">Nama Pengguna</label>
          <div class="input-icon">
            <i data-feather="user"></i>
            <input class="input" id="username" name="username" value="{{ old('username') }}"
                   placeholder="Masukkan nama pengguna" autocomplete="username" required autofocus>
          </div>
        </div>
        <div class="field">
          <label for="password">Kata Sandi</label>
          <div class="input-icon">
            <i data-feather="lock"></i>
            <input class="input" id="password" type="password" name="password"
                   placeholder="Masukkan kata sandi" autocomplete="current-password" required>
            <button type="button" class="toggle-password" data-toggle-password="#password"
                    aria-label="Tampilkan kata sandi" aria-pressed="false">
              <i data-feather="eye"></i>
            </button>
          </div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;margin:2px 0 16px;font-size:13px;color:var(--body)">
          <input type="checkbox" name="remember" value="1" @checked(old('remember'))>
          Ingat saya di perangkat ini
        </label>
        <button type="submit" class="btn block" style="min-height:44px;font-size:15px">Masuk</button>
      </form>
    </div>
    <p class="login-footer">© {{ date('Y') }} Aplikasi Lahan</p>
  </div>
</div>
<script src="{{ asset('js/feather.min.js') }}"></script>
<script src="{{ asset('js/app.js') }}"></script>
</body>
</html>
