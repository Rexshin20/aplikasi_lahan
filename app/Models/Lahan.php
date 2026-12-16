<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lahan extends Model
{
    protected $table = 'lahan';

    public $timestamps = false;

    protected $fillable = ['nama', 'pengelola', 'lokasi', 'pemilik', 'luas', 'komoditas_id'];

    public function komoditas()
    {
        return $this->belongsTo(Komoditas::class, 'komoditas_id');
    }

    public function musimTanam()
    {
        return $this->hasMany(MusimTanam::class, 'lahan_id');
    }
}
