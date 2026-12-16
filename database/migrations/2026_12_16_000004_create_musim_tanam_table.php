<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('musim_tanam', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('lahan_id');
            $table->date('tanggal_mulai')->nullable();
            $table->date('tanggal_panen')->nullable();
            $table->string('periode', 20);
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['lahan_id', 'periode'], 'unik_lahan_periode');
            $table->foreign('lahan_id', 'fk_musim_lahan')
                ->references('id')->on('lahan')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('musim_tanam');
    }
};
