<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Saprotan extends Model
{
    protected $table = 'musim_tanam_saprotan';

    public $timestamps = false;

    protected $fillable = [
        'musim_tanam_id', 'tanggal', 'nama_obat_alat', 'jumlah', 'harga', 'total', 'keterangan', 'toko',
    ];

    protected $casts = [
        'tanggal' => 'date:Y-m-d',
        'jumlah' => 'float',
        'harga' => 'float',
        'total' => 'float',
    ];

    public function musimTanam()
    {
        return $this->belongsTo(MusimTanam::class, 'musim_tanam_id');
    }
}
