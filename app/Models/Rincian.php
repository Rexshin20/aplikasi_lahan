<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rincian extends Model
{
    protected $table = 'musim_tanam_rincian';

    public $timestamps = false;

    protected $fillable = ['musim_tanam_id', 'jenis', 'tanggal', 'rincian', 'nominal'];

    protected $casts = [
        'tanggal' => 'date:Y-m-d',
        'nominal' => 'float',
    ];

    public function musimTanam()
    {
        return $this->belongsTo(MusimTanam::class, 'musim_tanam_id');
    }
}
