<?php

namespace App\Exports;

use App\Models\MusimTanam;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;
use PhpOffice\PhpSpreadsheet\Worksheet\PageSetup;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

/**
 * Menyusun laporan sebagai spreadsheet, mengikuti layout laporan PDF.
 */
class LaporanExcel
{
    private const KOPERASI = [
        'nama' => 'KOPERASI KONSUMEN CINDE BAROKAH SEJAHTERA',
        'ahu' => 'AHU-0004655.AH.01.29.TAHUN 2026',
        'nik' => '3523070230034',
        'nib' => '2105260044023',
        'telepon' => '085177421819',
        'email' => 'konsumencindebarokahsejahtera@gmail.com',
        'alamat' => 'Ds. Plumpung, RT.005/RW.004, Ds. Sumurcinde, Kec. Soko, Kab. Tuban',
        'direktur' => 'SUDIONO',
    ];

    private const HIJAU_TUA = '1B5E20';
    private const HIJAU = '2E7D32';
    private const HIJAU_MUDA = 'C7E0A7';
    private const HIJAU_TEKS = '183D18';
    private const KUNING = 'F5CF3A';
    private const GARIS = '2F2F2F';

    private const FORMAT_UANG = '_("Rp"* #,##0.00_);_("Rp"* -#,##0.00_);_("Rp"* "-"??_);_(@_)';

    public static function buat(MusimTanam $musim, string $judul, array $sections): Spreadsheet
    {
        $spreadsheet = new Spreadsheet();
        $spreadsheet->getProperties()
            ->setTitle('Laporan ' . label_musim($musim->periode))
            ->setCreator(self::KOPERASI['nama']);

        $spreadsheet->getDefaultStyle()->getFont()->setName('Calibri')->setSize(10);

        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Laporan');
        $sheet->setShowGridlines(true);

        $akhir = 'G';
        self::aturHalaman($sheet);

        if ($judul === 'hasilAkhir') {
            self::aturLebarKolomHasilAkhir($sheet);
            $baris = self::tulisKop($sheet, $akhir);
            $baris = self::tulisJudul($sheet, $baris, $akhir, $musim);
            $baris = self::spacer($sheet, $baris, 10);
            $baris = self::tulisIdentitas($sheet, $baris, $akhir, $musim);
            $baris = self::spacer($sheet, $baris, 10);
            $baris = self::tulisRingkasan($sheet, $baris, $akhir, $musim);
            self::tulisTandaTangan($sheet, $baris + 2, $akhir);
        } else {
            $label = collect($sections)->firstWhere('kunci', $judul)['label'] ?? '';
            $baris = self::tulisBar($sheet, 1, $akhir, mb_strtoupper($label), self::KUNING, '111111', true);
            $baris++;
            self::tulisRincian($sheet, $baris, $musim, $judul);
        }

        return $spreadsheet;
    }

    private static function aturHalaman(Worksheet $sheet): void
    {
        $page = $sheet->getPageSetup();
        $page->setPaperSize(PageSetup::PAPERSIZE_A4);
        $page->setOrientation(PageSetup::ORIENTATION_PORTRAIT);
        $page->setFitToWidth(1);
        $page->setFitToHeight(0);
        $page->setHorizontalCentered(true);
        if (method_exists($page, 'setFitToPage')) {
            $page->setFitToPage(true);
        }

        $margin = $sheet->getPageMargins();
        $margin->setTop(0.4);
        $margin->setBottom(0.4);
        $margin->setLeft(0.45);
        $margin->setRight(0.45);
    }

    private static function aturLebarKolomHasilAkhir(Worksheet $sheet): void
    {
        foreach (['A' => 28, 'B' => 6, 'C' => 24, 'D' => 18, 'E' => 14, 'F' => 14, 'G' => 18] as $kolom => $lebar) {
            $sheet->getColumnDimension($kolom)->setWidth($lebar);
        }
    }

    private static function spacer(Worksheet $sheet, int $baris, float $tinggi): int
    {
        $sheet->getRowDimension($baris)->setRowHeight($tinggi);

        return $baris + 1;
    }

    private static function tulisKop(Worksheet $sheet, string $akhir): int
    {
        $k = self::KOPERASI;
        $teksAwal = 'B';
        $teksAkhir = 'F';

        $sheet->mergeCells("{$teksAwal}1:{$teksAkhir}1");
        $sheet->setCellValue('B1', $k['nama']);
        $sheet->getStyle("{$teksAwal}1:{$teksAkhir}1")->applyFromArray([
            'font' => ['bold' => true, 'size' => 14],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        $baris = [
            [$k['ahu'], true],
            ['NIK : ' . $k['nik'] . ' - NIB : ' . $k['nib'], true],
            ['Telepon : ' . $k['telepon'] . ', e-mail : ' . $k['email'], false],
            [$k['alamat'], false],
        ];

        $nomor = 2;
        foreach ($baris as [$teks, $tebal]) {
            $sheet->mergeCells("{$teksAwal}{$nomor}:{$teksAkhir}{$nomor}");
            $sheet->setCellValue("{$teksAwal}{$nomor}", $teks);
            $style = [
                'font' => ['bold' => $tebal, 'size' => 9],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
            ];
            if ($teks === $k['alamat']) {
                $style['font']['italic'] = true;
            }
            $sheet->getStyle("{$teksAwal}{$nomor}:{$teksAkhir}{$nomor}")->applyFromArray($style);
            $nomor++;
        }

        $barisAlamat = $nomor - 1;
        $sheet->getStyle("A{$barisAlamat}:{$akhir}{$barisAlamat}")->getBorders()->getBottom()
            ->setBorderStyle(Border::BORDER_DOUBLE)->getColor()->setRGB(self::HIJAU_TUA);

        self::tempelLogo($sheet, 'A1', public_path('images/logo-koperasi-indonesia.webp'), 'logo-koperasi');
        self::tempelLogo($sheet, 'G1', public_path('images/logo-cinde.jpeg'), 'logo-cinde');

        return $nomor + 1;
    }

    private static function tempelLogo(Worksheet $sheet, string $sel, string $sumber, string $nama): void
    {
        if (! is_file($sumber)) {
            return;
        }

        $drawing = new Drawing();
        $drawing->setName($nama);
        $drawing->setPath(self::logoPng($sumber, $nama));
        $drawing->setCoordinates($sel);
        $drawing->setOffsetX(10);
        $drawing->setOffsetY(2);
        $drawing->setHeight(50);
        $sheet->getDrawingCollection()->append($drawing);
    }

    /**
     * Excel tidak menampilkan webp dengan andal, jadi logo disimpan ulang sebagai PNG.
     */
    private static function logoPng(string $sumber, string $nama): string
    {
        $tujuan = storage_path('app/laporan/' . $nama . '.png');

        if (is_file($tujuan) && filemtime($tujuan) >= filemtime($sumber)) {
            return $tujuan;
        }

        $folder = dirname($tujuan);
        if (! is_dir($folder)) {
            mkdir($folder, 0775, true);
        }

        $gambar = match (strtolower(pathinfo($sumber, PATHINFO_EXTENSION))) {
            'webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($sumber) : null,
            'jpeg', 'jpg' => @imagecreatefromjpeg($sumber),
            'png' => @imagecreatefrompng($sumber),
            default => null,
        };

        if (! $gambar) {
            return $sumber;
        }

        imagepalettetotruecolor($gambar);
        imagesavealpha($gambar, true);
        imagepng($gambar, $tujuan);
        imagedestroy($gambar);

        return is_file($tujuan) ? $tujuan : $sumber;
    }

    private static function tulisJudul(Worksheet $sheet, int $baris, string $akhir, MusimTanam $musim): int
    {
        $teks = mb_strtoupper(
            'Laporan Usaha Tani ' . ($musim->lahan?->komoditas->nama ?? 'Padi')
            . ' - ' . judul_musim($musim->periode) . "\n"
            . 'Lahan ' . ($musim->lahan?->nama ?? '-'),
        );

        $sheet->mergeCells("A{$baris}:{$akhir}{$baris}");
        $sheet->setCellValue("A{$baris}", $teks);
        $sheet->getRowDimension($baris)->setRowHeight(34);
        $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray([
            'font' => ['bold' => true, 'size' => 12, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::HIJAU_TUA]],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
                'wrapText' => true,
            ],
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => self::HIJAU_TUA]]],
        ]);

        return $baris + 1;
    }

    private static function tulisBar(
        Worksheet $sheet,
        int $baris,
        string $akhir,
        string $teks,
        string $warna = self::HIJAU,
        string $warnaTeks = 'FFFFFF',
        bool $tengah = false,
    ): int {
        $sheet->mergeCells("A{$baris}:{$akhir}{$baris}");
        $sheet->setCellValue("A{$baris}", $teks);
        $sheet->getRowDimension($baris)->setRowHeight(18);
        $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray([
            'font' => ['bold' => true, 'size' => 9, 'color' => ['rgb' => $warnaTeks]],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => $warna]],
            'alignment' => [
                'horizontal' => $tengah ? Alignment::HORIZONTAL_CENTER : Alignment::HORIZONTAL_LEFT,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => self::HIJAU_TUA]]],
        ]);

        return $baris + 1;
    }

    private static function tulisIdentitas(Worksheet $sheet, int $baris, string $akhir, MusimTanam $musim): int
    {
        $baris = self::tulisBar($sheet, $baris, $akhir, 'IDENTITAS USAHA TANI');

        $data = [
            ['Nama kelompok/pengelola', $musim->lahan?->pengelola ?? '-'],
            ['Lokasi lahan', $musim->lahan?->lokasi ?? '-'],
            ['Pemilik lahan', $musim->lahan?->pemilik ?? '-'],
            ['Luas lahan (ha)', $musim->lahan?->luas ?? '-'],
            ['Jenis Tanaman', $musim->lahan?->komoditas->nama ?? '-'],
            ['Tanggal mulai tanam', tanggal_panjang($musim->tanggal_mulai, true)],
            ['Tanggal panen', tanggal_panjang($musim->tanggal_panen, true)],
            ['Periode/tahun', $musim->periode],
        ];

        foreach ($data as [$label, $nilai]) {
            $sheet->mergeCells("C{$baris}:{$akhir}{$baris}");
            $sheet->setCellValue("A{$baris}", $label);
            $sheet->setCellValue("B{$baris}", ':');
            $sheet->setCellValue("C{$baris}", mb_strtoupper((string) $nilai));

            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray([
                'font' => ['bold' => true, 'size' => 9],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'wrapText' => true],
            ]);
            $sheet->getStyle("B{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $baris++;
        }

        return $baris;
    }

    private static function tulisRingkasan(Worksheet $sheet, int $baris, string $akhir, MusimTanam $musim): int
    {
        $r = $musim->ringkasan();

        $baris = self::tulisBar($sheet, $baris, $akhir, 'RINGKASAN KEUANGAN');

        $rows = [
            ['Modal', $r['totalPembiayaan'], ''],
            ['Hasil Panen', $r['totalHasilPanen'], ''],
            ['Total Modal', $r['totalModal'], 'total'],
            ['Biaya Admin', $r['totalAdmin'], ''],
            ['Biaya Sewa Lahan', $r['totalSewa'], ''],
            ['Ujroh & Pelunasan', $r['totalUjrohPelunasan'], ''],
            ['Biaya Pekerja', $r['totalPekerja'], ''],
            ['Biaya Saprotan', $r['totalSaprotan'], ''],
            ['Biaya Operasional', $r['totalOperasional'], ''],
            ['Bisaroh & Zakat', $r['totalBisaroh'], ''],
            ['Total Biaya', $r['totalBiaya'], 'total'],
            ['Laba/Rugi', $r['labaRugi'], $r['labaRugi'] > 0 ? 'laba' : ($r['labaRugi'] < 0 ? 'rugi' : '')],
            ['Modal Akhir', $r['modalAkhir'], 'final'],
        ];

        foreach ($rows as [$label, $nilai, $kelas]) {
            $sheet->mergeCells("A{$baris}:C{$baris}");
            $sheet->mergeCells("D{$baris}:{$akhir}{$baris}");
            $sheet->setCellValue("A{$baris}", $label);
            $sheet->setCellValue("D{$baris}", (float) $nilai);

            $style = [
                'font' => ['bold' => true, 'size' => 10],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
                'borders' => ['bottom' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'D5DCE5']]],
            ];
            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray($style);
            $sheet->getStyle("D{$baris}:{$akhir}{$baris}")->getAlignment()
                ->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("D{$baris}:{$akhir}{$baris}")->getNumberFormat()->setFormatCode(self::FORMAT_UANG);

            $fill = match ($kelas) {
                'total' => self::HIJAU_MUDA,
                'laba' => 'E3F2E1',
                'rugi' => 'FDE8E8',
                'final' => self::HIJAU_TUA,
                default => null,
            };

            if ($fill) {
                $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->getFill()
                    ->setFillType(Fill::FILL_SOLID)->getStartColor()->setRGB($fill);
            }

            $warna = match ($kelas) {
                'total' => self::HIJAU_TEKS,
                'laba' => '14532D',
                'rugi' => '7F1D1D',
                'final' => 'FFFFFF',
                default => null,
            };
            if ($warna) {
                $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->getFont()->getColor()->setRGB($warna);
            }

            $baris++;
            if (in_array($label, ['Total Modal', 'Total Biaya'], true)) {
                $baris = self::spacer($sheet, $baris, 8);
            }
        }

        return $baris;
    }

    private static function tulisTandaTangan(Worksheet $sheet, int $baris, string $akhir): void
    {
        $kolomAwal = 'D';
        $lines = [
            'Tuban, ' . tanggal_panjang(now()),
            self::KOPERASI['nama'],
            'Direktur',
            '',
            self::KOPERASI['direktur'],
        ];

        foreach ($lines as $index => $teks) {
            $sheet->mergeCells("{$kolomAwal}{$baris}:{$akhir}{$baris}");
            $sheet->setCellValue("{$kolomAwal}{$baris}", $teks);
            $sheet->getStyle("{$kolomAwal}{$baris}:{$akhir}{$baris}")->applyFromArray([
                'font' => ['size' => 10, 'bold' => $index === count($lines) - 1],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
            ]);
            if ($index === count($lines) - 1) {
                $sheet->getStyle("{$kolomAwal}{$baris}")->getFont()->setUnderline(true);
            }
            $baris++;
        }
    }

    private static function tulisRincian(Worksheet $sheet, int $baris, MusimTanam $musim, string $judul): void
    {
        $akhir = 'G';

        if (in_array($judul, ['pembiayaan', 'biayaAdmin', 'operasional', 'bisaroh'], true)) {
            $rows = match ($judul) {
                'pembiayaan' => $musim->modals,
                'biayaAdmin' => $musim->biayaAdmin,
                'operasional' => $musim->biayaOperasional,
                'bisaroh' => $musim->bisarohZakat,
            };

            if (in_array($judul, ['operasional', 'bisaroh'], true) && $rows->isEmpty()) {
                $sheet->mergeCells("A{$baris}:{$akhir}{$baris}");
                $sheet->setCellValue("A{$baris}", 'Belum ada rincian.');
                $sheet->getStyle("A{$baris}")->getFont()->setItalic(true);
                return;
            }

            self::tabelRincian($sheet, $baris, $rows);
            return;
        }

        if ($judul === 'ujrohPelunasan') {
            $rows = $musim->ujroh->concat($musim->pelunasan)->sortBy('tanggal')->values();
            self::tabelRincian($sheet, $baris, $rows);
            return;
        }

        if ($judul === 'pekerja') {
            self::tabelPekerja($sheet, $baris, $musim);
            return;
        }

        if ($judul === 'saprotan') {
            self::tabelSaprotan($sheet, $baris, $musim);
        }
    }

    private static function tabelRincian(Worksheet $sheet, int $baris, $rows): void
    {
        $akhir = 'G';
        $kolom = ['No.', 'Tanggal', 'Rincian', 'Nominal'];

        foreach (['A' => 6, 'B' => 14, 'C' => 12, 'D' => 12, 'E' => 12, 'F' => 12, 'G' => 18] as $k => $lebar) {
            $sheet->getColumnDimension($k)->setWidth($lebar);
        }

        // Header
        $sheet->mergeCells("C{$baris}:F{$baris}");
        $sheet->setCellValue("A{$baris}", $kolom[0]);
        $sheet->setCellValue("B{$baris}", $kolom[1]);
        $sheet->setCellValue("C{$baris}", $kolom[2]);
        $sheet->setCellValue("G{$baris}", $kolom[3]);
        self::styleHeaderTabel($sheet, "A{$baris}:{$akhir}{$baris}");
        $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->getAlignment()->setWrapText(true);
        $baris++;
        $startData = $baris;

        foreach ($rows as $i => $row) {
            $sheet->mergeCells("C{$baris}:F{$baris}");
            $sheet->setCellValue("A{$baris}", $i + 1);
            $sheet->setCellValue("B{$baris}", tanggal_pendek($row->tanggal));
            $sheet->setCellValue("C{$baris}", $row->rincian);
            $sheet->setCellValue("G{$baris}", (float) $row->nominal);
            $sheet->getStyle("G{$baris}")->getNumberFormat()->setFormatCode(self::FORMAT_UANG);
            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray(self::styleBodyTabel($i));
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $sheet->getStyle("G{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $baris++;
        }

        if ($rows->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$akhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'Tidak ada data.');
            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray(self::styleBodyTabel(0));
            $sheet->getStyle("A{$baris}")->getFont()->setItalic(true);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $baris++;
        }

        $sheet->mergeCells("A{$baris}:F{$baris}");
        $sheet->setCellValue("A{$baris}", 'Jumlah');
        $sheet->setCellValue("G{$baris}", (float) $rows->sum('nominal'));
        $sheet->getStyle("G{$baris}")->getNumberFormat()->setFormatCode(self::FORMAT_UANG);
        self::styleFooterTabel($sheet, "A{$baris}:{$akhir}{$baris}");
    }

    private static function tabelPekerja(Worksheet $sheet, int $baris, MusimTanam $musim): void
    {
        $akhir = 'G';
        $r = $musim->ringkasan();

        foreach (['A' => 6, 'B' => 22, 'C' => 26, 'D' => 12, 'E' => 15, 'F' => 12, 'G' => 12] as $k => $lebar) {
            $sheet->getColumnDimension($k)->setWidth($lebar);
        }

        $sheet->mergeCells("F{$baris}:G{$baris}");
        $sheet->setCellValue("A{$baris}", 'No.');
        $sheet->setCellValue("B{$baris}", 'Hari/Tanggal');
        $sheet->setCellValue("C{$baris}", 'Kegiatan');
        $sheet->setCellValue("D{$baris}", 'Jumlah Tenaga Kerja');
        $sheet->setCellValue("E{$baris}", 'Upah Pekerja');
        $sheet->setCellValue("F{$baris}", 'Jumlah Upah');
        self::styleHeaderTabel($sheet, "A{$baris}:{$akhir}{$baris}");
        $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->getAlignment()->setWrapText(true);
        $sheet->getRowDimension($baris)->setRowHeight(26);
        $baris++;

        foreach ($musim->pekerja as $i => $row) {
            $sheet->mergeCells("F{$baris}:G{$baris}");
            $sheet->setCellValue("A{$baris}", $i + 1);
            $sheet->setCellValue("B{$baris}", hari_tanggal($row->tanggal));
            $sheet->setCellValue("C{$baris}", $row->kegiatan);
            $sheet->setCellValue("D{$baris}", (int) $row->jumlah_tenaga_kerja);
            $sheet->setCellValue("E{$baris}", (float) $row->upah_pekerja);
            $sheet->setCellValue("F{$baris}", (float) $row->jumlah_upah);
            $sheet->getStyle("E{$baris}:G{$baris}")->getNumberFormat()->setFormatCode(self::FORMAT_UANG);
            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray(self::styleBodyTabel($i));
            foreach (['A', 'D', 'E', 'F'] as $k) {
                $sheet->getStyle("{$k}{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            }
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $baris++;
        }

        if ($musim->pekerja->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$akhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'Tidak ada data.');
            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray(self::styleBodyTabel(0));
            $sheet->getStyle("A{$baris}")->getFont()->setItalic(true);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $baris++;
        }

        $sheet->mergeCells("A{$baris}:E{$baris}");
        $sheet->setCellValue("A{$baris}", 'Jumlah');
        $sheet->mergeCells("F{$baris}:G{$baris}");
        $sheet->setCellValue("F{$baris}", (float) $r['totalPekerja']);
        $sheet->getStyle("F{$baris}")->getNumberFormat()->setFormatCode(self::FORMAT_UANG);
        self::styleFooterTabel($sheet, "A{$baris}:{$akhir}{$baris}");
    }

    private static function tabelSaprotan(Worksheet $sheet, int $baris, MusimTanam $musim): void
    {
        $akhir = 'G';
        $r = $musim->ringkasan();

        foreach (['A' => 12, 'B' => 22, 'C' => 8, 'D' => 12, 'E' => 14, 'F' => 14, 'G' => 14] as $k => $lebar) {
            $sheet->getColumnDimension($k)->setWidth($lebar);
        }

        foreach (['Tanggal', 'Nama Obat/Alat', 'Jumlah', 'Harga', 'Total', 'Keterangan', 'Toko'] as $i => $label) {
            $sheet->setCellValue(self::kolom($i) . $baris, $label);
        }
        self::styleHeaderTabel($sheet, "A{$baris}:{$akhir}{$baris}");
        $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->getAlignment()->setWrapText(true);
        $baris++;

        foreach ($musim->saprotan as $i => $row) {
            $sheet->setCellValue("A{$baris}", tanggal_pendek($row->tanggal));
            $sheet->setCellValue("B{$baris}", $row->nama_obat_alat);
            $sheet->setCellValue("C{$baris}", (float) $row->jumlah);
            $sheet->setCellValue("D{$baris}", (float) $row->harga);
            $sheet->setCellValue("E{$baris}", (float) $row->total);
            $sheet->setCellValue("F{$baris}", $row->keterangan ?: '-');
            $sheet->setCellValue("G{$baris}", $row->toko ?: '-');
            $sheet->getStyle("D{$baris}:E{$baris}")->getNumberFormat()->setFormatCode(self::FORMAT_UANG);
            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray(self::styleBodyTabel($i));
            $sheet->getStyle("C{$baris}:E{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $baris++;
        }

        if ($musim->saprotan->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$akhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'Tidak ada data.');
            $sheet->getStyle("A{$baris}:{$akhir}{$baris}")->applyFromArray(self::styleBodyTabel(0));
            $sheet->getStyle("A{$baris}")->getFont()->setItalic(true);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $baris++;
        }

        $sheet->mergeCells("A{$baris}:F{$baris}");
        $sheet->setCellValue("A{$baris}", 'Jumlah');
        $sheet->setCellValue("G{$baris}", (float) $r['totalSaprotan']);
        $sheet->getStyle("G{$baris}")->getNumberFormat()->setFormatCode(self::FORMAT_UANG);
        self::styleFooterTabel($sheet, "A{$baris}:{$akhir}{$baris}");
    }

    private static function kolom(int $index): string
    {
        return chr(65 + $index);
    }

    private static function styleHeaderTabel(Worksheet $sheet, string $range): void
    {
        $sheet->getStyle($range)->applyFromArray([
            'font' => ['bold' => true, 'size' => 9, 'color' => ['rgb' => self::HIJAU_TEKS]],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::HIJAU_MUDA]],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => self::GARIS]]],
        ]);
    }

    private static function styleBodyTabel(int $index): array
    {
        return [
            'font' => ['size' => 9],
            'fill' => $index % 2 === 1
                ? ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'F7FBF1']]
                : ['fillType' => Fill::FILL_NONE],
            'alignment' => ['vertical' => Alignment::VERTICAL_TOP, 'wrapText' => true],
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => self::GARIS]]],
        ];
    }

    private static function styleFooterTabel(Worksheet $sheet, string $range): void
    {
        $sheet->getStyle($range)->applyFromArray([
            'font' => ['bold' => true, 'size' => 9],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'E4EFD7']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_RIGHT],
            'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => self::GARIS]]],
        ]);
    }
}
