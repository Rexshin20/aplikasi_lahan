<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Komoditas extends Model
{
    protected $table = 'komoditas';

    public $timestamps = false;

    protected $fillable = ['nama'];

    public function lahan()
    {
        return $this->hasMany(Lahan::class, 'komoditas_id');
    }
}
