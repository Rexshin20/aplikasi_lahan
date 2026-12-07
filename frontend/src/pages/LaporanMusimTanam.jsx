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
  'Pembiayaan',
  'Hasil Panen',
  'Biaya Admin',
  'Ujroh',
  'Pelunasan',
  'Biaya Pekerja',
  'Biaya Saprotan',
  'Biaya Operasional',
  'Bisaroh & Zakat',
])

const BAGIAN_RINCIAN = [
  { kunci: 'pembiayaan', label: 'Pembiayaan' },
  { kunci: 'biayaAdmin', label: 'Biaya Admin' },
  { kunci: 'ujroh', label: 'Ujroh' },
  { kunci: 'pelunasan', label: 'Pelunasan' },
  { kunci: 'sisaUang', label: 'Sisa Uang di Tabungan' },
  { kunci: 'pekerja', label: 'Biaya Pekerja' },
  { kunci: 'saprotan', label: 'Biaya Saprotan' },
  { kunci: 'operasional', label: 'Biaya Operasional' },
  { kunci: 'bisaroh', label: 'Bisaroh & Zakat' },
  { kunci: 'hasilPanen', label: 'Hasil Panen' },
]

const BAGIAN_MODAL = ['pembiayaan']
const BAGIAN_BIAYA = [
  'biayaAdmin',
  'ujroh',
  'pelunasan',
  'pekerja',
  'saprotan',
  'operasional',
  'bisaroh',
]

const PRESET_BAGIAN = [
  { label: 'Hasil Akhir', keterangan: 'Kop, judul, identitas & ringkasan saja', kunci: [] },
  { label: 'Semua', keterangan: 'Laporan lengkap', kunci: BAGIAN_RINCIAN.map((bagian) => bagian.kunci) },
  { label: 'Modal', keterangan: 'Rincian Pembiayaan saja', kunci: BAGIAN_MODAL },
  { label: 'Biaya', keterangan: 'Semua rincian biaya', kunci: BAGIAN_BIAYA },
]
const BAGIAN_SATUAN = BAGIAN_RINCIAN.filter((bagian) => !BAGIAN_MODAL.includes(bagian.kunci))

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
  const [bagianTerpilih, setBagianTerpilih] = useState(
    () => new Set(BAGIAN_RINCIAN.map((bagian) => bagian.kunci)),
  )

  function terapkanPreset(kunciTerpilih) {
    setBagianTerpilih(new Set(kunciTerpilih))
  }

  function presetAktif(kunciPreset) {
    return (
      bagianTerpilih.size === kunciPreset.length &&
      kunciPreset.every((kunci) => bagianTerpilih.has(kunci))
    )
  }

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
    item.ujroh,
    item.pelunasan,
    item.modals,
    item.hasilPanen,
  ].some((rows) => rows?.length > 0)

  const totalModalTerpilih =
    bagianTerpilih.has('pembiayaan') && bagianTerpilih.has('hasilPanen')
  const semuaBagianBiayaTerpilih = BAGIAN_BIAYA.every((kunci) => bagianTerpilih.has(kunci))
  const totalanTerpilih = totalModalTerpilih && semuaBagianBiayaTerpilih
  const modeCuplikan =
    bagianTerpilih.size > 0 && bagianTerpilih.size < BAGIAN_RINCIAN.length

  const ringkasan = [
    { label: 'Pembiayaan', value: r.totalPembiayaan, tampil: bagianTerpilih.has('pembiayaan') },
    { label: 'Hasil Panen', value: r.totalHasilPanen, tampil: bagianTerpilih.has('hasilPanen') },
    { label: 'Total Modal', value: r.totalModal, kelas: 'total', tampil: totalModalTerpilih },
    { label: 'Biaya Admin', value: r.totalAdmin, tampil: bagianTerpilih.has('biayaAdmin') },
    { label: 'Biaya Sewa Lahan', value: r.totalSewa, tampil: semuaBagianBiayaTerpilih },
    { label: 'Ujroh', value: r.totalUjroh, tampil: bagianTerpilih.has('ujroh') },
    { label: 'Pelunasan', value: r.totalPelunasan, tampil: bagianTerpilih.has('pelunasan') },
    { label: 'Biaya Pekerja', value: r.totalPekerja, tampil: bagianTerpilih.has('pekerja') },
    { label: 'Biaya Saprotan', value: r.totalSaprotan, tampil: bagianTerpilih.has('saprotan') },
    { label: 'Biaya Operasional', value: r.totalOperasional, tampil: bagianTerpilih.has('operasional') },
    { label: 'Bisaroh & Zakat', value: r.totalBisaroh, tampil: bagianTerpilih.has('bisaroh') },
    { label: 'Total Biaya', value: r.totalBiaya, kelas: 'total', tampil: semuaBagianBiayaTerpilih },
    {
      label: 'Laba/Rugi',
      value: r.labaRugi,
      kelas: r.labaRugi > 0 ? 'laba' : r.labaRugi < 0 ? 'rugi' : '',
      tampil: totalanTerpilih,
    },
    { label: 'Modal Akhir', value: r.modalAkhir, kelas: 'final', tampil: totalanTerpilih },
  ].filter((row) => row.tampil || bagianTerpilih.size === 0)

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
          <details className="relative">
            <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-[60px] border border-line bg-white px-5 text-[13px] font-medium text-brand transition-colors hover:bg-brand/5 [&::-webkit-details-marker]:hidden">
              <Icon name="list" size={16} />
              Pilih Judul ({bagianTerpilih.size}/{BAGIAN_RINCIAN.length})
              <Icon name="chevron-down" size={14} />
            </summary>
            <div className="absolute right-0 z-30 mt-2 w-72 max-w-[85vw] rounded-lg border border-line bg-white p-4 shadow-xl">
              <span className="mb-2 block text-[13px] font-medium text-ink">Pilih judul tampilan PDF</span>
              <div className="space-y-1">
                {PRESET_BAGIAN.map((preset) => (
                  <label
                    key={preset.label}
                    className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-body transition-colors hover:bg-brand/5"
                  >
                    <input
                      type="radio"
                      name="bagian-pdf"
                      checked={presetAktif(preset.kunci)}
                      onChange={() => terapkanPreset(preset.kunci)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#17633c]"
                    />
                    <span>
                      <span className="block text-[13px] font-medium text-ink">{preset.label}</span>
                      <span className="block text-[12px] leading-5 text-muted">{preset.keterangan}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="mb-1 mt-3 border-t border-line pt-3 text-[12px] font-medium uppercase tracking-wide text-muted">
                Satu rincian
              </p>
              <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                {BAGIAN_SATUAN.map((bagian) => (
                  <label
                    key={bagian.kunci}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-body transition-colors hover:bg-brand/5"
                  >
                    <input
                      type="radio"
                      name="bagian-pdf"
                      checked={presetAktif([bagian.kunci])}
                      onChange={() => terapkanPreset([bagian.kunci])}
                      className="h-4 w-4 shrink-0 accent-[#17633c]"
                    />
                    {bagian.label}
                  </label>
                ))}
              </div>
              <p className="mt-3 border-t border-line pt-2 text-[12px] leading-5 text-muted">
                Pilih satu judul. Pilihan selain Hasil Akhir dan Semua hanya menampilkan rincian yang dipilih, tanpa kop/judul/identitas/ringkasan/tanda tangan.
              </p>
            </div>
          </details>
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
        {!modeCuplikan && (
          <>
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
          </>
        )}

        {!modeCuplikan && (
          <section className="laporan-section laporan-section--first laporan-section--identitas">
            <h2 className="laporan-section-title">Identitas Usaha Tani</h2>
          <table className="laporan-identitas">
            <tbody>
              {[
                ['Nama kelompok/pengelola', lahan?.pengelola || '-'],
                ['Lokasi lahan', lahan?.lokasi || '-'],
                ['Pemilik lahan', lahan?.pemilik || '-'],
                ['Luas lahan (ha)', lahan?.luas || '-'],
                ['Komoditas', lahan?.komoditas || item.komoditas || '-'],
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
        )}

        {!modeCuplikan && ringkasan.length > 0 && (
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
        )}

        {bagianTerpilih.size === BAGIAN_RINCIAN.length && (
          <div className="laporan-signature">
            <p>Tuban, {tanggalPanjang(new Date())}</p>
            <p>{KOPERASI.nama}</p>
            <p>Direktur</p>
            <div className="laporan-signature-space" />
            <p className="laporan-signature-name">{KOPERASI.direktur}</p>
          </div>
        )}

        {adaRincian && bagianTerpilih.size > 0 && (
          <div className="laporan-detail">
            {bagianTerpilih.has('pembiayaan') && item.modals?.length > 0 && (
              <Section title="Pembiayaan">
                <RincianTable rows={item.modals} label="Rincian" />
              </Section>
            )}

            {bagianTerpilih.has('biayaAdmin') && item.biayaAdmin?.length > 0 && (
              <Section title="Biaya Admin">
                <RincianTable rows={item.biayaAdmin} label="Rincian" />
              </Section>
            )}

            {bagianTerpilih.has('ujroh') && item.ujroh?.length > 0 && (
              <Section title="Ujroh">
                <RincianTable rows={item.ujroh} label="Rincian" />
              </Section>
            )}

            {bagianTerpilih.has('pelunasan') && item.pelunasan?.length > 0 && (
              <Section title="Pelunasan">
                <RincianTable rows={item.pelunasan} label="Rincian" />
              </Section>
            )}

            {bagianTerpilih.has('sisaUang') && item.sisaUangDitabungan?.length > 0 && (
              <Section title="Sisa Uang di Tabungan">
                <RincianTable rows={item.sisaUangDitabungan} label="Rincian" />
              </Section>
            )}

            {bagianTerpilih.has('pekerja') && item.pekerja?.length > 0 && (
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

            {bagianTerpilih.has('saprotan') && item.biayaSaprotan?.length > 0 && (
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

            {bagianTerpilih.has('operasional') && (
              <Section title="Biaya Operasional">
                {item.biayaOperasional?.length > 0 ? (
                  <RincianTable rows={item.biayaOperasional} label="Rincian" />
                ) : (
                  <p className="laporan-empty">Belum ada rincian.</p>
                )}
              </Section>
            )}

            {bagianTerpilih.has('bisaroh') && (
              <Section title="Bisaroh & Zakat">
                {item.bisarohZakat?.length > 0 ? (
                  <RincianTable rows={item.bisarohZakat} label="Rincian" />
                ) : (
                  <p className="laporan-empty">Belum ada rincian.</p>
                )}
              </Section>
            )}

            {bagianTerpilih.has('hasilPanen') && item.hasilPanen?.length > 0 && (
              <Section title="Hasil Panen">
                <RincianTable rows={item.hasilPanen} label="Rincian" />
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
