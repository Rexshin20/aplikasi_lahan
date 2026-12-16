<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MusimTanam extends Model
{
    protected $table = 'musim_tanam';

    public $timestamps = false;

    protected $fillable = ['lahan_id', 'tanggal_mulai', 'tanggal_panen', 'periode'];

    protected $casts = [
        'tanggal_mulai' => 'date:Y-m-d',
        'tanggal_panen' => 'date:Y-m-d',
    ];

    public function lahan()
    {
        return $this->belongsTo(Lahan::class, 'lahan_id');
    }

    public function rincian()
    {
        return $this->hasMany(Rincian::class, 'musim_tanam_id');
    }

    public function pekerja()
    {
        return $this->hasMany(Pekerja::class, 'musim_tanam_id');
    }

    public function saprotan()
    {
        return $this->hasMany(Saprotan::class, 'musim_tanam_id');
    }

    public function rincianJenis(string $jenis)
    {
        $rows = $this->relationLoaded('rincian') ? $this->rincian : $this->rincian()->get();

        return $rows->where('jenis', $jenis)->values();
    }

    public function getModalsAttribute()
    {
        return $this->rincianJenis('modal');
    }

    public function getBiayaAdminAttribute()
    {
        return $this->rincianJenis('biaya_admin');
    }

    public function getBiayaSewaLahanAttribute()
    {
        return $this->rincianJenis('biaya_sewa_lahan');
    }

    public function getBiayaOperasionalAttribute()
    {
        return $this->rincianJenis('biaya_operasional');
    }

    public function getHasilPanenAttribute()
    {
        return $this->rincianJenis('hasil_panen');
    }

    public function getUjrohAttribute()
    {
        return $this->rincianJenis('ujroh');
    }

    public function getPelunasanAttribute()
    {
        return $this->rincianJenis('pelunasan');
    }

    public function getBisarohZakatAttribute()
    {
        return $this->rincianJenis('bisaroh_zakat');
    }

    public function ringkasan(): array
    {
        $totalPembiayaan = (float) $this->modals->sum('nominal');
        $totalHasilPanen = (float) $this->hasilPanen->sum('nominal');
        $totalModal = $totalPembiayaan + $totalHasilPanen;
        $totalAdmin = (float) $this->biayaAdmin->sum('nominal');
        $totalSewa = (float) $this->biayaSewaLahan->sum('nominal');
        $totalUjroh = (float) $this->ujroh->sum('nominal');
        $totalPelunasan = (float) $this->pelunasan->sum('nominal');
        $totalUjrohPelunasan = $totalUjroh + $totalPelunasan;
        $totalPekerja = (float) $this->pekerja->sum('jumlah_upah');
        $totalSaprotan = (float) $this->saprotan->sum('total');
        $totalOperasional = (float) $this->biayaOperasional->sum('nominal');
        $totalBisaroh = (float) $this->bisarohZakat->sum('nominal');
        $totalBiaya = $totalAdmin + $totalSewa + $totalUjroh + $totalPelunasan
            + $totalPekerja + $totalSaprotan + $totalOperasional + $totalBisaroh;

        return [
            'totalPembiayaan' => $totalPembiayaan,
            'totalHasilPanen' => $totalHasilPanen,
            'totalModal' => $totalModal,
            'totalAdmin' => $totalAdmin,
            'totalSewa' => $totalSewa,
            'totalUjroh' => $totalUjroh,
            'totalPelunasan' => $totalPelunasan,
            'totalUjrohPelunasan' => $totalUjrohPelunasan,
            'totalPekerja' => $totalPekerja,
            'totalSaprotan' => $totalSaprotan,
            'totalOperasional' => $totalOperasional,
            'totalBisaroh' => $totalBisaroh,
            'totalBiaya' => $totalBiaya,
            'labaRugi' => $totalHasilPanen - $totalBiaya,
            'modalAkhir' => $totalModal - $totalBiaya,
        ];
    }
}
