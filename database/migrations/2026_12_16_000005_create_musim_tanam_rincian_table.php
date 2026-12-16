<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('musim_tanam_rincian', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('musim_tanam_id');
            $table->string('jenis', 50);
            $table->date('tanggal');
            $table->string('rincian', 255);
            $table->decimal('nominal', 15, 2);
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['musim_tanam_id', 'jenis', 'tanggal', 'rincian'], 'unik_rincian');
            $table->foreign('musim_tanam_id', 'fk_rincian_musim')
                ->references('id')->on('musim_tanam')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('musim_tanam_rincian');
    }
};
