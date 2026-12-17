<?php

use App\Http\Controllers\AkunController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\KomoditasController;
use App\Http\Controllers\LahanController;
use App\Http\Controllers\LaporanController;
use App\Http\Controllers\MusimTanamController;
use App\Http\Controllers\ObatController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('dashboard'));

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'show'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
});

Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/akun', [AkunController::class, 'show'])->name('akun.show');
    Route::put('/akun', [AkunController::class, 'update'])->name('akun.update');

    Route::get('/lahan/komoditas', [KomoditasController::class, 'index'])->name('komoditas.index');
    Route::get('/lahan/komoditas/create', [KomoditasController::class, 'create'])->name('komoditas.create');
    Route::post('/lahan/komoditas', [KomoditasController::class, 'store'])->name('komoditas.store');
    Route::get('/lahan/komoditas/{komoditas}/edit', [KomoditasController::class, 'edit'])->name('komoditas.edit');
    Route::put('/lahan/komoditas/{komoditas}', [KomoditasController::class, 'update'])->name('komoditas.update');
    Route::delete('/lahan/komoditas/{komoditas}', [KomoditasController::class, 'destroy'])->name('komoditas.destroy');

    Route::get('/lahan', [LahanController::class, 'index'])->name('lahan.index');
    Route::get('/lahan/create', [LahanController::class, 'create'])->name('lahan.create');
    Route::post('/lahan', [LahanController::class, 'store'])->name('lahan.store');
    Route::get('/lahan/{lahan}/edit', [LahanController::class, 'edit'])->name('lahan.edit');
    Route::put('/lahan/{lahan}', [LahanController::class, 'update'])->name('lahan.update');
    Route::delete('/lahan/{lahan}', [LahanController::class, 'destroy'])->name('lahan.destroy');

    Route::resource('obat', ObatController::class)->except(['show']);

    Route::get('/aplikasi/musim-tanam', [MusimTanamController::class, 'index'])->name('musim.index');
    Route::get('/aplikasi/musim-tanam/create', [MusimTanamController::class, 'create'])->name('musim.create');
    Route::post('/aplikasi/musim-tanam', [MusimTanamController::class, 'store'])->name('musim.store');
    Route::get('/aplikasi/musim-tanam/{musim}/edit', [MusimTanamController::class, 'edit'])->name('musim.edit');
    Route::put('/aplikasi/musim-tanam/{musim}', [MusimTanamController::class, 'update'])->name('musim.update');
    Route::delete('/aplikasi/musim-tanam/{musim}', [MusimTanamController::class, 'destroy'])->name('musim.destroy');
    Route::get('/aplikasi/musim-tanam/{musim}/laporan', [LaporanController::class, 'show'])->name('musim.laporan');
    Route::get('/aplikasi/musim-tanam/{musim}/excel', [LaporanController::class, 'excel'])->name('musim.excel');
});
