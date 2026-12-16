<?php

use Carbon\Carbon;

function rupiah($value): string
{
    return 'Rp ' . number_format((float) $value, 0, ',', '.');
}

function rupiah2($value): string
{
    return 'Rp ' . number_format((float) $value, 2, ',', '.');
}

function tanggal_panjang($date, bool $kapital = false): string
{
    if (! $date) {
        return '-';
    }

    $hasil = Carbon::parse($date)->locale('id')->translatedFormat('d F Y');

    return $kapital ? mb_strtoupper($hasil) : $hasil;
}

function tanggal_pendek($date): string
{
    return $date ? Carbon::parse($date)->format('d/m/Y') : '-';
}

function hari_tanggal($date): string
{
    return $date ? Carbon::parse($date)->locale('id')->translatedFormat('l, d F Y') : '-';
}

function angka_laporan($value): string
{
    return number_format((float) $value, 2, ',', '.');
}

function rupiah_laporan($value): string
{
    return 'Rp ' . angka_laporan($value);
}

function rupiah_singkat($value): string
{
    $v = (float) $value;
    $neg = $v < 0 ? '-' : '';
    $v = abs($v);

    if ($v >= 1000000) {
        return $neg . rtrim(rtrim(number_format($v / 1000000, 1, ',', '.'), '0'), ',') . ' jt';
    }
    if ($v >= 1000) {
        return $neg . number_format(round($v / 1000), 0, ',', '.') . ' rb';
    }

    return $neg . number_format($v, 0, ',', '.');
}

function label_musim(?string $periode): string
{
    [$musim, $tahun] = array_pad(explode('/', (string) $periode), 2, '');

    return trim('Musim ' . ($musim ?: '-') . ' · ' . ($tahun ?: '-'));
}

function judul_musim(?string $periode): string
{
    $nomor = (int) explode('/', (string) $periode)[0];
    $urutan = [
        1 => 'PERTAMA', 2 => 'KEDUA', 3 => 'KETIGA', 4 => 'KEEMPAT', 5 => 'KELIMA', 6 => 'KEENAM',
        7 => 'KETUJUH', 8 => 'KEDELAPAN', 9 => 'KESEMBILAN', 10 => 'KESEPULUH',
        11 => 'KESEBELAS', 12 => 'KE-DUA BELAS',
    ];
    $tabelRomawi = [
        [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
        [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
    ];

    $romawi = function (int $angka) use ($tabelRomawi): string {
        if ($angka < 1) {
            return '-';
        }
        $sisa = $angka;
        $hasil = '';
        foreach ($tabelRomawi as [$nilai, $simbol]) {
            while ($sisa >= $nilai) {
                $hasil .= $simbol;
                $sisa -= $nilai;
            }
        }

        return $hasil;
    };

    $kata = $urutan[$nomor] ?? 'KE-' . ($nomor ?: '-');

    return "MUSIM TANAM {$kata} (MT {$romawi($nomor)})";
}
