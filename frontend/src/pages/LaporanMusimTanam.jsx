import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { api } from '../lib/api.js'
import { tanggalPendek } from '../lib/format.js'
import {
  KOPERASI,
  angkaLaporan,
  hariTanggal,
  hitungRingkasan,
  judulMusimTanam,
  rupiahLaporan,
  tanggalPanjang,
} from '../lib/laporan.js'
import './LaporanMusimTanam.css'

function ReportTable({ columns, rows, footer, empty = 'Tidak ada data.' }) {
  return (
    <table className="laporan-table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.label}
              style={{ textAlign: column.align || 'left', width: column.width }}
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <td className="laporan-empty" colSpan={columns.length}>
              {empty}
            </td>
          </tr>
        )}
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, cellIndex) => (
              <td
                key={cellIndex}
                style={{ textAlign: columns[cellIndex]?.align || 'left' }}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {footer && (
        <tfoot>
          <tr>
            {footer.map((cell, index) => (
              <td
                key={index}
                colSpan={cell?.colSpan || 1}
                style={{ textAlign: cell?.align || 'right' }}
              >
                {cell?.content ?? cell}
              </td>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  )
}

const yellowSectionTitles = new Set([
  'Modal',
  'Biaya Admin, Ujroh & Pelunasan',
  'Biaya Pekerja',
  'Biaya Saprotan',
  'Biaya Operasional',
  'Bisaroh & Zakat',
  'Biaya Sewa Lahan',
])

function Section({ title, children, className = '' }) {
  const titleClass = yellowSectionTitles.has(title) ? 'laporan-section-title--kuning' : ''

  return (
    <section className={`laporan-section ${className}`}>
      <h2 className={`laporan-section-title ${titleClass}`}>{title}</h2>
      {children}
    </section>
  )
}

function RincianTable({ rows, label = 'Keterangan' }) {
  return (
    <ReportTable
      columns={[
        { label: 'No.', width: '6%', align: 'center' },
        { label: 'Tanggal', width: '16%' },
        { label: label, width: '52%' },
        { label: 'Nominal', width: '26%', align: 'right' },
      ]}
      rows={rows.map((row, index) => [
        index + 1,
        tanggalPendek(row.tanggal),
        row.rincian,
        rupiahLaporan(row.nominal),
      ])}
      footer={[
        { content: 'Jumlah', colSpan: 3, align: 'right' },
        rupiahLaporan(rows.reduce((total, row) => total + (Number(row.nominal) || 0), 0)),
      ]}
    />
  )
}

export default function LaporanMusimTanam() {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [lahan, setLahan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let aktif = true
    setLoading(true)
    setError('')

    Promise.all([api.musimTanam(), api.lahan()])
      .then(([catatan, daftarLahan]) => {
        if (!aktif) return
        const ditemukan = catatan.find((row) => String(row.id) === String(id))
        if (!ditemukan) {
          setError('Catatan musim tanam tidak ditemukan.')
          return
        }
        setItem(ditemukan)
        setLahan(daftarLahan.find((row) => row.id === ditemukan.lahanId) || null)
      })
      .catch((err) => {
        if (aktif) setError(err.message)
      })
      .finally(() => {
        if (aktif) setLoading(false)
      })

    return () => {
      aktif = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="laporan-page flex min-h-screen items-center justify-center p-6">
        <p className="flex items-center gap-2 text-[14px] text-body">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
          Memuat laporan...
        </p>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="laporan-page flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md rounded-lg bg-white p-6 text-center shadow">
          <Icon name="alert-circle" size={32} className="mx-auto text-danger" />
          <p className="mt-3 text-[14px] text-body">{error || 'Catatan tidak ditemukan.'}</p>
          <Link
            to="/aplikasi/musim-tanam"
            className="mt-4 inline-flex h-11 items-center rounded-[60px] bg-brand px-5 text-[13px] font-medium text-white"
          >
            Kembali ke Musim Tanam
          </Link>
        </div>
      </div>
    )
  }

  const r = hitungRingkasan(item)
  const namaLahan = item.namaLahan || lahan?.nama || '-'
  const judul = judulMusimTanam(item.periode)
  const adaRincian = [
    item.bisarohZakat,
    item.biayaOperasional,
    item.biayaSaprotan,
    item.pekerja,
    item.sisaUangDitabungan,
    item.biayaAdmin,
    item.ujrohPelunasan,
    item.biayaSewaLahan,
    item.modals,
    item.hasilPanen,
    item.paron,
  ].some((rows) => rows?.length > 0)

  const ringkasan = [
    { label: 'Modal tersedia', value: r.modalTersedia },
    { label: 'Admin', value: r.totalAdmin },
    { label: 'Sisa uang ditabungan', value: r.sisaUangDitabungan },
    { label: 'Total Modal', value: r.totalModal, kelas: 'total' },
    { label: 'Biaya Sewa Lahan', value: r.totalSewa, kelas: 'total' },
    { label: 'Total biaya pekerja', value: r.totalPekerja },
    { label: 'Total biaya saprotan', value: r.totalSaprotan },
    { label: 'Total biaya operasional', value: r.totalOperasional },
    { label: 'Total Biaya Pra Panen', value: r.totalPraPanen, kelas: 'total' },
    { label: 'Hasil Panen', value: r.totalHasilPanen },
    { label: 'Paron', value: r.totalParon },
    { label: 'Total Penghasilan', value: r.totalPenghasilan, kelas: 'total' },
    { label: 'Ujroh & Pelunasan', value: r.totalUjroh },
    { label: 'Bisaroh & Zakat', value: r.totalBisaroh },
    { label: 'Total Pengeluaran Pasca Panen', value: r.totalPascaPanen, kelas: 'total' },
    { label: 'Modal untuk MT II', value: r.modalMT2, kelas: 'final' },
  ]

  return (
    <div className="laporan-page">
      <header className="laporan-toolbar no-print">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/aplikasi/musim-tanam"
            className="inline-flex h-11 items-center gap-2 rounded-[60px] border border-line bg-white px-4 text-[13px] text-body transition-colors hover:text-brand"
          >
            <Icon name="arrow-left" size={16} />
            Kembali
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-ink">
              Laporan {namaLahan} · {item.periode}
            </p>
            <p className="text-[12px] text-muted">
              Pratinjau laporan. Klik Cetak lalu pilih Simpan sebagai PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-5 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
          >
            <Icon name="printer" size={16} />
            Cetak / Simpan PDF
          </button>
        </div>
      </header>

      <div className="laporan-sheet">
        <header className="laporan-kop">
          <h1 className="laporan-kop-nama">{KOPERASI.nama}</h1>
          <p className="laporan-kop-baris">{KOPERASI.ahu}</p>
          <p className="laporan-kop-baris">
            NIK : {KOPERASI.nik} - NIB : {KOPERASI.nib}
          </p>
          <p className="laporan-kop-baris">
            Telepon : {KOPERASI.telepon}, e-mail : {KOPERASI.email}
          </p>
          <p className="laporan-kop-baris">{KOPERASI.alamat}</p>
        </header>

        <div className="laporan-title">
          Laporan Usaha Tani Padi – {judul}
          <br />
          Lahan {namaLahan}
        </div>

        <section className="laporan-section laporan-section--first laporan-section--identitas">
          <h2 className="laporan-section-title">Identitas Usaha Tani</h2>
          <table className="laporan-identitas">
            <tbody>
              {[
                ['Nama kelompok/pengelola', lahan?.pengelola || '-'],
                ['Lokasi lahan', lahan?.lokasi || '-'],
                ['Pemilik lahan', lahan?.pemilik || '-'],
                ['Luas lahan (ha)', lahan?.luas || '-'],
                ['Tanggal mulai tanam', tanggalPanjang(item.tanggalMulai, { kapital: true })],
                ['Tanggal panen', tanggalPanjang(item.tanggalPanen, { kapital: true })],
                ['Periode/tahun', item.periode || '-'],
              ].map(([label, value]) => (
                <tr key={label}>
                  <th>{label}</th>
                  <td className="laporan-identitas-colon">:</td>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="laporan-section laporan-section--ringkasan">
          <h2 className="laporan-section-title">Ringkasan Keuangan</h2>
          <table className="laporan-ringkasan">
            <tbody>
              {ringkasan.map((row) => (
                <tr key={row.label} className={row.kelas || ''}>
                  <td>{row.label}</td>
                  <td className="nominal">
                    <span className="laporan-ringkasan-nominal-inner">
                      <span className="laporan-ringkasan-rupiah">Rp</span>
                      <span className="laporan-ringkasan-angka">{angkaLaporan(row.value)}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="laporan-signature">
          <p>Tuban, {tanggalPanjang(new Date())}</p>
          <p>{KOPERASI.nama}</p>
          <p>Direktur</p>
          <div className="laporan-signature-space" />
          <p className="laporan-signature-name">{KOPERASI.direktur}</p>
        </div>

        {adaRincian && (
          <div className="laporan-detail">
            {item.modals?.length > 0 && (
              <Section title="Modal">
                <RincianTable rows={item.modals} label="Rincian" />
              </Section>
            )}

            {(item.biayaAdmin?.length > 0 || item.ujrohPelunasan?.length > 0) && (
              <Section title="Biaya Admin, Ujroh & Pelunasan">
                <RincianTable
                  rows={[...(item.biayaAdmin || []), ...(item.ujrohPelunasan || [])]}
                  label="Rincian"
                />
                <p className="mt-2 text-right text-[10.5px] font-bold">
                  Total Biaya Admin, Ujroh &amp; Pelunasan: {rupiahLaporan(r.totalAdmin + r.totalUjroh)}
                </p>
              </Section>
            )}

            {item.sisaUangDitabungan?.length > 0 && (
              <Section title="Sisa Uang di Tabungan">
                <RincianTable rows={item.sisaUangDitabungan} label="Rincian" />
              </Section>
            )}

            {item.pekerja?.length > 0 && (
              <Section title="Biaya Pekerja">
                <ReportTable
                  columns={[
                    { label: 'No.', width: '5%', align: 'center' },
                    { label: 'Hari/Tanggal', width: '21%' },
                    { label: 'Kegiatan', width: '30%' },
                    { label: 'Jumlah Tenaga Kerja', width: '12%', align: 'right' },
                    { label: 'Upah Pekerja', width: '15%', align: 'right' },
                    { label: 'Jumlah Upah', width: '17%', align: 'right' },
                  ]}
                  rows={item.pekerja.map((row, index) => [
                    index + 1,
                    hariTanggal(row.tanggal),
                    row.kegiatan,
                    row.jumlahTenagaKerja,
                    rupiahLaporan(row.upahPekerja),
                    rupiahLaporan(row.jumlahUpah),
                  ])}
                  footer={[
                    { content: 'Jumlah', colSpan: 5, align: 'right' },
                    rupiahLaporan(r.totalPekerja),
                  ]}
                />
              </Section>
            )}

            {item.biayaSaprotan?.length > 0 && (
              <Section title="Biaya Saprotan">
                <ReportTable
                  columns={[
                    { label: 'Tanggal', width: '12%' },
                    { label: 'Nama Obat/Alat', width: '22%' },
                    { label: 'Jumlah', width: '8%', align: 'right' },
                    { label: 'Harga', width: '13%', align: 'right' },
                    { label: 'Total', width: '15%', align: 'right' },
                    { label: 'Keterangan', width: '15%' },
                    { label: 'Toko', width: '15%' },
                  ]}
                  rows={item.biayaSaprotan.map((row) => [
                    tanggalPendek(row.tanggal),
                    row.namaObatAlat,
                    row.jumlah,
                    rupiahLaporan(row.harga),
                    rupiahLaporan(row.total),
                    row.keterangan || '-',
                    row.toko || '-',
                  ])}
                  footer={[
                    { content: 'Jumlah', colSpan: 6, align: 'right' },
                    rupiahLaporan(r.totalSaprotan),
                  ]}
                />
              </Section>
            )}

            <Section title="Biaya Operasional">
              {item.biayaOperasional?.length > 0 ? (
                <RincianTable rows={item.biayaOperasional} label="Rincian" />
              ) : (
                <p className="laporan-empty">Belum ada rincian.</p>
              )}
            </Section>

            <Section title="Bisaroh & Zakat">
              {item.bisarohZakat?.length > 0 ? (
                <RincianTable rows={item.bisarohZakat} label="Rincian" />
              ) : (
                <p className="laporan-empty">Belum ada rincian.</p>
              )}
            </Section>

            {item.biayaSewaLahan?.length > 0 && (
              <Section title="Biaya Sewa Lahan">
                <RincianTable rows={item.biayaSewaLahan} label="Rincian" />
              </Section>
            )}

            {(item.hasilPanen?.length > 0 || item.paron?.length > 0) && (
              <Section title="Hasil Panen & Paron">
                {item.hasilPanen?.length > 0 && (
                  <>
                    <h3 className="laporan-section-subtitle">Hasil Panen</h3>
                    <RincianTable rows={item.hasilPanen} label="Rincian" />
                  </>
                )}
                {item.paron?.length > 0 && (
                  <>
                    <h3 className="laporan-section-subtitle">Paron</h3>
                    <RincianTable rows={item.paron} label="Rincian" />
                  </>
                )}
              </Section>
            )}
          </div>
        )}

        <p className="laporan-footer-note no-print">
          Laporan ini dihitung otomatis dari catatan musim tanam. Periksa kembali sebelum
          dicetak.
        </p>
      </div>
    </div>
  )
}
