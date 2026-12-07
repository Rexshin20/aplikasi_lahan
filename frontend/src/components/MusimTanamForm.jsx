import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import RincianBiayaForm from './RincianBiayaForm.jsx'
import NominalForm from './NominalForm.jsx'
import RincianSaprotanForm from './RincianSaprotanForm.jsx'
import RincianPekerjaForm from './RincianPekerjaForm.jsx'
import { rupiah, tanggalInput } from '../lib/format.js'

const emptyForm = {
  lahanId: '',
  tanggalMulai: '',
  tanggalPanen: '',
  periode: '',
}

const pilihanMusim = Array.from({ length: 12 }, (_, index) => index + 1)

const inputClass =
  'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/25'

function angka(value) {
  return Number(String(value ?? '').replace(/[^\d.-]/g, '')) || 0
}

function totalRows(rows = []) {
  return rows.reduce((sum, row) => sum + angka(row.nominal), 0)
}

function periodeBagian(periode) {
  const [musim = '', tahun = ''] = String(periode || '').split('/')
  return { musim, tahun }
}

function rowsFromApi(list = []) {
  return list.map((row) => ({
    ...row,
    tanggal: tanggalInput(row.tanggal),
    nominal: row.nominal == null ? '' : String(row.nominal),
  }))
}

function validatedRows(rows) {
  const aktif = rows.filter((row) =>
    [row.tanggal, row.rincian, row.nominal].some((value) => String(value ?? '').trim()),
  )
  const lengkap = aktif.every(
    (row) =>
      String(row.tanggal || '').trim() &&
      String(row.rincian || '').trim() &&
      angka(row.nominal) > 0,
  )
  if (!lengkap) return null

  return aktif.map((row) => ({
    ...(row.id ? { id: row.id } : {}),
    tanggal: row.tanggal,
    rincian: String(row.rincian).trim(),
    nominal: angka(row.nominal),
  }))
}

function saprotanRowsFromApi(list = []) {
  return list.map((row) => ({ ...row, tanggal: tanggalInput(row.tanggal) }))
}

function validatedSaprotan(rows) {
  const aktif = rows.filter((row) =>
    [
      row.tanggal, row.namaObatAlat, row.jumlah,
      row.harga, row.keterangan, row.toko,
    ].some((value) => String(value ?? '').trim()),
  )
  const lengkap = aktif.every(
    (row) =>
      String(row.tanggal || '').trim() &&
      String(row.namaObatAlat || '').trim() &&
      angka(row.jumlah) > 0 &&
      angka(row.harga) > 0,
  )
  if (!lengkap) return null

  return aktif.map((row) => {
    const jumlah = angka(row.jumlah)
    const harga = angka(row.harga)
    return {
      ...(row.id ? { id: row.id } : {}),
      tanggal: row.tanggal,
      namaObatAlat: String(row.namaObatAlat).trim(),
      jumlah,
      harga,
      total: Math.round(jumlah * harga * 100) / 100,
      keterangan: String(row.keterangan || '').trim(),
      toko: String(row.toko || '').trim(),
    }
  })
}

function validatedPekerja(rows) {
  const aktif = rows.filter((row) =>
    [row.tanggal, row.kegiatan, row.jumlahTenagaKerja, row.upahPekerja].some((value) =>
      String(value ?? '').trim(),
    ),
  )
  const lengkap = aktif.every(
    (row) =>
      String(row.tanggal || '').trim() &&
      String(row.kegiatan || '').trim() &&
      Number.isInteger(angka(row.jumlahTenagaKerja)) &&
      angka(row.jumlahTenagaKerja) > 0 &&
      angka(row.upahPekerja) > 0,
  )
  if (!lengkap) return null

  return aktif.map((row) => {
    const jumlahTenagaKerja = angka(row.jumlahTenagaKerja)
    const upahPekerja = angka(row.upahPekerja)
    return {
      ...(row.id ? { id: row.id } : {}),
      tanggal: row.tanggal,
      kegiatan: String(row.kegiatan).trim(),
      jumlahTenagaKerja,
      upahPekerja,
      jumlahUpah: Math.round(jumlahTenagaKerja * upahPekerja * 100) / 100,
    }
  })
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-medium text-ink">
        {label} {required && <span className="text-danger">*</span>}
      </span>
      {children}
    </label>
  )
}

export default function MusimTanamForm({ lahanOptions = [], obatOptions = [], items = [], initial, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(emptyForm)
  const [modals, setModals] = useState([])
  const [biayaAdmin, setBiayaAdmin] = useState([])
  const [biayaSewaLahan, setBiayaSewaLahan] = useState('')
  const [sisaUangDitabungan, setSisaUangDitabungan] = useState('')
  const [pekerja, setPekerja] = useState([])
  const [biayaSaprotan, setBiayaSaprotan] = useState([])
  const [biayaOperasional, setBiayaOperasional] = useState([])
  const [hasilPanen, setHasilPanen] = useState('')
  const [ujroh, setUjroh] = useState([])
  const [pelunasan, setPelunasan] = useState([])
  const [bisarohZakat, setBisarohZakat] = useState([])
  const [error, setError] = useState('')

  const { musim, tahun } = periodeBagian(form.periode)
  const tahunDefault = form.tanggalMulai
    ? form.tanggalMulai.slice(0, 4)
    : String(new Date().getFullYear())
  const musimTercatat = form.lahanId
    ? [
        ...new Set(
          items
            .filter((item) => Number(item.lahanId) === Number(form.lahanId))
            .filter((item) => String(item.id) !== String(initial?.id))
            .filter((item) => !tahun || String(item.periode || '').split('/')[1] === String(tahun))
            .map((item) => String(item.periode || '').split('/')[0])
            .filter(Boolean),
        ),
      ].sort((a, b) => Number(a) - Number(b))
    : []

  useEffect(() => {
    setForm(
      initial
        ? {
            ...emptyForm,
            ...initial,
            tanggalMulai: tanggalInput(initial.tanggalMulai),
            tanggalPanen: tanggalInput(initial.tanggalPanen),
          }
        : emptyForm,
    )
    setModals(initial ? rowsFromApi(initial.modals) : [])
    setBiayaAdmin(initial ? rowsFromApi(initial.biayaAdmin) : [])
    setBiayaSewaLahan(initial ? String(initial.biayaSewaLahan?.[0]?.nominal ?? '') : '')
    setSisaUangDitabungan(
      initial ? String(initial.sisaUangDitabungan?.[0]?.nominal ?? '') : '',
    )
    setPekerja(initial ? rowsFromApi(initial.pekerja) : [])
    setBiayaSaprotan(initial ? saprotanRowsFromApi(initial.biayaSaprotan) : [])
    setBiayaOperasional(initial ? rowsFromApi(initial.biayaOperasional) : [])
    setHasilPanen(initial ? String(initial.hasilPanen?.[0]?.nominal ?? '') : '')
    setUjroh(initial ? rowsFromApi(initial.ujroh ?? initial.ujrohPelunasan) : [])
    setPelunasan(initial ? rowsFromApi(initial.pelunasan) : [])
    setBisarohZakat(initial ? rowsFromApi(initial.bisarohZakat) : [])
  }, [initial])

  function change(key, value) {
    setForm((state) => ({ ...state, [key]: value }))
  }

  function changeMusim(value) {
    const nomor = String(value ?? '').replace(/[^\d]/g, '')
    if (!nomor || Number(nomor) < 1) {
      change('periode', '')
      return
    }
    change('periode', `${Number(nomor)}/${tahun || tahunDefault}`)
  }

  function changeTahun(value) {
    const tahunBaru = String(value ?? '').replace(/[^\d]/g, '')
    if (!tahunBaru) {
      change('periode', '')
      return
    }
    change('periode', `${musim || '1'}/${tahunBaru}`)
  }

  function submit(event) {
    event.preventDefault()
    if (!form.lahanId || !form.tanggalMulai || !form.tanggalPanen || !form.periode.trim()) {
      setError('Identitas usaha tani, musim tanam, tanggal mulai tanam, dan tanggal panen wajib diisi.')
      return
    }

    const nominalRows = (nilai, rincian) => {
      const nominal = angka(nilai)
      return nominal > 0 ? [{ tanggal: form.tanggalMulai, rincian, nominal }] : []
    }

    const groups = {
      modals: validatedRows(modals),
      biayaAdmin: validatedRows(biayaAdmin),
      biayaSewaLahan: nominalRows(biayaSewaLahan, 'Biaya Sewa Lahan'),
      sisaUangDitabungan: nominalRows(sisaUangDitabungan, 'Sisa Uang di Tabungan'),
      pekerja: validatedPekerja(pekerja),
      biayaSaprotan: validatedSaprotan(biayaSaprotan),
      biayaOperasional: validatedRows(biayaOperasional),
      hasilPanen: nominalRows(hasilPanen, 'Hasil Panen'),
      ujroh: validatedRows(ujroh),
      pelunasan: validatedRows(pelunasan),
      bisarohZakat: validatedRows(bisarohZakat),
    }
    const groupLabels = {
      modals: 'Pembiayaan',
      biayaAdmin: 'Biaya Admin',
      biayaSewaLahan: 'Biaya Sewa Lahan',
      pekerja: 'Biaya Pekerja',
      biayaSaprotan: 'Biaya Saprotan',
      biayaOperasional: 'Biaya Operasional',
      ujroh: 'Ujroh',
      pelunasan: 'Pelunasan',
      bisarohZakat: 'Bisaroh & Zakat',
    }
    const incompleteGroups = Object.entries(groups)
      .filter(([, value]) => value === null)
      .map(([key]) => groupLabels[key])
    if (incompleteGroups.length) {
      setError(`Lengkapi tanggal, rincian, dan nominal pada: ${incompleteGroups.join(', ')}.`)
      return
    }

    setError('')
    onSubmit({
      lahanId: Number(form.lahanId),
      tanggalMulai: form.tanggalMulai,
      tanggalPanen: form.tanggalPanen,
      periode: form.periode.trim(),
      ...groups,
    })
  }

  const totalModal = totalRows(modals) + angka(hasilPanen)

  const totalBiaya =
    totalRows(biayaAdmin) +
    angka(biayaSewaLahan) +
    totalRows(ujroh) +
    totalRows(pelunasan) +
    pekerja.reduce(
      (sum, row) => sum + angka(row.jumlahTenagaKerja) * angka(row.upahPekerja),
      0,
    ) +
    biayaSaprotan.reduce(
      (sum, row) => sum + angka(row.jumlah) * angka(row.harga),
      0,
    ) +
    totalRows(biayaOperasional) +
    totalRows(bisarohZakat)

  const labaRugi = angka(hasilPanen) - totalBiaya
  const modalAkhir = totalModal - totalBiaya

  return (
    <form onSubmit={submit} className="card-shadow mb-[30px] rounded-lg bg-white p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="mb-1 text-[18px] font-medium text-ink">
            {initial ? 'Ubah Catatan Musim Tanam' : 'Catat Musim Tanam'}
          </h4>
          <p className="text-[13px] text-body">
            Pilih identitas usaha tani dan musim tanam, lalu isi tanggal mulai tanam dan tanggal panen.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-line px-3 text-[13px] text-body transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          <Icon name="arrow-left" size={15} />
          Kembali
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Identitas Usaha Tani" required>
          <>
            <select
              className={inputClass}
              value={form.lahanId}
              onChange={(event) => change('lahanId', event.target.value)}
            >
              <option value="">-- Pilih Usaha Tani --</option>
              {lahanOptions.map((lahan) => (
                <option key={lahan.id} value={lahan.id}>{lahan.nama}{lahan.komoditas ? ` — ${lahan.komoditas}` : ''}</option>
              ))}
            </select>
            <span className="mt-2 block text-[12px] text-muted">
              Komoditas lahannya belum ada atau mau tambah jenis tanaman?{' '}
              <Link to="/lahan/komoditas" className="font-medium text-brand hover:underline">
                Atur di Master Komoditas
              </Link>
            </span>
          </>
        </Field>
        <div>
          <span className="mb-2 block text-[13px] font-medium text-ink">
            Musim Tanam <span className="text-danger">*</span>
          </span>
          <div className="grid grid-cols-[1.3fr_1fr] gap-3">
            <input
              aria-label="Musim tanam"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              list="pilihan-musim"
              className={inputClass}
              value={musim}
              onChange={(event) => changeMusim(event.target.value)}
              placeholder="Musim ke-"
            />
            <input
              aria-label="Tahun musim tanam"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              className={inputClass}
              value={tahun}
              onChange={(event) => changeTahun(event.target.value)}
              placeholder="Tahun"
            />
          </div>
          <datalist id="pilihan-musim">
            {pilihanMusim.map((nomor) => (
              <option key={nomor} value={nomor} label={`Musim ${nomor}`} />
            ))}
          </datalist>
          <span className="mt-2 block text-[12px] text-muted">
            {musim && tahun
              ? `Tersimpan sebagai periode ${musim}/${tahun}.`
              : 'Pilih musim tanam dan tahun.'}
          </span>
          {musim && tahun && musimTercatat.includes(musim) ? (
            <span className="mt-1 block text-[12px] text-danger">
              Musim {musim} tahun {tahun} sudah tercatat untuk lahan ini.
            </span>
          ) : musimTercatat.length > 0 ? (
            <span className="mt-1 block text-[12px] text-muted">
              Sudah tercatat untuk lahan ini{tahun ? ` pada ${tahun}` : ''}: Musim {musimTercatat.join(', ')}.
            </span>
          ) : null}
        </div>
        <Field label="Tanggal Mulai Tanam" required>
          <input
            type="date"
            className={inputClass}
            value={form.tanggalMulai}
            onChange={(event) => change('tanggalMulai', event.target.value)}
          />
        </Field>
        <Field label="Tanggal Panen" required>
          <input
            type="date"
            className={inputClass}
            value={form.tanggalPanen}
            onChange={(event) => change('tanggalPanen', event.target.value)}
          />
        </Field>
      </div>

      <section className="mt-7 border-t border-line pt-6">
        <h5 className="text-[16px] font-medium text-ink">Modal</h5>
        <p className="mt-1 text-[13px] text-body">Catat pembiayaan dan hasil panen. Total modal dihitung dari pembiayaan + hasil panen.</p>
      </section>

      <RincianBiayaForm
        label="Pembiayaan"
        description="Catat pembiayaan modal. Bisa lebih dari satu baris, misalnya modal kantor sendiri atau kantor pusat."
        totalLabel="Total pembiayaan"
        rows={modals}
        onChange={setModals}
        addLabel="Tambah Pembiayaan"
        emptyText="Belum ada pembiayaan. Klik Tambah Pembiayaan untuk mencatat modal kantor sendiri, kantor pusat, atau sumber lain."
        placeholder="Contoh: Kantor pusat"
      />

      <NominalForm
        label="Sisa Uang di Tabungan"
        description="Catat sisa uang di tabungan yang dipakai pada musim tanam ini."
        totalLabel="Total sisa uang di tabungan"
        value={sisaUangDitabungan}
        onChange={setSisaUangDitabungan}
        placeholder="Contoh: Rp 155.000"
      />

      <NominalForm
        label="Hasil Panen"
        description="Catat nominal hasil panen untuk musim tanam ini."
        totalLabel="Total hasil panen"
        value={hasilPanen}
        onChange={setHasilPanen}
        placeholder="Contoh: Rp 5.000"
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-[#fcfdff] px-4 py-3">
        <span className="text-[13px] font-medium text-ink">Total Modal (Pembiayaan + Hasil Panen)</span>
        <span className="text-[13px] font-medium text-ink">{rupiah(totalModal)}</span>
      </div>

      <section className="mt-7 border-t border-line pt-6">
        <h5 className="text-[16px] font-medium text-ink">Biaya</h5>
        <p className="mt-1 text-[13px] text-body">Catat biaya yang keluar selama musim tanam ini.</p>
      </section>

      <RincianBiayaForm
        label="Biaya Admin"
        description="Catat biaya administrasi untuk musim tanam ini. Bisa lebih dari satu baris."
        totalLabel="Total biaya admin"
        rows={biayaAdmin}
        onChange={setBiayaAdmin}
        addLabel="Tambah Biaya Admin"
        emptyText="Belum ada biaya admin. Klik Tambah Biaya Admin untuk mengisinya."
        placeholder="Contoh: Administrasi lahan"
      />

      <NominalForm
        label="Biaya Sewa Lahan"
        description="Catat nominal biaya sewa lahan untuk musim tanam ini."
        totalLabel="Total biaya sewa lahan"
        value={biayaSewaLahan}
        onChange={setBiayaSewaLahan}
        placeholder="Contoh: Rp 5.000"
      />

      <RincianBiayaForm
        label="Ujroh"
        description="Catat ujroh untuk musim tanam ini. Bisa lebih dari satu baris."
        totalLabel="Total ujroh"
        rows={ujroh}
        onChange={setUjroh}
        addLabel="Tambah Ujroh"
        emptyText="Belum ada ujroh. Klik Tambah Ujroh untuk mengisinya."
        placeholder="Contoh: Jasa penggarap"
      />

      <RincianBiayaForm
        label="Pelunasan"
        description="Catat pelunasan untuk musim tanam ini. Bisa lebih dari satu baris."
        totalLabel="Total pelunasan"
        rows={pelunasan}
        onChange={setPelunasan}
        addLabel="Tambah Pelunasan"
        emptyText="Belum ada pelunasan. Klik Tambah Pelunasan untuk mengisinya."
        placeholder="Contoh: Pelunasan pembiayaan"
      />

      <RincianPekerjaForm rows={pekerja} onChange={setPekerja} />

      <RincianSaprotanForm rows={biayaSaprotan} onChange={setBiayaSaprotan} obatOptions={obatOptions} />

      <RincianBiayaForm
        label="Biaya Operasional"
        description="Catat biaya operasional untuk musim tanam ini. Bisa lebih dari satu baris."
        totalLabel="Total biaya operasional"
        rows={biayaOperasional}
        onChange={setBiayaOperasional}
        addLabel="Tambah Biaya Operasional"
        emptyText="Belum ada biaya operasional. Klik Tambah Biaya Operasional untuk mengisinya."
        placeholder="Contoh: Bahan bakar dan transportasi"
      />

      <RincianBiayaForm
        label="Bisaroh & Zakat"
        description="Catat bisaroh dan zakat untuk musim tanam ini. Bisa lebih dari satu baris."
        totalLabel="Total bisaroh & zakat"
        rows={bisarohZakat}
        onChange={setBisarohZakat}
        addLabel="Tambah Bisaroh & Zakat"
        emptyText="Belum ada bisaroh dan zakat. Klik Tambah Bisaroh & Zakat untuk mengisinya."
        placeholder="Contoh: Bisaroh panen"
      />

      <div className="mt-6 rounded-md border border-line bg-[#f6f8fb] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] text-body">Total Modal (Pembiayaan + Hasil Panen)</span>
          <span className="text-[13px] font-medium text-ink">{rupiah(totalModal)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
          <span className="text-[13px] text-body">Total Biaya</span>
          <span className="text-[13px] font-medium text-ink">{rupiah(totalBiaya)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
          <span className="text-[13px] text-body">Laba/Rugi (Hasil Panen - Total Biaya)</span>
          <span
            className={`text-[13px] font-medium ${
              labaRugi > 0 ? 'text-success' : labaRugi < 0 ? 'text-danger' : 'text-ink'
            }`}
          >
            {rupiah(labaRugi)}{' '}
            <span className="font-normal">
              ({labaRugi > 0 ? 'Laba' : labaRugi < 0 ? 'Rugi' : 'Impas'})
            </span>
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
          <span className="text-[13px] font-medium text-ink">Modal Akhir (Total Modal - Total Biaya)</span>
          <span className="text-[13px] font-semibold text-ink">{rupiah(modalAkhir)}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-6 text-[13px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-60"
          >
            <Icon name="save" size={16} />
            {saving ? 'Menyimpan...' : 'Simpan Catatan'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="h-11 rounded-[60px] border border-line px-6 text-[13px] text-body transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Batal
          </button>
        </div>
      </div>
    </form>
  )
}
