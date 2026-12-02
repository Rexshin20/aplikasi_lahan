import { useEffect, useState } from 'react'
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

const inputClass =
  'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/25'

function angka(value) {
  return Number(String(value ?? '').replace(/[^\d.-]/g, '')) || 0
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

export default function MusimTanamForm({ lahanOptions = [], obatOptions = [], initial, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(emptyForm)
  const [modals, setModals] = useState([])
  const [biayaAdmin, setBiayaAdmin] = useState([])
  const [sisaUangDitabungan, setSisaUangDitabungan] = useState('')
  const [biayaSewaLahan, setBiayaSewaLahan] = useState('')
  const [pekerja, setPekerja] = useState([])
  const [biayaSaprotan, setBiayaSaprotan] = useState([])
  const [biayaOperasional, setBiayaOperasional] = useState([])
  const [hasilPanen, setHasilPanen] = useState('')
  const [paron, setParon] = useState('')
  const [ujrohPelunasan, setUjrohPelunasan] = useState([])
  const [bisarohZakat, setBisarohZakat] = useState([])
  const [error, setError] = useState('')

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
    setSisaUangDitabungan(
      initial ? String(initial.sisaUangDitabungan?.[0]?.nominal ?? '') : '',
    )
    setBiayaSewaLahan(initial ? String(initial.biayaSewaLahan?.[0]?.nominal ?? '') : '')
    setPekerja(initial ? rowsFromApi(initial.pekerja) : [])
    setBiayaSaprotan(initial ? saprotanRowsFromApi(initial.biayaSaprotan) : [])
    setBiayaOperasional(initial ? rowsFromApi(initial.biayaOperasional) : [])
    setHasilPanen(initial ? String(initial.hasilPanen?.[0]?.nominal ?? '') : '')
    setParon(initial ? String(initial.paron?.[0]?.nominal ?? '') : '')
    setUjrohPelunasan(initial ? rowsFromApi(initial.ujrohPelunasan ?? initial.ujroh) : [])
    setBisarohZakat(initial ? rowsFromApi(initial.bisarohZakat) : [])
  }, [initial])

  function change(key, value) {
    setForm((state) => ({ ...state, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.lahanId || !form.tanggalMulai || !form.tanggalPanen || !form.periode.trim()) {
      setError('Identitas usaha tani, tanggal mulai tanam, tanggal panen, dan periode wajib diisi.')
      return
    }

    const nominalRows = (nilai, rincian) => {
      const nominal = angka(nilai)
      return nominal > 0 ? [{ tanggal: form.tanggalMulai, rincian, nominal }] : []
    }

    const groups = {
      modals: validatedRows(modals),
      biayaAdmin: validatedRows(biayaAdmin),
      sisaUangDitabungan: nominalRows(sisaUangDitabungan, 'Sisa Uang di Tabungan'),
      biayaSewaLahan: nominalRows(biayaSewaLahan, 'Biaya Sewa Lahan'),
      pekerja: validatedPekerja(pekerja),
      biayaSaprotan: validatedSaprotan(biayaSaprotan),
      biayaOperasional: validatedRows(biayaOperasional),
      hasilPanen: nominalRows(hasilPanen, 'Hasil Panen'),
      paron: nominalRows(paron, 'Paron'),
      ujrohPelunasan: validatedRows(ujrohPelunasan),
      bisarohZakat: validatedRows(bisarohZakat),
    }
    const groupLabels = {
      modals: 'Modal Tersedia',
      biayaAdmin: 'Biaya Admin',
      pekerja: 'Biaya Pekerja',
      biayaSaprotan: 'Biaya Saprotan',
      biayaOperasional: 'Biaya Operasional',
      ujrohPelunasan: 'Ujroh & Pelunasan',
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

  const totalSemua =
    [modals, biayaAdmin, biayaOperasional, ujrohPelunasan, bisarohZakat].reduce(
      (sum, rows) => sum + rows.reduce((subtotal, row) => subtotal + angka(row.nominal), 0),
      0,
    ) +
    angka(sisaUangDitabungan) +
    angka(biayaSewaLahan) +
    angka(hasilPanen) +
    angka(paron) +
    biayaSaprotan.reduce(
      (sum, row) => sum + angka(row.jumlah) * angka(row.harga),
      0,
    ) +
    pekerja.reduce(
      (sum, row) => sum + angka(row.jumlahTenagaKerja) * angka(row.upahPekerja),
      0,
    )

  return (
    <form onSubmit={submit} className="card-shadow mb-[30px] rounded-lg bg-white p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="mb-1 text-[18px] font-medium text-ink">
            {initial ? 'Ubah Catatan Musim Tanam' : 'Catat Musim Tanam'}
          </h4>
          <p className="text-[13px] text-body">
            Pilih identitas usaha tani, lalu isi tanggal mulai tanam, tanggal panen, dan periode.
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
          <select
            className={inputClass}
            value={form.lahanId}
            onChange={(event) => change('lahanId', event.target.value)}
          >
            <option value="">-- Pilih Usaha Tani --</option>
            {lahanOptions.map((lahan) => (
              <option key={lahan.id} value={lahan.id}>{lahan.nama}</option>
            ))}
          </select>
        </Field>
        <Field label="Periode/Tahun" required>
          <input
            className={inputClass}
            value={form.periode}
            onChange={(event) => change('periode', event.target.value)}
            placeholder="Contoh: 1/2026"
          />
        </Field>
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

      <RincianBiayaForm
        label="Modal Tersedia"
        description="Catat pencairan kantor pusat untuk musim tanam ini. Bisa lebih dari satu baris."
        totalLabel="Total modal tersedia"
        rows={modals}
        onChange={setModals}
        addLabel="Tambah Modal Tersedia"
        emptyText="Belum ada modal tersedia. Klik Tambah Modal Tersedia untuk mencatat pencairan dari kantor pusat."
        placeholder="Contoh: Pencairan kantor pusat"
      />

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
        label="Sisa Uang di Tabungan"
        description="Catat sisa uang di tabungan yang dipakai pada musim tanam ini."
        totalLabel="Total sisa uang di tabungan"
        value={sisaUangDitabungan}
        onChange={setSisaUangDitabungan}
        placeholder="Contoh: Rp 155.000"
      />

      <NominalForm
        label="Biaya Sewa Lahan"
        description="Catat nominal biaya sewa lahan untuk musim tanam ini."
        totalLabel="Total biaya sewa lahan"
        value={biayaSewaLahan}
        onChange={setBiayaSewaLahan}
        placeholder="Contoh: Rp 5.000"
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

      <NominalForm
        label="Hasil Panen"
        description="Catat nominal hasil panen untuk musim tanam ini."
        totalLabel="Total hasil panen"
        value={hasilPanen}
        onChange={setHasilPanen}
        placeholder="Contoh: Rp 5.000"
      />

      <NominalForm
        label="Paron"
        description="Catat nominal paron untuk musim tanam ini."
        totalLabel="Total paron"
        value={paron}
        onChange={setParon}
        placeholder="Contoh: Rp 5.000"
      />

      <RincianBiayaForm
        label="Ujroh & Pelunasan"
        description="Catat ujroh dan pelunasan untuk musim tanam ini. Bisa lebih dari satu baris."
        totalLabel="Total ujroh & pelunasan"
        rows={ujrohPelunasan}
        onChange={setUjrohPelunasan}
        addLabel="Tambah Ujroh & Pelunasan"
        emptyText="Belum ada ujroh dan pelunasan. Klik Tambah Ujroh & Pelunasan untuk mengisinya."
        placeholder="Contoh: Jasa penggarap"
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

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <p className="text-[13px] font-medium text-ink">Total seluruh rincian: {rupiah(totalSemua)}</p>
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
