<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('musim_tanam_pekerja', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('musim_tanam_id');
            $table->date('tanggal');
            $table->string('kegiatan', 255);
            $table->integer('jumlah_tenaga_kerja');
            $table->decimal('upah_pekerja', 15, 2);
            $table->decimal('jumlah_upah', 15, 2);
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['musim_tanam_id', 'tanggal', 'kegiatan'], 'unik_pekerja');
            $table->foreign('musim_tanam_id', 'fk_pekerja_musim')
                ->references('id')->on('musim_tanam')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('musim_tanam_pekerja');
    }
};
