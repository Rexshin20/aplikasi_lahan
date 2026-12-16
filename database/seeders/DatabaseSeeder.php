<?php

namespace Database\Seeders;

use App\Models\Komoditas;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['username' => 'admin'],
            [
                'password' => env('ADMIN_PASSWORD', 'admin123'),
                'name' => 'Admin Koperasi',
            ],
        );

        foreach (['Padi', 'Jagung'] as $nama) {
            Komoditas::firstOrCreate(['nama' => $nama]);
        }
    }
}
