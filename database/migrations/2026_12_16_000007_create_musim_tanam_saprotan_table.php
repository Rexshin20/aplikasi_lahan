<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('musim_tanam_saprotan', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('musim_tanam_id');
            $table->date('tanggal');
            $table->string('nama_obat_alat', 255);
            $table->decimal('jumlah', 15, 2);
            $table->decimal('harga', 15, 2);
            $table->decimal('total', 15, 2);
            $table->string('keterangan', 255)->nullable();
            $table->string('toko', 255)->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['musim_tanam_id', 'tanggal', 'nama_obat_alat'], 'unik_saprotan');
            $table->foreign('musim_tanam_id', 'fk_saprotan_musim')
                ->references('id')->on('musim_tanam')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('musim_tanam_saprotan');
    }
};
