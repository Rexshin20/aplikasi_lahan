<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pekerja extends Model
{
    protected $table = 'musim_tanam_pekerja';

    public $timestamps = false;

    protected $fillable = [
        'musim_tanam_id', 'tanggal', 'kegiatan', 'jumlah_tenaga_kerja', 'upah_pekerja', 'jumlah_upah',
    ];

    protected $casts = [
        'tanggal' => 'date:Y-m-d',
        'jumlah_tenaga_kerja' => 'integer',
        'upah_pekerja' => 'float',
        'jumlah_upah' => 'float',
    ];

    public function musimTanam()
    {
        return $this->belongsTo(MusimTanam::class, 'musim_tanam_id');
    }
}
