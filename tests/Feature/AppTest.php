<?php

namespace Tests\Feature;

use App\Exports\LaporanExcel;
use App\Http\Controllers\LaporanController;
use App\Models\Komoditas;
use App\Models\Lahan;
use App\Models\MusimTanam;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AppTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create(['username' => 'admin', 'password' => 'admin123', 'name' => 'Admin Koperasi']);
    }

    private function contohMusim(User $user): array
    {
        $komoditas = Komoditas::create(['nama' => 'Padi']);
        $lahan = Lahan::create([
            'nama' => 'Sawah Utara', 'pengelola' => 'Ahmad Suryana', 'lokasi' => 'Tuban',
            'pemilik' => 'Pak Amin', 'luas' => '2 hektar', 'komoditas_id' => $komoditas->id,
        ]);

        $response = $this->actingAs($user)->post('/aplikasi/musim-tanam', [
            'lahanId' => $lahan->id,
            'musim' => 1,
            'tahun' => 2026,
            'tanggalMulai' => '2026-01-05',
            'tanggalPanen' => '2026-04-20',
            'biayaSewaLahan' => '50000',
            'sisaUangDitabungan' => '15000',
            'hasilPanen' => '2000000',
            'modals' => [
                ['tanggal' => '2026-01-10', 'rincian' => 'Pencairan kantor pusat', 'nominal' => '450000'],
            ],
            'biayaAdmin' => [
                ['tanggal' => '2026-01-04', 'rincian' => 'Administrasi', 'nominal' => '25000'],
            ],
            'ujrohPelunasan' => [
                ['tanggal' => '2026-01-06', 'rincian' => 'Jasa penggarap', 'nominal' => '150000'],
            ],
            'pekerja' => [
                ['tanggal' => '2026-01-08', 'kegiatan' => 'Bajak sawah', 'jumlahTenagaKerja' => '4', 'upahPekerja' => '100000'],
            ],
            'biayaSaprotan' => [
                ['tanggal' => '2026-01-15', 'namaObatAlat' => 'Insektisida', 'jumlah' => '2', 'harga' => '85000', 'keterangan' => '', 'toko' => ''],
            ],
            'biayaOperasional' => [],
            'bisarohZakat' => [],
        ]);

        return [$lahan, $response];
    }

    public function test_halaman_login_tampil(): void
    {
        $this->get('/login')->assertOk()->assertSee('Masuk');
    }

    public function test_halaman_butuh_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_login_berhasil(): void
    {
        $this->admin();

        $this->post('/login', ['username' => 'admin', 'password' => 'admin123'])
            ->assertRedirect('/dashboard');

        $this->assertAuthenticated();
    }

    public function test_login_salah_ditolak(): void
    {
        $this->admin();

        $this->post('/login', ['username' => 'admin', 'password' => 'salah'])
            ->assertSessionHasErrors('login');

        $this->assertGuest();
    }

    public function test_login_ingat_saya(): void
    {
        $user = $this->admin();

        $this->post('/login', ['username' => 'admin', 'password' => 'admin123', 'remember' => '1'])
            ->assertRedirect('/dashboard');

        $this->assertAuthenticated();
        $this->assertNotNull($user->fresh()->remember_token);
    }

    public function test_halaman_akun_tampil(): void
    {
        $user = $this->admin();

        $this->actingAs($user)->get('/akun')->assertOk()->assertSee('Ganti Password');
    }

    public function test_ubah_data_akun_dan_password(): void
    {
        $user = $this->admin();

        $this->actingAs($user)->put('/akun', [
            'name' => 'Admin Baru',
            'username' => 'adminbaru',
            'password_baru' => 'rahasia123',
            'password_baru_confirmation' => 'rahasia123',
        ])->assertSessionHasNoErrors();

        $fresh = $user->fresh();
        $this->assertSame('Admin Baru', $fresh->name);
        $this->assertSame('adminbaru', $fresh->username);
        $this->assertTrue(Hash::check('rahasia123', $fresh->password));
    }

    public function test_ubah_akun_tanpa_ganti_password(): void
    {
        $user = $this->admin();
        $hashLama = $user->password;

        $this->actingAs($user)->put('/akun', [
            'name' => 'Nama Baru',
            'username' => 'admin',
            'password_baru' => '',
            'password_baru_confirmation' => '',
        ])->assertSessionHasNoErrors();

        $this->assertSame('Nama Baru', $user->fresh()->name);
        $this->assertSame($hashLama, $user->fresh()->password);
    }

    public function test_username_akun_tidak_boleh_dobel(): void
    {
        $user = $this->admin();
        User::create(['username' => 'petani', 'password' => 'x', 'name' => 'Petani']);

        $this->actingAs($user)->put('/akun', [
            'name' => 'Admin',
            'username' => 'petani',
        ])->assertSessionHasErrors('username');
    }

    public function test_halaman_utama_tampil(): void
    {
        $user = $this->admin();

        foreach ([
            '/dashboard', '/lahan', '/lahan/create', '/lahan/komoditas',
            '/obat', '/obat/create', '/aplikasi/musim-tanam', '/aplikasi/musim-tanam/create',
        ] as $url) {
            $this->actingAs($user)->get($url)->assertOk();
        }
    }

    public function test_simpan_musim_tanam_dan_hitung_ringkasan(): void
    {
        $user = $this->admin();
        [$lahan, $response] = $this->contohMusim($user);

        $response->assertRedirect('/aplikasi/musim-tanam')->assertSessionHasNoErrors();

        $musim = MusimTanam::with('rincian')->first();
        $this->assertSame('1/2026', $musim->periode);
        $this->assertCount(5, $musim->rincian);

        $r = $musim->ringkasan();
        $this->assertEquals(2450000, $r['totalModal']);
        $this->assertEquals(795000, $r['totalBiaya']);
        $this->assertEquals(1205000, $r['labaRugi']);
        $this->assertEquals(1655000, $r['modalAkhir']);
    }

    public function test_tanggal_panen_boleh_kosong(): void
    {
        $user = $this->admin();
        $komoditas = Komoditas::create(['nama' => 'Padi']);
        $lahan = Lahan::create([
            'nama' => 'Sawah Utara', 'pengelola' => 'Ahmad', 'lokasi' => 'Tuban',
            'pemilik' => 'Pak Amin', 'luas' => '2 hektar', 'komoditas_id' => $komoditas->id,
        ]);

        $this->actingAs($user)->post('/aplikasi/musim-tanam', [
            'lahanId' => $lahan->id,
            'musim' => 2,
            'tahun' => 2026,
            'tanggalMulai' => '2026-05-02',
            'tanggalPanen' => '',
        ])->assertRedirect('/aplikasi/musim-tanam')->assertSessionHasNoErrors();

        $this->assertNull(MusimTanam::first()->tanggal_panen);
    }

    public function test_periode_dobel_ditolak(): void
    {
        $user = $this->admin();
        [$lahan] = $this->contohMusim($user);

        $this->actingAs($user)->post('/aplikasi/musim-tanam', [
            'lahanId' => $lahan->id,
            'musim' => 1,
            'tahun' => 2026,
            'tanggalMulai' => '2026-02-05',
            'tanggalPanen' => '2026-05-20',
        ])->assertSessionHasErrors('periode');
    }

    public function test_lahan_dengan_musim_tidak_bisa_dihapus(): void
    {
        $user = $this->admin();
        [$lahan] = $this->contohMusim($user);

        $this->actingAs($user)->delete("/lahan/{$lahan->id}")->assertSessionHas('gagal');
        $this->assertDatabaseHas('lahan', ['id' => $lahan->id]);
    }

    public function test_export_excel_laporan(): void
    {
        $user = $this->admin();
        $this->contohMusim($user);
        $musim = MusimTanam::first();

        $response = $this->actingAs($user)
            ->get("/aplikasi/musim-tanam/{$musim->id}/excel?judul=hasilAkhir");

        $response->assertOk()
            ->assertDownload('Laporan-sawah-utara-12026-hasilakhir.xlsx')
            ->assertHeader(
                'content-type',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            );

        $tmp = $response->baseResponse->getFile()->getPathname();
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($tmp);
        $this->assertSame('RINGKASAN KEUANGAN', $spreadsheet->getActiveSheet()->getCell('A19')->getValue());
        $this->assertCount(2, $spreadsheet->getActiveSheet()->getDrawingCollection());
        $this->assertTrue($spreadsheet->getActiveSheet()->getShowGridlines());
        unlink($tmp);
    }

    public function test_struktur_excel_hasil_akhir_mengikuti_pdf(): void
    {
        $user = $this->admin();
        $this->contohMusim($user);
        $musim = MusimTanam::first();
        $musim->load(['lahan.komoditas', 'rincian', 'pekerja', 'saprotan']);

        $sheet = LaporanExcel::buat($musim, 'hasilAkhir', LaporanController::SECTIONS)->getActiveSheet();

        $this->assertStringContainsString('KOPERASI KONSUMEN CINDE BAROKAH SEJAHTERA', (string) $sheet->getCell('B1')->getValue());
        $this->assertCount(2, $sheet->getDrawingCollection());
        $this->assertSame('double', $sheet->getStyle('B5')->getBorders()->getBottom()->getBorderStyle());
        $this->assertStringContainsString('LAPORAN USAHA TANI', (string) $sheet->getCell('A7')->getValue());
        $this->assertSame('IDENTITAS USAHA TANI', $sheet->getCell('A9')->getValue());
        $this->assertSame('RINGKASAN KEUANGAN', $sheet->getCell('A19')->getValue());
        $this->assertSame('Modal Akhir', $sheet->getCell('A34')->getValue());
        $this->assertArrayHasKey('A34:F34', $sheet->getMergeCells());
        $this->assertArrayNotHasKey('D34:G34', $sheet->getMergeCells());
        $this->assertSame(
            '_("Rp"* #,##0.00_);_("Rp"* -#,##0.00_);_("Rp"* "-"??_);_(@_)',
            $sheet->getStyle('G34')->getNumberFormat()->getFormatCode(),
        );
        $this->assertSame(10.0, $sheet->getRowDimension(8)->getRowHeight());
        $this->assertSame(8.0, $sheet->getRowDimension(23)->getRowHeight());
        $this->assertSame(8.0, $sheet->getRowDimension(32)->getRowHeight());
    }

    public function test_excel_satu_rincian(): void
    {
        $user = $this->admin();
        $this->contohMusim($user);
        $musim = MusimTanam::first();
        $musim->load(['lahan.komoditas', 'rincian', 'pekerja', 'saprotan']);

        $sheet = LaporanExcel::buat($musim, 'pembiayaan', LaporanController::SECTIONS)->getActiveSheet();

        $this->assertSame('MODAL', $sheet->getCell('A1')->getValue());
        $this->assertSame('No.', $sheet->getCell('A3')->getValue());
        $this->assertSame('Pencairan kantor pusat', $sheet->getCell('C4')->getValue());
    }

    public function test_halaman_laporan_tampil(): void
    {
        $user = $this->admin();
        $this->contohMusim($user);
        $musim = MusimTanam::first();

        $this->actingAs($user)->get("/aplikasi/musim-tanam/{$musim->id}/laporan")
            ->assertOk()
            ->assertSee('Ringkasan Keuangan')
            ->assertSee('Export Excel');

        $this->actingAs($user)->get("/aplikasi/musim-tanam/{$musim->id}/laporan?judul=pembiayaan")
            ->assertOk()
            ->assertSee('Pencairan kantor pusat');
    }

    public function test_autosave_store_mengembalikan_json(): void
    {
        $user = $this->admin();
        $komoditas = Komoditas::create(['nama' => 'Padi']);
        $lahan = Lahan::create([
            'nama' => 'Sawah Utara', 'pengelola' => 'Ahmad', 'lokasi' => 'Tuban',
            'pemilik' => 'Pak Amin', 'luas' => '2 hektar', 'komoditas_id' => $komoditas->id,
        ]);

        $response = $this->actingAs($user)->postJson('/aplikasi/musim-tanam', [
            'lahanId' => $lahan->id,
            'musim' => 2,
            'tahun' => 2026,
            'tanggalMulai' => '2026-05-02',
            'tanggalPanen' => '',
            'modals' => [
                ['tanggal' => '2026-05-03', 'rincian' => 'Pencairan kantor pusat', 'nominal' => '450000'],
            ],
            'hasilPanen' => '1000000',
        ]);

        $musim = MusimTanam::first();
        $response->assertOk()
            ->assertJsonPath('id', $musim->id)
            ->assertJsonPath('updateUrl', route('musim.update', $musim))
            ->assertJsonPath('editUrl', route('musim.edit', $musim));

        $this->assertSame('2/2026', $musim->periode);
        $this->assertNull($musim->tanggal_panen);
        $this->assertCount(2, $musim->rincian);
        $this->assertCount(1, $musim->modals);
    }

    public function test_autosave_update_mengembalikan_json(): void
    {
        $user = $this->admin();
        $this->contohMusim($user);
        $musim = MusimTanam::first();

        $response = $this->actingAs($user)->putJson("/aplikasi/musim-tanam/{$musim->id}", [
            'lahanId' => $musim->lahan_id,
            'musim' => 1,
            'tahun' => 2026,
            'tanggalMulai' => '2026-01-06',
            'tanggalPanen' => '2026-04-21',
            'modals' => [
                ['tanggal' => '2026-01-10', 'rincian' => 'Pencairan kantor pusat', 'nominal' => '500000'],
            ],
            'hasilPanen' => '2500000',
        ]);

        $response->assertOk()
            ->assertJsonPath('id', $musim->id)
            ->assertJsonPath('message', 'Catatan musim tanam diperbarui.');

        $musim->refresh();
        $this->assertSame('2026-01-06', $musim->tanggal_mulai->format('Y-m-d'));
        $this->assertSame('2026-04-21', $musim->tanggal_panen->format('Y-m-d'));
        $this->assertCount(2, $musim->rincian);
        $this->assertCount(1, $musim->modals);
    }

    public function test_autosave_validasi_mengembalikan_422(): void
    {
        $user = $this->admin();

        $this->actingAs($user)->postJson('/aplikasi/musim-tanam', [
            'musim' => '',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['lahanId', 'musim', 'tahun', 'tanggalMulai']);

        $this->assertDatabaseCount('musim_tanam', 0);
    }
}
